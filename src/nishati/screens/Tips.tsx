import { useState } from "react";
import { TopBar } from "../components/TopBar";
import { Sparkles, Plug, Sunrise, Lightbulb, Target, BatteryCharging, ChevronDown } from "lucide-react";
import { useApp } from "../store";
import type { TKey } from "../i18n";

const tipDefs: { Icon: typeof Plug; titleKey: TKey; descKey: TKey }[] = [
  { Icon: Plug, titleKey: "tip1Title", descKey: "tip1Desc" },
  { Icon: Sunrise, titleKey: "tip2Title", descKey: "tip2Desc" },
  { Icon: Lightbulb, titleKey: "tip3Title", descKey: "tip3Desc" },
  { Icon: Target, titleKey: "tip4Title", descKey: "tip4Desc" },
  { Icon: BatteryCharging, titleKey: "tip5Title", descKey: "tip5Desc" },
];

export function Tips({ onOpenSettings, onOpenProfile }: { onOpenSettings: () => void; onOpenProfile: () => void }) {
  const { t } = useApp();
  return (
    <div className="flex-1 flex flex-col overflow-y-auto scrollbar-hide">
      <header className="px-5 pt-5 pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">{t("tipsInsights")}</h1>
          <p className="text-xs text-muted-foreground">{t("tipsSub")}</p>
        </div>
        <TopBar onOpenSettings={onOpenSettings} onOpenProfile={onOpenProfile} />
      </header>

      <div className="px-5">
        <div className="bg-primary text-primary-foreground rounded-2xl p-5 shadow-lg">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wider opacity-90">{t("smartInsight")}</p>
          </div>
          <p className="mt-3 text-sm leading-relaxed">{t("insightText")}</p>
        </div>
      </div>

      <div className="px-5 mt-6">
        <h2 className="text-sm font-semibold mb-3">{t("energyTips")}</h2>
        <div className="space-y-2.5">
          {tipDefs.map((d, i) => <TipCard key={i} Icon={d.Icon} title={t(d.titleKey)} desc={t(d.descKey)} />)}
        </div>
      </div>

      <div className="px-5 mt-6 pb-8">
        <h2 className="text-sm font-semibold mb-3">{t("didYouKnow")}</h2>
        <div className="space-y-2.5">
          <Fact text={t("fact1")} />
          <Fact text={t("fact2")} />
          <Fact text={t("fact3")} />
        </div>
      </div>
    </div>
  );
}

function TipCard({ Icon, title, desc }: { Icon: typeof Plug; title: string; desc: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-3 text-left">
        <div className="h-10 w-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
          <Icon className="h-5 w-5" />
        </div>
        <p className="flex-1 text-sm font-semibold">{title}</p>
        <ChevronDown className={`h-4 w-4 text-muted-foreground transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="text-xs text-muted-foreground mt-3 leading-relaxed animate-fade-in">{desc}</p>}
    </div>
  );
}

function Fact({ text }: { text: string }) {
  return (
    <div className="bg-primary-soft border border-primary/10 rounded-xl p-3.5">
      <p className="text-xs text-foreground leading-relaxed">💡 {text}</p>
    </div>
  );
}
