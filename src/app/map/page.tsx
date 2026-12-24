import type { Metadata } from "next";
import { Figtree } from "next/font/google";

import { AskTheMap } from "./ask-the-map";

// The diagram's typeface. Loaded here, for this page only.
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "Ask the map · AI Fluent Design System Pipeline",
  description:
    "Start from a question and follow one path through the design-to-production pipeline.",
};

export default function MapPage() {
  return <AskTheMap fontClassName={figtree.className} />;
}
