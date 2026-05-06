import { useEffect, useState } from "react";
import { useApp } from "../store";
import { Bluetooth, Check, Router as RouterIcon } from "lucide-react";

export function HubConnect() {
  const { setStep, setHubConnected } = useApp();
  const [phase, setPhase] = useState<"scanning" | "found" | "connecting" | "done">("scanning");

  useEffect(() => {
    if (phase === "scanning") {
      const t = setTimeout(() => setPhase("found"), 2200);
      return () => clearTimeout(t);
    }
    if (phase === "connecting") {
      const t = setTimeout(() => { setPhase("done"); setHubConnected(true); }, 1500);
      return () => clearTimeout(t);
    }
  }, [phase, setHubConnected]);

  return (
    <div className="flex-1 flex flex-col bg-background animate-fade-in p-6">
      <h1 className="text-2xl font-bold mt-4">Connect Your Nishati Hub</h1>
      <p className="text-muted-foreground text-sm mt-1">Make sure your hub is powered on and nearby.</p>

      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="relative h-44 w-44 flex items-center justify-center">
          {phase === "scanning" && (
            <>
              <span className="absolute inset-0 rounded-full bg-primary/20 animate-pulse-ring" />
              <span className="absolute inset-0 rounded-full bg-primary/15 animate-pulse-ring [animation-delay:0.6s]" />
            </>
          )}
          <div className={`h-28 w-28 rounded-full flex items-center justify-center shadow-lg transition-colors ${phase === "done" ? "bg-success" : "bg-primary"} text-primary-foreground`}>
            {phase === "done" ? <Check className="h-12 w-12" strokeWidth={2.5} /> : <Bluetooth className="h-12 w-12" />}
          </div>
        </div>
        <p className="mt-8 text-sm text-muted-foreground">
          {phase === "scanning" && "Scanning for nearby hubs..."}
          {phase === "found" && "Hub found nearby"}
          {phase === "connecting" && "Connecting..."}
          {phase === "done" && "Hub Connected Successfully"}
        </p>

        {(phase === "found" || phase === "connecting") && (
          <div className="mt-8 w-full bg-card border border-border rounded-2xl p-4 flex items-center gap-3 animate-fade-in shadow-sm">
            <div className="h-11 w-11 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
              <RouterIcon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm">Nishati Hub</p>
              <p className="text-xs text-muted-foreground">Signal: Strong • -42 dBm</p>
            </div>
            <button
              disabled={phase === "connecting"}
              onClick={() => setPhase("connecting")}
              className="text-sm font-semibold text-primary disabled:opacity-50"
            >
              {phase === "connecting" ? "..." : "Connect"}
            </button>
          </div>
        )}
      </div>

      {phase === "done" && (
        <button onClick={() => setStep("sensor")} className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-semibold active:scale-[0.98]">
          Continue
        </button>
      )}
    </div>
  );
}
