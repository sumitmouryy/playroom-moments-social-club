import { createFileRoute } from "@tanstack/react-router";
import { StitchExperience } from "@/components/broup/StitchExperience";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BroUp — Voice Rooms, Games & Friends" },
      {
        name: "description",
        content: "Join a voice room, play a quick game, or catch up with your people on BroUp.",
      },
      { property: "og:title", content: "BroUp — Voice Rooms, Games & Friends" },
      {
        property: "og:description",
        content: "Join a voice room, play a quick game, or catch up with your people on BroUp.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StitchExperience,
});
