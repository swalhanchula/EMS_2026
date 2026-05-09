import { useApp } from "../store";
import type { Lang } from "../i18n";
import { BoltLogo } from "../components/Logo";

export function LanguageSelect() {
  const { setStep, setLang, t } = useApp();

  const select = (l: Lang) => {
    setLang(l);
    setStep("onboarding");
  };

  return (
    <div className="flex-1 flex flex-col bg-background animate-fade-in">
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="text-primary mb-2">
          <BoltLogo size={48} />
        </div>
        <h1 className="text-2xl font-bold mt-4">{t("chooseLanguage")}</h1>
        <p className="text-sm text-muted-foreground mt-2">{t("chooseLanguageSub")}</p>

        <div className="w-full mt-10 grid grid-cols-2 gap-4">
          <LangCard
            flag="🇬🇧"
            name="English"
            tagline="Smart Energy. Simpler Life."
            onSelect={() => select("en")}
          />
          <LangCard
            flag="🇹🇿"
            name="Kiswahili"
            tagline="Nishati Bora. Maisha Rahisi."
            onSelect={() => select("sw")}
          />
        </div>
      </div>
    </div>
  );
}

function LangCard({ flag, name, tagline, onSelect }: {
  flag: string;
  name: string;
  tagline: string;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className="flex flex-col items-center gap-3 p-5 bg-card border-2 border-border rounded-2xl shadow-sm active:scale-[0.97] transition hover:border-primary hover:shadow-md"
    >
      <span className="text-4xl">{flag}</span>
      <span className="text-base font-bold text-foreground">{name}</span>
      <span className="text-[11px] text-muted-foreground leading-snug">{tagline}</span>
    </button>
  );
}
