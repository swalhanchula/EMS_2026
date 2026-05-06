import { useState } from "react";
import { useApp } from "../store";
import { Eye, BellRing, Wifi } from "lucide-react";

const slides = [
  { icon: Eye, title: "See Every Watt", desc: "Monitor all your devices in real time and know exactly where your energy goes." },
  { icon: BellRing, title: "Never Run Out", desc: "Get alerted before your LUKU tokens deplete so power never catches you off guard." },
  { icon: Wifi, title: "Works Anywhere", desc: "SMS alerts reach you even without internet — Nishati keeps you informed." },
];

export function Onboarding() {
  const { setStep } = useApp();
  const [i, setI] = useState(0);
  const Icon = slides[i].icon;
  const last = i === slides.length - 1;

  return (
    <div className="flex-1 flex flex-col bg-background animate-fade-in">
      <div className="flex justify-end p-5">
        <button onClick={() => setStep("signup")} className="text-sm text-muted-foreground">Skip</button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        <div className="h-44 w-44 rounded-full bg-primary-soft flex items-center justify-center mb-10 animate-scale-in" key={i}>
          <Icon className="h-20 w-20 text-primary" strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl font-bold text-foreground">{slides[i].title}</h2>
        <p className="mt-3 text-muted-foreground leading-relaxed">{slides[i].desc}</p>
      </div>
      <div className="flex justify-center gap-2 mb-8">
        {slides.map((_, idx) => (
          <span key={idx} className={`h-1.5 rounded-full transition-all ${idx === i ? "w-6 bg-primary" : "w-1.5 bg-border"}`} />
        ))}
      </div>
      <div className="px-8 pb-10">
        <button
          onClick={() => last ? setStep("signup") : setI(i + 1)}
          className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-semibold active:scale-[0.98] transition"
        >
          {last ? "Get Started" : "Next"}
        </button>
      </div>
    </div>
  );
}
