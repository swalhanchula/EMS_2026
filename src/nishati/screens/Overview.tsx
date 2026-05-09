import { useState } from "react";
import { useApp } from "../store";
import { TopBar } from "../components/TopBar";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { TrendingDown, TrendingUp, ChevronRight } from "lucide-react";

const dataMap = {
  Day: Array.from({ length: 12 }, (_, i) => ({ x: `${i * 2}h`, v: 0.1 + Math.abs(Math.sin(i / 1.5)) * 0.6 + (i > 6 && i < 9 ? 0.4 : 0) })),
  Week: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => ({ x: d, v: 1.8 + Math.sin(i) * 0.7 + 0.6 })),
  Month: Array.from({ length: 4 }, (_, i) => ({ x: `W${i + 1}`, v: 14 + Math.cos(i) * 3 })),
  Year: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m, i) => ({ x: m, v: 60 + Math.sin(i) * 18 })),
};

const summary = {
  Day: { total: 4.2, cost: 1260, peak: "7:00 PM (1.1 kWh)", change: 16, up: true },
  Week: { total: 18.6, cost: 5580, peak: "Saturday (3.2 kWh)", change: 16, up: true },
  Month: { total: 78.4, cost: 23520, peak: "Week 3 (21 kWh)", change: 10, up: false },
  Year: { total: 920, cost: 276000, peak: "December (98 kWh)", change: 8, up: true },
};

export function Overview({ onOpenSettings, onOpenProfile, onDeviceSelect }: {
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onDeviceSelect: (id: string) => void;
}) {
  const { sensors, t } = useApp();
  const [period, setPeriod] = useState<keyof typeof dataMap>("Week");
  const data = dataMap[period];
  const s = summary[period];
  const maxW = Math.max(...sensors.map((x) => x.watts), 1);
  const periodLabels: Record<keyof typeof dataMap, string> = {
    Day: t("day"), Week: t("week"), Month: t("month"), Year: t("year"),
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto scrollbar-hide">
      <header className="px-5 pt-5 pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">{t("energyOverview")}</h1>
          <p className="text-xs text-muted-foreground">{t("overviewSub")}</p>
        </div>
        <TopBar onOpenSettings={onOpenSettings} onOpenProfile={onOpenProfile} />
      </header>

      <div className="px-5">
        <div className="bg-muted/60 p-1 rounded-full flex">
          {(Object.keys(dataMap) as (keyof typeof dataMap)[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-2 text-xs font-semibold rounded-full transition ${period === p ? "bg-background text-primary shadow-sm" : "text-muted-foreground"}`}
            >
              {periodLabels[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 mt-4">
        <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-xs text-muted-foreground">{t("totalConsumption")}</p>
              <p className="text-2xl font-bold mt-0.5">{s.total} <span className="text-sm font-medium text-muted-foreground">kWh</span></p>
            </div>
            <div className={`flex items-center gap-1 text-xs font-semibold ${s.up ? "text-destructive" : "text-success"}`}>
              {s.up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {s.change}%
            </div>
          </div>
          <div className="h-44 mt-3 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ left: 0, right: 8, top: 6, bottom: 0 }}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="x" stroke="var(--color-muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={10} tickLine={false} axisLine={false} width={28} />
                <Tooltip
                  contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12, fontSize: 12 }}
                  labelStyle={{ color: "var(--color-muted-foreground)" }}
                  formatter={(v: number) => [`${v.toFixed(2)} kWh`, "Usage"]}
                />
                <Area type="monotone" dataKey="v" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="px-5 mt-3 grid grid-cols-2 gap-3">
        <Card label={t("estimatedCost")} value={`TSH ${s.cost.toLocaleString()}`} />
        <Card label={t("peakUsage")} value={s.peak} small />
      </div>

      <div className="px-5 mt-5 pb-6">
        <h2 className="text-sm font-semibold mb-3">{t("usageByDevice")}</h2>
        <div className="space-y-3">
          {sensors.map((d) => {
            const pct = Math.round((d.watts / maxW) * 100);
            const color = d.status === "critical" ? "bg-destructive" : d.status === "high" ? "bg-warning" : d.status === "off" ? "bg-inactive" : "bg-success";
            return (
              <button
                key={d.id}
                onClick={() => onDeviceSelect(d.id)}
                className="w-full bg-card border border-border rounded-xl p-3 text-left active:scale-[0.99] transition hover:border-primary/40"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{d.name}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground text-xs">{d.watts}W</span>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                </div>
                <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                  <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${Math.max(4, pct)}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Card({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-3.5 shadow-sm">
      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className={`font-bold mt-1 ${small ? "text-sm" : "text-lg"}`}>{value}</p>
    </div>
  );
}
