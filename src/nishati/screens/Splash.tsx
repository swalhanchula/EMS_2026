import { useEffect } from "react";
import { useApp } from "../store";
import { BoltLogo } from "../components/Logo";

export function Splash() {
  const { setStep } = useApp();
  useEffect(() => {
    const t = setTimeout(() => setStep("onboarding"), 2000);
    return () => clearTimeout(t);
  }, [setStep]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-primary text-primary-foreground animate-fade-in">
      <div className="text-primary-foreground animate-scale-in">
        <BoltLogo size={96} />
      </div>
      <h1 className="mt-6 text-4xl font-bold tracking-tight">Nishati</h1>
      <p className="text-sm font-medium tracking-widest opacity-80 mt-1">IoT</p>
      <p className="mt-8 text-sm opacity-80">Smart Energy. Simpler Life.</p>
      <div className="absolute bottom-12 flex gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground/60 animate-pulse" />
        <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground/60 animate-pulse [animation-delay:0.2s]" />
        <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground/60 animate-pulse [animation-delay:0.4s]" />
      </div>
    </div>
  );
}
