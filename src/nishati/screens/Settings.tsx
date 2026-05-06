import { useApp } from "../store";
import { ArrowLeft, Moon, Sun, Bell, Smartphone, AlertTriangle, Router, Plus, Trash2, Lock, Phone, Info, FileText, HeadphonesIcon, Languages } from "lucide-react";

export function Settings({ onBack }: { onBack: () => void }) {
  const { theme, toggleTheme, smsAlerts, pushAlerts, criticalOnly, setSetting, hubConnected, sensors, removeSensor, setStep, lang, setLang, t } = useApp();

  return (
    <div className="absolute inset-0 z-30 bg-background animate-fade-in flex flex-col overflow-y-auto scrollbar-hide">
      <header className="px-5 pt-5 pb-3 flex items-center gap-3 sticky top-0 bg-background z-10">
        <button onClick={onBack}><ArrowLeft className="h-5 w-5" /></button>
        <h1 className="text-xl font-bold">{t("settings")}</h1>
      </header>

      <div className="px-5 pb-8 space-y-6">
        <Section title={t("appearance")}>
          <Row icon={theme === "light" ? Sun : Moon} label={t("theme")} value={theme === "light" ? t("light") : t("dark")}>
            <Toggle checked={theme === "dark"} onChange={toggleTheme} />
          </Row>
          <Row icon={Languages} label={t("language")} value={lang === "en" ? t("english") : t("swahili")}>
            <div className="flex bg-muted rounded-full p-0.5">
              <button
                onClick={() => setLang("en")}
                className={`px-3 py-1 text-xs font-semibold rounded-full transition ${lang === "en" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >EN</button>
              <button
                onClick={() => setLang("sw")}
                className={`px-3 py-1 text-xs font-semibold rounded-full transition ${lang === "sw" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >SW</button>
            </div>
          </Row>
        </Section>

        <Section title={t("notifications")}>
          <Row icon={Smartphone} label={t("smsAlerts")} value={t("smsAlertsSub")}>
            <Toggle checked={smsAlerts} onChange={(v) => setSetting("smsAlerts", v)} />
          </Row>
          <Row icon={Bell} label={t("pushNotif")}>
            <Toggle checked={pushAlerts} onChange={(v) => setSetting("pushAlerts", v)} />
          </Row>
          <Row icon={AlertTriangle} label={t("criticalOnly")}>
            <Toggle checked={criticalOnly} onChange={(v) => setSetting("criticalOnly", v)} />
          </Row>
        </Section>

        <Section title={t("hubSensors")}>
          <Row icon={Router} label={t("nishatiHub")} value={hubConnected ? t("connected") : t("notConnected")}>
            <span className={`h-2 w-2 rounded-full ${hubConnected ? "bg-success" : "bg-inactive"}`} />
          </Row>
          {sensors.map((s) => (
            <Row key={s.id} icon={() => <span className="h-2 w-2 rounded-full bg-primary" />} label={s.name} value={`${s.watts}W`}>
              <button onClick={() => removeSensor(s.id)} className="text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
            </Row>
          ))}
          <button onClick={() => { onBack(); setStep("sensor"); }} className="w-full mt-2 flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-border text-sm font-medium text-primary">
            <Plus className="h-4 w-4" /> {t("addNewSensor")}
          </button>
        </Section>

        <Section title={t("account")}>
          <Row icon={Lock} label={t("changePw")} />
          <Row icon={Phone} label={t("changePhone")} />
        </Section>

        <Section title={t("about")}>
          <Row icon={Info} label={t("appVersion")} value="1.0.0" />
          <Row icon={HeadphonesIcon} label={t("contactSupport")} />
          <Row icon={FileText} label={t("termsOfUse")} />
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 px-1">{title}</p>
      <div className="bg-card border border-border rounded-2xl divide-y divide-border overflow-hidden">{children}</div>
    </div>
  );
}

function Row({ icon: Icon, label, value, children }: { icon: any; label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <div className="h-8 w-8 rounded-lg bg-primary-soft text-primary flex items-center justify-center shrink-0">
        {typeof Icon === "function" ? <Icon /> : null}
        {Icon && typeof Icon !== "function" ? <Icon className="h-4 w-4" /> : null}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{label}</p>
        {value && <p className="text-xs text-muted-foreground mt-0.5">{value}</p>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`h-6 w-11 rounded-full p-0.5 transition ${checked ? "bg-primary" : "bg-muted"}`}
    >
      <span className={`block h-5 w-5 bg-background rounded-full shadow transition-transform ${checked ? "translate-x-5" : ""}`} />
    </button>
  );
}

export function Profile({ onBack }: { onBack: () => void }) {
  const { user, t } = useApp();
  return (
    <div className="absolute inset-0 z-30 bg-background animate-fade-in flex flex-col">
      <header className="px-5 pt-5 pb-3 flex items-center gap-3">
        <button onClick={onBack}><ArrowLeft className="h-5 w-5" /></button>
        <h1 className="text-xl font-bold">{t("profile")}</h1>
      </header>
      <div className="flex-1 px-5">
        <div className="flex flex-col items-center mt-6">
          <div className="h-24 w-24 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-3xl font-bold shadow-lg">
            {user.name.charAt(0)}
          </div>
          <h2 className="text-xl font-bold mt-4">{user.name}</h2>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
        <div className="mt-8 bg-card border border-border rounded-2xl divide-y divide-border">
          <ProfileRow label={t("fullName")} value={user.name} />
          <ProfileRow label={t("phoneNumber")} value={user.phone} />
          <ProfileRow label={t("email")} value={user.email} />
        </div>
        <button className="w-full mt-4 bg-primary text-primary-foreground py-3.5 rounded-2xl font-semibold">
          {t("editProfile")}
        </button>
      </div>
    </div>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-4 py-3">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">{label}</p>
      <p className="text-sm mt-0.5 font-medium">{value}</p>
    </div>
  );
}
