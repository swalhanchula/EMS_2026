import type { ReactNode } from "react";

export function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="h-screen w-full flex items-center justify-center bg-frame sm:p-6">
      <div className="relative w-full h-full sm:w-[390px] sm:h-[844px] sm:max-h-full sm:rounded-[2.5rem] sm:border-8 sm:border-foreground/10 sm:shadow-2xl bg-background overflow-hidden flex flex-col">
        {children}
      </div>
    </div>
  );
}
