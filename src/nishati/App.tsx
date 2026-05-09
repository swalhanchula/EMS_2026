import { AppProvider, useApp } from "./store";
import { Frame } from "./components/Frame";
import { Splash } from "./screens/Splash";
import { LanguageSelect } from "./screens/LanguageSelect";
import { Onboarding } from "./screens/Onboarding";
import { SignUp, SignIn } from "./screens/Auth";
import { HubConnect } from "./screens/HubConnect";
import { SensorAdd } from "./screens/SensorAdd";
import { LukuSetup } from "./screens/LukuSetup";
import { Main } from "./screens/Main";

function Router() {
  const { step } = useApp();
  return (
    <Frame>
      {step === "splash" && <Splash />}
      {step === "language" && <LanguageSelect />}
      {step === "onboarding" && <Onboarding />}
      {step === "signup" && <SignUp />}
      {step === "signin" && <SignIn />}
      {step === "hub" && <HubConnect />}
      {step === "sensor" && <SensorAdd />}
      {step === "luku" && <LukuSetup />}
      {step === "main" && <Main />}
    </Frame>
  );
}

export function NishatiApp() {
  return (
    <AppProvider>
      <Router />
    </AppProvider>
  );
}
