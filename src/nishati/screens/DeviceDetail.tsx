import { useState, useEffect, useRef } from "react";
import { useApp } from "../store";
import type { Sensor } from "../store";
import { ArrowLeft, Power, Zap } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { StatusDot } from "../components/StatusDot";

type Period = "Day" | "Week" | "Month" | "Year";

function seedRand(seed: number) {
  let s = seed;
  return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; };
}

function genDeviceData(sensor: Sensor, period: Period) {
  const rand = seedRand(sensor.id.charCodeAt(sensor.id.length - 1) * 31 + period.length);
  const base = sensor.type === "Fridge" ? 0.22 : sensor.type === "TV" ? 0.13 : sensor.type === "Lights" ? 0.08 : sensor.type === "Kettle" ? 0.18 : 0.12;

  if (period === "Day") {
    return Array.from({ length: 12 }, (_, i) => ({
      x: `${i * 2}:00`,
      v: +(base * (0.7 + rand() * 0.6)).toFixed(3),
    }));
  }
  if (period === "Week") {
    const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
    return days.map((d) => ({ x: d, v: +(base * 24 * (0.7 + rand() * 0.6)).toFixed(2) }));
  }
  if (period === "Month") {
    return Array.from({ length: 4 }, (_, i) => ({ x: `W${i+1}`, v: +(base * 24 * 7 * (0.7 + rand() * 0.6)).toFixed(1) }));
  }
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return months.map((m) => ({ x: m, v: +(base * 24 * 30 * (0.7 + rand() * 0.6)).toFixed(0) }));
}

function getPeakHour(sensor: Sensor) {
  // Deterministic peak time based on sensor type
  if (sensor.type === "Fridge") return 23;
  if (sensor.type === "TV") return 20;
  if (sensor.type === "Lights") return 21;
  if (sensor.type === "Kettle") return 7;
  return 14;
}

function getPossibleReason(sensor: Sensor, peakV: number, t: (k: any) => string): string {
  const hour = getPeakHour(sensor);
  if (hour >= 22 || hour < 6) return t("peakReasonNight");
  if (sensor.type === "Fridge" && peakV > 0.2) return t("peakReasonFridge");
  if (sensor.type === "Kettle" || sensor.type === "Iron") return t("peakReasonNormal");
  return t("peakReasonUnusual");
}

const TSH_PER_KWH = 300;

function useAnimatedWatts(target: number, duration = 600) {
  const [display, setDisplay] = useState(target);
  const targetRef = useRef(target);
  const displayRef = useRef(target);

  useEffect(() => {
    if (targetRef.current === target) return;
    const start = displayRef.current;
    targetRef.current = target;
    const startTime = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(start + (target - start) * eased);
      displayRef.current = next;
      setDisplay(next);
      if (progress < 1) timer = setTimeout(tick, 16);
    };
    timer = setTimeout(tick, 16);
    return () => clearTimeout(timer);
  }, [target]);

  return display;
}

function ConfirmDialog({ sensor, onConfirm, onCancel }: {
  sensor: Sensor; onConfirm: () => void; onCancel: () => void;
}) {
  const { t } = useApp();
  const isOff = sensor.status === "off";
  return (
    <div className="absolute inset-0 z-50 bg-foreground/40 flex items-center justify-center p-6 animate-fade-in" onClick={onCancel}>
      <div className="bg-card rounded-2xl p-6 w-full animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-semibold text-lg">
          {isOff ? t("confirmTurnOn") : t("confirmTurnOff")} {sensor.name}?
        </h3>
        <p className="text-sm text-muted-foreground mt-2">
          {isOff ? t("confirmTurnOnMsg") : t("confirmTurnOffMsg")}
        </p>
        <p className="text-xs text-muted-foreground/70 mt-3 italic flex items-center gap-1">
          <Zap className="h-3 w-3 shrink-0" />{t("relayNote")}
        </p>
        <div className="flex gap-2 mt-5">
          <button onClick={onCancel} className="flex-1 py-3 rounded-xl border border-border font-medium text-sm">{t("cancel")}</button>
          <button onClick={onConfirm} className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-medium text-sm">{t("confirm")}</button>
        </div>
      </div>
    </div>
  );
}

export function DeviceDetail({ sensorId, onBack }: { sensorId: string; onBack: () => void }) {
  const { sensors, toggleSensor, t } = useApp();
  const sensor = sensors.find((s) => s.id === sensorId);
  const [period, setPeriod] = useState<Period>("Week");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const animWatts = useAnimatedWatts(sensor?.watts ?? 0);

  if (!sensor) return null;

  const data = genDeviceData(sensor, period);
  const total = +data.reduce((s, d) => s + d.v, 0).toFixed(2);
  const cost = Math.round(total * TSH_PER_KWH);

  const daysInPeriod = period === "Day" ? 1 : period === "Week" ? 7 : period === "Month" ? 30 : 365;
  const avgDaily = +(total / daysInPeriod).toFixed(3);

  const peakPoint = data.reduce((a, b) => (a.v > b.v ? a : b));
  const peakHour = getPeakHour(sensor);
  const peakTime = `${peakPoint.x} — ${peakHour}:00`;
  const reason = getPossibleReason(sensor, peakPoint.v, t);

  const dailyAvgCost = Math.round(avgDaily * TSH_PER_KWH);
  const weeklyProj = dailyAvgCost * 7;
  const monthlyProj = dailyAvgCost * 30;

  const periods: Period[] = ["Day", "Week", "Month", "Year"];
  const periodLabels: Record<Period, string> = { Day: t("day"), Week: t("week"), Month: t("month"), Year: t("year") };

  return (
    <div className="absolute inset-0 z-20 bg-background flex flex-col animate-fade-in">
      {/* Header */}
      <div className="px-5 pt-5 pb-3 flex items-center justify-between border-b border-border bg-background z-10 shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="h-9 w-9 rounded-xl bg-muted flex items-center justify-center">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2">
            <StatusDot status={sensor.status} />
            <div>
              <h1 className="text-base font-bold">{sensor.name}</h1>
              <p className="text-xs text-muted-foreground">
                {sensor.status === "off" ? t("poweredOff") : `${animWatts}W • ${sensor.status === "high" ? t("aboveNormal") : sensor.status === "critical" ? t("critical") : t("normal")}`}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={() => setConfirmOpen(true)}
          className={`h-9 w-9 rounded-xl flex items-center justify-center transition ${sensor.status === "off" ? "bg-muted text-muted-foreground" : "bg-primary-soft text-primary"}`}
        >
          <Power className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide px-5 pb-8">
        {/* Period tabs */}
        <div className="mt-4 bg-muted/60 p-1 rounded-full flex">
          {periods.map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-2 text-xs font-semibold rounded-full transition ${period === p ? "bg-background text-primary shadow-sm" : "text-muted-foreground"}`}
            >
              {periodLabels[p]}
            </button>
          ))}
        </div>

        {/* Chart */}
        <div className="mt-4 bg-card border border-border rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">{t("totalConsumption")}</p>
          <p className="text-xl font-bold">{total} <span className="text-sm font-medium text-muted-foreground">kWh</span></p>
          <div className="h-44 mt-3 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ left: 0, right: 8, top: 6, bottom: 0 }}>
                <defs>
                  <linearGradient id="dg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="x" stroke="var(--color-muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={10} tickLine={false} axisLine={false} width={30} />
                <Tooltip
                  contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12, fontSize: 12 }}
                  labelStyle={{ color: "var(--color-muted-foreground)" }}
                  formatter={(v: number) => [`${v} kWh`]}
                />
                <Area type="monotone" dataKey="v" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#dg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary cards */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <SummaryCard label={t("totalConsumption")} value={`${total}`} unit="kWh" />
          <SummaryCard label={t("estimatedCost")} value={`${cost.toLocaleString()}`} unit="TSH" />
          <SummaryCard label={t("avgDailyUsage")} value={`${avgDaily}`} unit="kWh" />
        </div>

        {/* Peak usage */}
        <div className="mt-4 bg-card border border-border rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">{t("peakSection")}</p>
          <div className="space-y-2.5">
            <PeakRow label={t("peakReading")} value={`${peakPoint.v} kWh`} />
            <PeakRow label={t("peakDateTime")} value={peakTime} />
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{t("possibleReason")}</p>
              <p className="text-xs text-foreground mt-0.5 leading-relaxed">{reason}</p>
            </div>
          </div>
        </div>

        {/* Bill breakdown */}
        <div className="mt-4 bg-card border border-border rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">{t("billBreakdown")}</p>
          <div className="space-y-2">
            <BillRow label={t("dailyAvgCost")} value={`TSH ${dailyAvgCost.toLocaleString()}`} />
            <BillRow label={t("weeklyProj")} value={`TSH ${weeklyProj.toLocaleString()}`} />
            <BillRow label={t("monthlyProj")} value={`TSH ${monthlyProj.toLocaleString()}`} highlight />
          </div>
        </div>

        {/* Relay note */}
        <p className="mt-4 text-xs text-muted-foreground/60 flex items-center gap-1.5">
          <Zap className="h-3 w-3 shrink-0" />{t("relayNote")}
        </p>
      </div>

      {confirmOpen && (
        <ConfirmDialog
          sensor={sensor}
          onConfirm={() => { toggleSensor(sensorId); setConfirmOpen(false); }}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </div>
  );
}

function SummaryCard({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="bg-card border border-border rounded-xl p-3 text-center">
      <p className="text-[9px] text-muted-foreground uppercase tracking-wide leading-tight">{label}</p>
      <p className="text-sm font-bold mt-1">{value}</p>
      <p className="text-[10px] text-muted-foreground">{unit}</p>
    </div>
  );
}

function PeakRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className="text-xs font-semibold text-foreground mt-0.5">{value}</p>
    </div>
  );
}

function BillRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`text-xs font-semibold ${highlight ? "text-primary" : "text-foreground"}`}>{value}</p>
    </div>
  );
}
