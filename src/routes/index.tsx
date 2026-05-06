import { createFileRoute } from "@tanstack/react-router";
import { NishatiApp } from "@/nishati/App";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nishati IoT — Smart Energy. Simpler Life." },
      { name: "description", content: "Smart electricity monitoring for Tanzanian households. Track energy, manage LUKU tokens, and save power." },
      { property: "og:title", content: "Nishati IoT" },
      { property: "og:description", content: "Smart electricity monitoring for Tanzanian households." },
    ],
  }),
  component: Index,
});

function Index() {
  return <NishatiApp />;
}
