import { useState } from "react";
import { useApp, type Notification } from "../store";
import { TopBar } from "../components/TopBar";
import { AlertTriangle, Clock, Info, CheckCircle2 } from "lucide-react";

type F = "All" | "Critical" | "Caution" | "Info";
const filterIds: F[] = ["All", "Critical", "Caution", "Info"];

export function Notifications({ onOpenSettings, onOpenProfile }: { onOpenSettings: () => void; onOpenProfile: () => void }) {
  const { notifications, t } = useApp();
  const [f, setF] = useState<F>("All");
  const labels: Record<F, string> = { All: t("all"), Critical: t("critical"), Caution: t("caution"), Info: t("info") };

  const filtered = notifications.filter((n) => {
    if (f === "All") return true;
    if (f === "Critical") return n.severity === "critical";
    if (f === "Caution") return n.severity === "caution";
    return n.severity === "info" || n.severity === "success";
  });

  const today = filtered.filter((n) => n.group === "today");
  const earlier = filtered.filter((n) => n.group === "earlier");

  return (
    <div className="flex-1 flex flex-col min-h-0 relative">
      {/* Sticky header — never scrolls away */}
      <div className="bg-background z-10 px-5 pt-5 pb-2">
        <div className="flex items-center justify-between mb-1">
          <div>
            <h1 className="text-xl font-bold">{t("notifications")}</h1>
            <p className="text-xs text-muted-foreground">{t("notificationsSub")}</p>
          </div>
          <TopBar onOpenSettings={onOpenSettings} onOpenProfile={onOpenProfile} />
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 mt-3">
          {filterIds.map((x) => (
            <button
              key={x}
              onClick={() => setF(x)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-full transition whitespace-nowrap ${f === x ? "bg-primary text-primary-foreground" : "bg-muted text-foreground border border-border"}`}
            >
              {labels[x]}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable notification list */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-5 pt-4 pb-6 space-y-5">
        {today.length > 0 && <Group label={t("today")} items={today} />}
        {earlier.length > 0 && <Group label={t("earlier")} items={earlier} />}
        {filtered.length === 0 && <p className="text-center text-sm text-muted-foreground py-12">{t("noNotifications")}</p>}
      </div>
    </div>
  );
}

function Group({ label, items }: { label: string; items: Notification[] }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mb-2">{label}</p>
      <div className="space-y-2">
        {items.map((n) => <NotifCard key={n.id} n={n} />)}
      </div>
    </div>
  );
}

const meta = {
  critical: { border: "border-l-destructive", bg: "bg-destructive/10", color: "text-destructive", Icon: AlertTriangle },
  caution: { border: "border-l-warning", bg: "bg-warning/15", color: "text-warning", Icon: Clock },
  info: { border: "border-l-info", bg: "bg-info/15", color: "text-info", Icon: Info },
  success: { border: "border-l-success", bg: "bg-success/15", color: "text-success", Icon: CheckCircle2 },
} as const;

function NotifCard({ n }: { n: Notification }) {
  const [open, setOpen] = useState(false);
  const m = meta[n.severity];
  const Icon = m.Icon;
  return (
    <button
      onClick={() => setOpen(!open)}
      className={`w-full text-left bg-card border border-border border-l-4 ${m.border} rounded-xl p-3.5 shadow-sm flex items-start gap-3 active:scale-[0.99] transition`}
    >
      <div className={`h-9 w-9 rounded-xl ${m.bg} ${m.color} flex items-center justify-center shrink-0`}>
        <Icon className="h-4.5 w-4.5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold truncate">{n.title}</p>
          {!n.read && <span className="h-2 w-2 rounded-full bg-primary shrink-0" />}
        </div>
        <p className={`text-xs text-muted-foreground mt-0.5 ${open ? "" : "line-clamp-2"}`}>{n.description}</p>
        <p className="text-[10px] text-muted-foreground mt-1.5">{n.time}</p>
      </div>
    </button>
  );
}