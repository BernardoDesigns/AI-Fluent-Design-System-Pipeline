import fs from "node:fs";
import path from "node:path";

import designMap from "../../design-map.json";
import { demoFontNames } from "./demo-fonts";
import { Showcase, type PipelineFacts } from "./showcase";

// Facts on the demo card come from the repo at build time, never from
// hand-typed copy, so they can't go stale after a sync.
function getPipelineFacts(): PipelineFacts {
  const uiDir = path.join(process.cwd(), "src/components/ui");
  const components = fs.readdirSync(uiDir).filter((f) => f.endsWith(".tsx")).length;
  const collections = Object.keys(designMap.collections).length;
  return { components, collections, fonts: demoFontNames };
}

export default function Home() {
  return <Showcase facts={getPipelineFacts()} />;
}
