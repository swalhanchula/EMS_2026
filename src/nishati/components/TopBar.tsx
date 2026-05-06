import { useState } from "react";
import { useApp } from "../store";
import { User, Settings, LogOut, X } from "lucide-react";

export function TopBar({ onOpenSettings, onOpenProfile }: { onOpenSettings: () => void; onOpenProfile: () => void }) {
  const { user, reset, t } = useApp();
  const [open, setOpen] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold text-sm shadow-sm active:scale-95 transition"
      >
        {user.name.charAt(0).toUpperCase()}
      </button>

      {open && (
        <div className="absolute inset-0 z-50 bg-foreground/30 animate-fade-in" onClick={() => setOpen(false)}>
          <div className="absolute top-3 right-3 left-3 bg-card border border-border rounded-2xl shadow-xl overflow-hidden animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.phone}</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <button onClick={() => { setOpen(false); onOpenProfile(); }} className="w-full px-4 py-3 flex items-center gap-3 hover:bg-muted/50 text-left">
              <User className="h-4 w-4" /><span className="text-sm">{t("profile")}</span>
            </button>
            <button onClick={() => { setOpen(false); onOpenSettings(); }} className="w-full px-4 py-3 flex items-center gap-3 hover:bg-muted/50 text-left border-t border-border">
              <Settings className="h-4 w-4" /><span className="text-sm">{t("settings")}</span>
            </button>
            <button onClick={() => setConfirmOut(true)} className="w-full px-4 py-3 flex items-center gap-3 hover:bg-muted/50 text-left border-t border-border text-destructive">
              <LogOut className="h-4 w-4" /><span className="text-sm">{t("logout")}</span>
            </button>
          </div>

          {confirmOut && (
            <div className="absolute inset-0 flex items-center justify-center p-6 bg-foreground/40 animate-fade-in" onClick={() => setConfirmOut(false)}>
              <div className="bg-card rounded-2xl p-6 w-full max-w-sm animate-scale-in" onClick={(e) => e.stopPropagation()}>
                <h3 className="font-semibold text-lg">{t("logoutQ")}</h3>
                <p className="text-sm text-muted-foreground mt-1">{t("logoutDesc")}</p>
                <div className="flex gap-2 mt-5">
                  <button onClick={() => setConfirmOut(false)} className="flex-1 py-3 rounded-xl border border-border font-medium">{t("cancel")}</button>
                  <button onClick={() => { setConfirmOut(false); setOpen(false); reset(); }} className="flex-1 py-3 rounded-xl bg-destructive text-destructive-foreground font-medium">{t("logout")}</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
