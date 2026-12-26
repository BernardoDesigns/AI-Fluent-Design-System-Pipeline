import type { Metadata } from "next";

import { AskTheMap } from "../ask-the-map";


export const metadata: Metadata = {
  title: "Ask the map (widget)",
  // The widget is a part of another page, not a page to find on its own.
  robots: { index: false },
};

/** Ask the map as a widget: no ground, no heading, made to be framed by another site. */
export default function MapEmbedPage() {
  return <AskTheMap embed />;
}
