import { useState } from "react";
import { BottomNav, type Tab } from "../components/BottomNav";
import { HomeScreen } from "./Home";
import { Overview } from "./Overview";
import { Notifications } from "./Notifications";
import { Tips } from "./Tips";
import { Settings, Profile } from "./Settings";
import { DeviceDetail } from "./DeviceDetail";

export function Main() {
  const [tab, setTab] = useState<Tab>("home");
  const [overlay, setOverlay] = useState<"none" | "settings" | "profile">("none");
  const [deviceId, setDeviceId] = useState<string | null>(null);

  const open = { onOpenSettings: () => setOverlay("settings"), onOpenProfile: () => setOverlay("profile") };

  return (
    <div className="flex-1 flex flex-col relative animate-fade-in min-h-0">
      <div key={tab} className="flex-1 flex flex-col animate-fade-in overflow-hidden min-h-0">
        {tab === "home" && <HomeScreen {...open} />}
        {tab === "overview" && <Overview {...open} onDeviceSelect={setDeviceId} />}
        {tab === "notifications" && <Notifications {...open} />}
        {tab === "tips" && <Tips {...open} />}
      </div>
      <BottomNav tab={tab} setTab={(t) => { setTab(t); setDeviceId(null); }} />
      {overlay === "settings" && <Settings onBack={() => setOverlay("none")} />}
      {overlay === "profile" && <Profile onBack={() => setOverlay("none")} />}
      {deviceId && <DeviceDetail sensorId={deviceId} onBack={() => setDeviceId(null)} />}
    </div>
  );
}
