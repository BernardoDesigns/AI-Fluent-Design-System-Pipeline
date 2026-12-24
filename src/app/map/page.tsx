import type { Metadata } from "next";

import { AskTheMap } from "./ask-the-map";


export const metadata: Metadata = {
  title: "Ask the map · AI Fluent Design System Pipeline",
  description:
    "Start from a question and follow one path through the design-to-production pipeline.",
};

export default function MapPage() {
  return <AskTheMap />;
}
