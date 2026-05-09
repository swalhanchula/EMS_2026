import { useState } from "react";
import { useApp } from "../store";
import { ArrowLeft, Delete } from "lucide-react";

function Field({ label, type = "text", value, onChange }: {
  label: string; type?: string; value: string; onChange: (v: string) => void;
}) {
  const [focus, setFocus] = useState(false);
  const float = focus || value.length > 0;
  return (
    <div className="relative">
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        className="w-full bg-muted/50 border border-border rounded-xl px-4 pt-5 pb-2 text-foreground outline-none focus:border-primary focus:bg-background transition"
      />
      <label className={`absolute left-4 pointer-events-none transition-all ${float ? "top-1.5 text-[10px] text-primary font-medium tracking-wide uppercase" : "top-1/2 -translate-y-1/2 text-sm text-muted-foreground"}`}>
        {label}
      </label>
    </div>
  );
}

function PinDots({ digits, total }: { digits: string; total: number }) {
  return (
    <div className="flex justify-center gap-4 my-6">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={`h-14 w-14 rounded-full border-2 flex items-center justify-center text-2xl font-bold transition-all ${
            i < digits.length
              ? "bg-primary border-primary text-primary-foreground scale-105"
              : "border-border bg-muted/40"
          }`}
        >
          {i < digits.length ? "•" : ""}
        </span>
      ))}
    </div>
  );
}

function PinPad({ onPress, onDelete }: { onPress: (d: string) => void; onDelete: () => void }) {
  const keys = ["1","2","3","4","5","6","7","8","9","","0","del"];
  return (
    <div className="grid grid-cols-3 gap-3 mt-2">
      {keys.map((k, i) => {
        if (k === "") return <div key={i} />;
        if (k === "del") return (
          <button key={i} onClick={onDelete}
            className="h-14 w-full rounded-2xl bg-muted flex items-center justify-center active:scale-95 transition">
            <Delete className="h-5 w-5 text-foreground" />
          </button>
        );
        return (
          <button key={i} onClick={() => onPress(k)}
            className="h-14 w-full rounded-2xl bg-muted text-foreground text-xl font-semibold active:scale-95 active:bg-primary/10 transition">
            {k}
          </button>
        );
      })}
    </div>
  );
}

function PinToggle({ enabled, onToggle, label }: { enabled: boolean; onToggle: () => void; label: string }) {
  return (
    <button onClick={onToggle} className="flex items-center gap-2 text-sm text-primary font-medium mt-1">
      <span className={`shrink-0 h-5 w-9 rounded-full p-0.5 transition ${enabled ? "bg-primary" : "bg-muted"}`}>
        <span className={`block h-4 w-4 bg-background rounded-full shadow transition-transform ${enabled ? "translate-x-4" : ""}`} />
      </span>
      {label}
    </button>
  );
}

export function SignUp() {
  const { setStep, setUser, t } = useApp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [usePin, setUsePin] = useState(false);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [pinStep, setPinStep] = useState<"create" | "confirm">("create");
  const PIN_LEN = 4;

  const handlePinPress = (d: string) => {
    if (pinStep === "create") {
      const next = pin + d;
      if (pin.length < PIN_LEN) { setPin(next); if (next.length === PIN_LEN) setPinStep("confirm"); }
    } else {
      if (pin2.length < PIN_LEN) setPin2(pin2 + d);
    }
  };

  const handlePinDelete = () => {
    if (pinStep === "confirm") {
      if (pin2.length > 0) setPin2(pin2.slice(0, -1));
      else { setPinStep("create"); setPin(""); }
    } else {
      setPin(pin.slice(0, -1));
    }
  };

  const pinMismatch = pinStep === "confirm" && pin2.length === PIN_LEN && pin !== pin2;
  const canSubmit = !!(name && phone && (!usePin
    ? pw && pw2 && pw === pw2
    : pin.length === PIN_LEN && pin2.length === PIN_LEN && !pinMismatch
  ));

  return (
    <div className="flex-1 flex flex-col bg-background animate-fade-in overflow-y-auto">
      <button onClick={() => setStep("onboarding")} className="p-5 text-foreground self-start">
        <ArrowLeft className="h-5 w-5" />
      </button>
      <div className="px-6 pb-10">
        <h1 className="text-2xl font-bold">{t("createAccount")}</h1>
        <p className="text-muted-foreground text-sm mt-1">{t("createAccountSub")}</p>
        <div className="mt-8 space-y-3">
          <Field label={t("fullName")} value={name} onChange={setName} />
          <Field label={t("phoneNumber")} value={phone} onChange={setPhone} />
          <Field label={t("emailOptional")} type="email" value={email} onChange={setEmail} />
          {!usePin ? (
            <>
              <Field label={t("password")} type="password" value={pw} onChange={setPw} />
              <Field label={t("confirmPassword")} type="password" value={pw2} onChange={setPw2} />
            </>
          ) : (
            <div className="bg-muted/30 rounded-2xl px-4 pt-4 pb-2">
              <p className="text-sm font-semibold text-center">
                {pinStep === "create" ? t("createPin") : t("confirmPin")}
              </p>
              <PinDots digits={pinStep === "create" ? pin : pin2} total={PIN_LEN} />
              {pinMismatch && <p className="text-xs text-destructive text-center mb-2">{t("pinMismatch")}</p>}
              <PinPad onPress={handlePinPress} onDelete={handlePinDelete} />
            </div>
          )}
          <PinToggle
            enabled={usePin}
            onToggle={() => { setUsePin((v) => !v); setPin(""); setPin2(""); setPinStep("create"); }}
            label={usePin ? t("usePasswordInstead") : t("usePinInstead")}
          />
        </div>
        <button
          disabled={!canSubmit}
          onClick={() => { if (name) setUser({ name: name.split(" ")[0], phone, email }); setStep("hub"); }}
          className="w-full mt-8 bg-primary text-primary-foreground py-4 rounded-2xl font-semibold active:scale-[0.98] transition disabled:opacity-50"
        >
          {t("signUp")}
        </button>
        <p className="text-center text-sm text-muted-foreground mt-6">
          {t("haveAccount")}{" "}
          <button onClick={() => setStep("signin")} className="text-primary font-semibold">{t("signIn")}</button>
        </p>
      </div>
    </div>
  );
}

export function SignIn() {
  const { setStep, t } = useApp();
  const [phone, setPhone] = useState("");
  const [usePin, setUsePin] = useState(false);
  const [pw, setPw] = useState("");
  const [pin, setPin] = useState("");
  const PIN_LEN = 4;

  const canSubmit = !!(phone && (!usePin ? pw : pin.length === PIN_LEN));

  return (
    <div className="flex-1 flex flex-col bg-background animate-fade-in overflow-y-auto">
      <button onClick={() => setStep("signup")} className="p-5 text-foreground self-start">
        <ArrowLeft className="h-5 w-5" />
      </button>
      <div className="px-6 pb-10">
        <h1 className="text-2xl font-bold">{t("welcomeBack")}</h1>
        <p className="text-muted-foreground text-sm mt-1">{t("welcomeBackSub")}</p>
        <div className="mt-8 space-y-3">
          <Field label={t("phoneOrEmail")} value={phone} onChange={setPhone} />
          {!usePin ? (
            <>
              <Field label={t("password")} type="password" value={pw} onChange={setPw} />
              <div className="text-right">
                <button className="text-sm text-primary font-medium">{t("forgotPw")}</button>
              </div>
            </>
          ) : (
            <div className="bg-muted/30 rounded-2xl px-4 pt-4 pb-2">
              <p className="text-sm font-semibold text-center">{t("enterPin")}</p>
              <PinDots digits={pin} total={PIN_LEN} />
              <PinPad
                onPress={(d) => { if (pin.length < PIN_LEN) setPin(pin + d); }}
                onDelete={() => setPin(pin.slice(0, -1))}
              />
            </div>
          )}
          <PinToggle
            enabled={usePin}
            onToggle={() => { setUsePin((v) => !v); setPin(""); }}
            label={usePin ? t("usePasswordInstead") : t("usePinInstead")}
          />
        </div>
        <button
          disabled={!canSubmit}
          onClick={() => setStep("hub")}
          className="w-full mt-6 bg-primary text-primary-foreground py-4 rounded-2xl font-semibold active:scale-[0.98] transition disabled:opacity-50"
        >
          {t("signIn")}
        </button>
        <p className="text-center text-sm text-muted-foreground mt-6">
          {t("noAccount")}{" "}
          <button onClick={() => setStep("signup")} className="text-primary font-semibold">{t("createOne")}</button>
        </p>
      </div>
    </div>
  );
}
