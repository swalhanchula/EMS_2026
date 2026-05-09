import { useState, useEffect, useRef } from "react";
import { useApp } from "../store";
import type { Sensor } from "../store";
import { CircleRing } from "../components/CircleRing";
import { StatusDot } from "../components/StatusDot";
import { Power, Plus, X, Zap } from "lucide-react";
import { TopBar } from "../components/TopBar";

const HOUSE_BG = "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=800&q=60";

function useAnimatedWatts(target: number, duration = 600) {
  const [display, setDisplay] = useState(target);
  const startRef = useRef(target);
  const targetRef = useRef(target);

  useEffect(() => {
    if (targetRef.current === target) return;
    startRef.current = display;
    targetRef.current = target;
    const startTime = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startRef.current + (target - startRef.current) * eased);
      setDisplay(next);
      if (progress < 1) timer = setTimeout(tick, 16);
    };
    timer = setTimeout(tick, 16);
    return () => clearTimeout(timer);
  }, [target]);

  return display;
}

function SensorCard({ s, onToggleRequest }: { s: Sensor; onToggleRequest: (s: Sensor) => void }) {
  const { t } = useApp();
  const animWatts = useAnimatedWatts(s.watts);

  return (
    <div className="bg-card border border-border rounded-2xl p-3.5 shadow-sm">
      <div className="flex items-center gap-3">
        <StatusDot status={s.status} />
        <div className="flex-1">
          <p className="text-sm font-semibold">{s.name}</p>
          <p className="text-xs text-muted-foreground">
            {s.status === "off"
              ? t("poweredOff")
              : `${animWatts}W • ${s.status === "high" ? t("aboveNormal") : s.status === "critical" ? t("critical") : t("normal")}`}
          </p>
        </div>
        <button
          onClick={() => onToggleRequest(s)}
          className={`h-9 w-9 rounded-xl flex items-center justify-center transition ${s.status === "off" ? "bg-muted text-muted-foreground" : "bg-primary-soft text-primary"}`}
        >
          <Power className="h-4 w-4" />
        </button>
      </div>
      <p className="text-[10px] text-muted-foreground/60 mt-2 flex items-center gap-1">
        <Zap className="h-3 w-3" />{t("relayNote")}
      </p>
    </div>
  );
}

function ConfirmDialog({ sensor, onConfirm, onCancel }: {
  sensor: Sensor;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useApp();
  const isOff = sensor.status === "off";
  return (
    <div
      className="absolute inset-0 z-50 bg-foreground/40 flex items-center justify-center p-6 animate-fade-in"
      onClick={onCancel}
    >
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
          <button onClick={onCancel} className="flex-1 py-3 rounded-xl border border-border font-medium text-sm">
            {t("cancel")}
          </button>
          <button onClick={onConfirm} className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-medium text-sm">
            {t("confirm")}
          </button>
        </div>
      </div>
    </div>
  );
}

export function HomeScreen({ onOpenSettings, onOpenProfile }: { onOpenSettings: () => void; onOpenProfile: () => void }) {
  const { user, sensors, toggleSensor, luku, setLuku, t } = useApp();
  const [view, setView] = useState<"energy" | "token">("energy");
  const [updateOpen, setUpdateOpen] = useState(false);
  const [confirmSensor, setConfirmSensor] = useState<Sensor | null>(null);

  const totalW = sensors.reduce((sum, s) => sum + s.watts, 0);
  const dailyLimit = 800;
  const usagePct = Math.min(100, Math.round((totalW / dailyLimit) * 100));
  const tokenPct = Math.min(100, Math.round((luku.units / 60) * 100));
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });
  const hour = new Date().getHours();
  const greet = hour < 12 ? t("morning") : hour < 18 ? t("afternoon") : t("evening");

  const handleConfirm = () => {
    if (confirmSensor) { toggleSensor(confirmSensor.id); setConfirmSensor(null); }
  };

  return (
    <div className="flex-1 flex flex-col relative min-h-0">
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <div className="absolute inset-x-0 top-0 h-[420px] opacity-[0.06] pointer-events-none">
          <img src={HOUSE_BG} alt="" className="w-full h-full object-cover" />
        </div>

        <header className="relative px-5 pt-5 pb-3 flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{today}</p>
            <h1 className="text-xl font-bold mt-0.5">{greet}, {user.name} 👋</h1>
            <p className="text-xs text-muted-foreground mt-0.5">{t("karibu")}</p>
          </div>
          <TopBar onOpenSettings={onOpenSettings} onOpenProfile={onOpenProfile} />
        </header>

        <div className="relative px-5 mt-2">
          <div className="bg-muted/60 p-1 rounded-full flex">
            {(["energy", "token"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`flex-1 py-2 text-xs font-semibold rounded-full transition ${view === v ? "bg-background text-primary shadow-sm" : "text-muted-foreground"}`}
              >
                {v === "energy" ? t("energyUsage") : t("tokenBalance")}
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-col items-center">
            {view === "energy" ? (
              <CircleRing percent={usagePct} primary={`${totalW}W`} label={`${usagePct}% ${t("dailyLimit")}`} sublabel={t("liveConsumption")} />
            ) : (
              <CircleRing percent={tokenPct} primary={`${luku.units}`} label={t("unitsRemaining")} sublabel={`≈ TSH ${(luku.units * (luku.amount / Math.max(1, luku.units))).toFixed(0)}`} />
            )}
            <div className="w-full mt-4 grid grid-cols-2 gap-3">
              {view === "energy" ? (
                <>
                  <Stat label={t("todaysUsage")} value="2.4 kWh" />
                  <Stat label={t("totalUsed")} value={`${totalW}W`} />
                </>
              ) : (
                <>
                  <Stat label={t("daysRemaining")} value={`~${Math.max(1, Math.round(luku.units / 4))} ${t("days")}`} />
                  <Stat label={t("tshValue")} value={`TSH ${luku.amount.toLocaleString()}`} />
                </>
              )}
            </div>
          </div>
        </div>

        <section className="relative px-5 mt-6 pb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">{t("connectedDevices")}</h2>
            <span className="text-xs text-muted-foreground">{sensors.length} {t("sensors")}</span>
          </div>
          <div className="space-y-2.5">
            {sensors.map((s) => (
              <SensorCard key={s.id} s={s} onToggleRequest={setConfirmSensor} />
            ))}
          </div>
        </section>
      </div>

      {/* Sticky LUKU button */}
      <div className="px-5 py-3 bg-background/80 backdrop-blur-sm border-t border-border/30">
        <button
          onClick={() => setUpdateOpen(true)}
          className="w-full bg-primary text-primary-foreground py-3.5 rounded-2xl font-semibold shadow-xl flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" /> {t("updateLuku")}
        </button>
      </div>

      {confirmSensor && (
        <ConfirmDialog sensor={confirmSensor} onConfirm={handleConfirm} onCancel={() => setConfirmSensor(null)} />
      )}

      {updateOpen && (
        <UpdateLukuSheet
          onClose={() => setUpdateOpen(false)}
          onSave={(u, a) => { setLuku({ units: u, amount: a, date: new Date().toISOString().slice(0, 10) }); setUpdateOpen(false); }}
        />
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card border border-border rounded-xl p-3">
      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className="text-sm font-bold mt-0.5">{value}</p>
    </div>
  );
}

function UpdateLukuSheet({ onClose, onSave }: { onClose: () => void; onSave: (u: number, a: number) => void }) {
  const { t } = useApp();
  const [u, setU] = useState("");
  const [a, setA] = useState("");
  return (
    <div className="absolute inset-0 z-40 bg-foreground/40 flex items-end animate-fade-in" onClick={onClose}>
      <div className="w-full bg-background rounded-t-3xl p-6 animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-lg">{t("updateLukuTitle")}</h3>
          <button onClick={onClose}><X className="h-5 w-5 text-muted-foreground" /></button>
        </div>
        <div className="space-y-3">
          <input type="number" value={u} onChange={(e) => setU(e.target.value)} placeholder={t("unitsReceived")} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 outline-none focus:border-primary" />
          <input type="number" value={a} onChange={(e) => setA(e.target.value)} placeholder={t("amountPaid")} className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 outline-none focus:border-primary" />
        </div>
        <button onClick={() => onSave(Number(u) || 0, Number(a) || 0)} className="w-full mt-4 bg-primary text-primary-foreground py-3.5 rounded-2xl font-semibold">
          {t("save")}
        </button>
      </div>
    </div>
  );
}
