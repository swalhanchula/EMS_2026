import { Home, BarChart3, Bell, Lightbulb } from "lucide-react";
import { useApp } from "../store";
import type { TKey } from "../i18n";

export type Tab = "home" | "overview" | "notifications" | "tips";

const items: { id: Tab; key: TKey; icon: typeof Home }[] = [
  { id: "home", key: "navHome", icon: Home },
  { id: "overview", key: "navOverview", icon: BarChart3 },
  { id: "notifications", key: "navAlerts", icon: Bell },
  { id: "tips", key: "navTips", icon: Lightbulb },
];

export function BottomNav({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const { t } = useApp();
  return (
    <nav className="border-t border-border bg-background/95 backdrop-blur px-2 pt-2 pb-3 shrink-0">
      <div className="flex justify-around">
        {items.map(({ id, key, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl transition ${active ? "text-primary" : "text-muted-foreground"}`}
            >
              <Icon className={`h-5 w-5 transition ${active ? "stroke-[2.5]" : ""}`} />
              <span className={`text-[10px] font-medium ${active ? "font-semibold" : ""}`}>{t(key)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
