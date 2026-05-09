import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { translations, type Lang, type TKey } from "./i18n";

export type Sensor = {
  id: string;
  name: string;
  type: string;
  watts: number;
  prevWatts?: number;
  status: "normal" | "high" | "critical" | "off";
};

export type Notification = {
  id: string;
  severity: "critical" | "caution" | "info" | "success";
  title: string;
  description: string;
  time: string;
  group: "today" | "earlier";
  read?: boolean;
};

export type Step =
  | "splash"
  | "language"
  | "onboarding"
  | "signup"
  | "signin"
  | "hub"
  | "sensor"
  | "luku"
  | "main";

type LukuData = { units: number; amount: number; date: string };

type AppState = {
  step: Step;
  setStep: (s: Step) => void;
  user: { name: string; phone: string; email: string };
  setUser: (u: Partial<AppState["user"]>) => void;
  sensors: Sensor[];
  addSensor: (s: Sensor) => void;
  toggleSensor: (id: string) => void;
  removeSensor: (id: string) => void;
  luku: LukuData;
  setLuku: (l: LukuData) => void;
  notifications: Notification[];
  theme: "light" | "dark";
  toggleTheme: () => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: TKey) => string;
  hubConnected: boolean;
  setHubConnected: (v: boolean) => void;
  smsAlerts: boolean;
  pushAlerts: boolean;
  criticalOnly: boolean;
  setSetting: (k: "smsAlerts" | "pushAlerts" | "criticalOnly", v: boolean) => void;
  reset: () => void;
};

const defaultSensors: Sensor[] = [
  { id: "s1", name: "Fridge", type: "Fridge", watts: 120, status: "high" },
  { id: "s2", name: "TV", type: "TV", watts: 65, status: "normal" },
  { id: "s3", name: "Lights", type: "Lights", watts: 40, status: "normal" },
  { id: "s4", name: "Kettle", type: "Kettle", watts: 0, status: "off" },
];

const defaultNotifications: Notification[] = [
  { id: "n1", severity: "critical", title: "LUKU tokens critically low", description: "3 units remaining. Please recharge immediately.", time: "10 min ago", group: "today", read: false },
  { id: "n2", severity: "caution", title: "Fridge running hot", description: "Fridge has been above normal power for 4 hours. Consider checking it.", time: "2 hours ago", group: "today", read: false },
  { id: "n3", severity: "info", title: "Daily usage update", description: "Your energy usage today is 15% higher than yesterday.", time: "5 hours ago", group: "today", read: true },
  { id: "n4", severity: "success", title: "Hub synced successfully", description: "Hub synced to cloud at 12:00 PM.", time: "Yesterday", group: "earlier", read: true },
  { id: "n5", severity: "critical", title: "Power spike detected", description: "Unusual power spike on TV sensor at 11:30 PM.", time: "2 days ago", group: "earlier", read: true },
  { id: "n6", severity: "caution", title: "80% of LUKU used", description: "You have used 80% of your LUKU tokens. Consider recharging soon.", time: "3 days ago", group: "earlier", read: true },
];

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState<Step>("splash");
  const [user, setUserState] = useState({ name: "Swalha", phone: "+255 712 345 678", email: "swalha@example.com" });
  const [sensors, setSensors] = useState<Sensor[]>(defaultSensors);
  const [luku, setLuku] = useState<LukuData>({ units: 48, amount: 5000, date: new Date().toISOString().slice(0, 10) });
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [hubConnected, setHubConnected] = useState(false);
  const [smsAlerts, setSms] = useState(true);
  const [pushAlerts, setPush] = useState(true);
  const [criticalOnly, setCrit] = useState(false);
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const value: AppState = {
    step, setStep,
    user,
    setUser: (u) => setUserState((p) => ({ ...p, ...u })),
    sensors,
    addSensor: (s) => setSensors((p) => [...p, s]),
    toggleSensor: (id) => setSensors((p) => p.map((s) => {
      if (s.id !== id) return s;
      if (s.status === "off") {
        return { ...s, status: "normal", watts: s.prevWatts ?? 50, prevWatts: undefined };
      }
      return { ...s, status: "off", watts: 0, prevWatts: s.watts };
    })),
    removeSensor: (id) => setSensors((p) => p.filter((s) => s.id !== id)),
    luku, setLuku,
    notifications: defaultNotifications,
    theme,
    toggleTheme: () => setTheme((t) => t === "light" ? "dark" : "light"),
    lang,
    setLang,
    t: (k: TKey) => translations[lang][k] ?? translations.en[k],
    hubConnected, setHubConnected,
    smsAlerts, pushAlerts, criticalOnly,
    setSetting: (k, v) => {
      if (k === "smsAlerts") setSms(v);
      if (k === "pushAlerts") setPush(v);
      if (k === "criticalOnly") setCrit(v);
    },
    reset: () => {
      setStep("splash");
      setSensors(defaultSensors);
      setHubConnected(false);
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}
