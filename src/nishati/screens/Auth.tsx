import { useState } from "react";
import { useApp } from "../store";
import { ArrowLeft } from "lucide-react";

function Field({ label, type = "text", value, onChange }: { label: string; type?: string; value: string; onChange: (v: string) => void }) {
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

export function SignUp() {
  const { setStep, setUser } = useApp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");

  return (
    <div className="flex-1 flex flex-col bg-background animate-fade-in overflow-y-auto">
      <button onClick={() => setStep("onboarding")} className="p-5 text-foreground self-start"><ArrowLeft className="h-5 w-5" /></button>
      <div className="px-6 pb-10">
        <h1 className="text-2xl font-bold">Create Account</h1>
        <p className="text-muted-foreground text-sm mt-1">Start monitoring your home energy.</p>
        <div className="mt-8 space-y-3">
          <Field label="Full Name" value={name} onChange={setName} />
          <Field label="Phone Number" value={phone} onChange={setPhone} />
          <Field label="Email" type="email" value={email} onChange={setEmail} />
          <Field label="Password" type="password" value={pw} onChange={setPw} />
          <Field label="Confirm Password" type="password" value={pw2} onChange={setPw2} />
        </div>
        <button
          onClick={() => { if (name) setUser({ name: name.split(" ")[0], phone, email }); setStep("hub"); }}
          className="w-full mt-8 bg-primary text-primary-foreground py-4 rounded-2xl font-semibold active:scale-[0.98] transition"
        >
          Sign Up
        </button>
        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{" "}
          <button onClick={() => setStep("signin")} className="text-primary font-semibold">Sign In</button>
        </p>
      </div>
    </div>
  );
}

export function SignIn() {
  const { setStep } = useApp();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");

  return (
    <div className="flex-1 flex flex-col bg-background animate-fade-in">
      <button onClick={() => setStep("signup")} className="p-5 text-foreground self-start"><ArrowLeft className="h-5 w-5" /></button>
      <div className="px-6 pb-10 flex-1">
        <h1 className="text-2xl font-bold">Welcome Back</h1>
        <p className="text-muted-foreground text-sm mt-1">Sign in to continue.</p>
        <div className="mt-8 space-y-3">
          <Field label="Phone or Email" value={id} onChange={setId} />
          <Field label="Password" type="password" value={pw} onChange={setPw} />
        </div>
        <div className="text-right mt-3">
          <button className="text-sm text-primary font-medium">Forgot Password?</button>
        </div>
        <button
          onClick={() => setStep("hub")}
          className="w-full mt-6 bg-primary text-primary-foreground py-4 rounded-2xl font-semibold active:scale-[0.98] transition"
        >
          Sign In
        </button>
        <p className="text-center text-sm text-muted-foreground mt-6">
          Don't have an account?{" "}
          <button onClick={() => setStep("signup")} className="text-primary font-semibold">Create one</button>
        </p>
      </div>
    </div>
  );
}
