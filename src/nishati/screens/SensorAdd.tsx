import { useEffect, useState } from "react";
import { useApp } from "../store";
import { Check, X, Zap } from "lucide-react";

const types = ["Fridge", "TV", "Lights", "Kettle", "Air Conditioner", "Other"];

export function SensorAdd() {
  const { setStep, addSensor, sensors } = useApp();
  const [phase, setPhase] = useState<"scan" | "select" | "added">("scan");
  const [type, setType] = useState<string>("Fridge");
  const [custom, setCustom] = useState("");
  const [lastAdded, setLastAdded] = useState("");

  useEffect(() => {
    if (phase === "scan") {
      const t = setTimeout(() => setPhase("select"), 2200);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const confirm = () => {
    const name = type === "Other" ? (custom || "Sensor") : type;
    addSensor({
      id: `s${Date.now()}`,
      name,
      type: name,
      watts: 30 + Math.floor(Math.random() * 100),
      status: "normal",
    });
    setLastAdded(name);
    setPhase("added");
  };

  return (
    <div className="flex-1 flex flex-col bg-background animate-fade-in">
      <div className="p-6 pb-2">
        <h1 className="text-2xl font-bold">{phase === "added" ? "Sensor Added" : "Add Your First Sensor"}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {phase === "scan" ? "Scan the QR code printed on your sensor device." : phase === "select" ? "Tell us what this sensor is attached to." : `${lastAdded} is now connected.`}
        </p>
      </div>

      {phase === "scan" && (
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="relative h-64 w-64 rounded-2xl bg-foreground/90">
            <div className="absolute inset-0 rounded-2xl border-2 border-transparent">
              {[
                "top-0 left-0 border-t-4 border-l-4 rounded-tl-2xl",
                "top-0 right-0 border-t-4 border-r-4 rounded-tr-2xl",
                "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-2xl",
                "bottom-0 right-0 border-b-4 border-r-4 rounded-br-2xl",
              ].map((c, i) => (
                <span key={i} className={`absolute h-10 w-10 border-primary ${c}`} />
              ))}
            </div>
            <div className="absolute left-4 right-4 h-0.5 bg-primary/80 shadow-[0_0_12px_rgba(27,58,107,0.8)] animate-[scan_2s_ease-in-out_infinite]"
              style={{ top: "20%", animation: "scan 2s ease-in-out infinite" }} />
            <style>{`@keyframes scan { 0%,100% { top: 15%; } 50% { top: 80%; } }`}</style>
          </div>
        </div>
      )}

      {phase === "added" && (
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <div className="h-24 w-24 rounded-full bg-success/15 flex items-center justify-center">
            <Check className="h-12 w-12 text-success" strokeWidth={2.5} />
          </div>
          <p className="mt-6 font-semibold">Sensor Added — {lastAdded}</p>
          <p className="text-sm text-muted-foreground mt-1">{sensors.length + 1} sensors connected</p>
        </div>
      )}

      {phase === "added" && (
        <div className="px-6 pb-8 space-y-3">
          <button onClick={() => { setPhase("scan"); setType("Fridge"); setCustom(""); }} className="w-full border border-border py-4 rounded-2xl font-semibold">
            Add Another Sensor
          </button>
          <button onClick={() => setStep("luku")} className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-semibold">
            Go to Setup
          </button>
        </div>
      )}

      {phase === "select" && (
        <div className="absolute inset-0 bg-foreground/40 flex items-end animate-fade-in" onClick={() => setPhase("scan")}>
          <div className="w-full bg-background rounded-t-3xl p-6 animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-semibold text-lg">What is this sensor attached to?</h3>
              <button onClick={() => setPhase("scan")}><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {types.map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`py-3 rounded-xl text-sm font-medium border transition ${type === t ? "bg-primary text-primary-foreground border-primary" : "border-border text-foreground"}`}
                >
                  {t}
                </button>
              ))}
            </div>
            {type === "Other" && (
              <input
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                placeholder="Custom name"
                className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm mb-4 outline-none focus:border-primary"
              />
            )}
            <button onClick={confirm} className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-semibold flex items-center justify-center gap-2">
              <Zap className="h-4 w-4" /> Confirm
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
