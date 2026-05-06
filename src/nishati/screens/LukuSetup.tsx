import { useState } from "react";
import { useApp } from "../store";
import { ArrowLeft } from "lucide-react";

export function LukuSetup() {
  const { setStep, setLuku } = useApp();
  const [units, setUnits] = useState("50");
  const [amount, setAmount] = useState("5000");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const save = () => {
    setLuku({ units: Number(units) || 0, amount: Number(amount) || 0, date });
    setStep("main");
  };

  return (
    <div className="flex-1 flex flex-col bg-background animate-fade-in">
      <button onClick={() => setStep("sensor")} className="p-5 self-start"><ArrowLeft className="h-5 w-5" /></button>
      <div className="px-6 flex-1">
        <h1 className="text-2xl font-bold">Set Your Current LUKU Balance</h1>
        <p className="text-muted-foreground text-sm mt-1">Enter the units and amount from your last recharge.</p>

        <div className="mt-8 space-y-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Units Received</label>
            <div className="mt-1.5 flex items-center bg-muted/50 border border-border rounded-xl px-4 py-3.5 focus-within:border-primary">
              <input type="number" value={units} onChange={(e) => setUnits(e.target.value)} className="flex-1 bg-transparent outline-none text-foreground" />
              <span className="text-sm text-muted-foreground">units</span>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Amount Paid</label>
            <div className="mt-1.5 flex items-center bg-muted/50 border border-border rounded-xl px-4 py-3.5 focus-within:border-primary">
              <span className="text-sm text-muted-foreground mr-2">TSH</span>
              <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="flex-1 bg-transparent outline-none text-foreground" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Recharge Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 w-full bg-muted/50 border border-border rounded-xl px-4 py-3.5 text-foreground outline-none focus:border-primary" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-4">You can update this anytime after recharging.</p>
      </div>
      <div className="p-6">
        <button onClick={save} className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-semibold active:scale-[0.98]">
          Save and Continue
        </button>
      </div>
    </div>
  );
}
