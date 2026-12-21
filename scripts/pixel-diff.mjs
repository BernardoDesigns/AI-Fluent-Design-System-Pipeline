// Pixel diff: Storybook stories vs their Figma components (H10).
// Eyes judge, diffs measure: this flags, it never fails a build.
//
// Usage: node scripts/pixel-diff.mjs [--storybook http://localhost:6006]
//
// Figma side: PNGs at 1x in pixel-diff/figma/<node-id with : as ->.png.
// An agent fills them with the Figma MCP get_screenshot (read only), or, when
// FIGMA_TOKEN is set, this script fetches them from the Figma REST API.
// Storybook side: Playwright screenshots of each story's root element at 1x.
// Both are flattened onto white, padded to the same size, then compared.
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import { createRequire } from "node:module";

// Playwright is not a project dependency: use a global install (NODE_PATH).
const { chromium } = createRequire(import.meta.url)("playwright");

const root = path.resolve(import.meta.dirname, "..");
const dir = path.join(root, "pixel-diff");
const map = JSON.parse(fs.readFileSync(path.join(dir, "map.json"), "utf8"));
const argIdx = process.argv.indexOf("--storybook");
const storybook = argIdx > -1 ? process.argv[argIdx + 1] : "http://localhost:6006";
const out = path.join(dir, "out");
const figmaDir = path.join(dir, "figma");
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(figmaDir, { recursive: true });

const fileFor = (id) => path.join(figmaDir, `${id.replace(":", "-")}.png`);

async function fetchFigma(ids) {
  const token = process.env.FIGMA_TOKEN;
  if (!token || ids.length === 0) return;
  const url = `https://api.figma.com/v1/images/${map.figmaFile}?ids=${encodeURIComponent(ids.join(","))}&format=png&scale=1`;
  const res = await fetch(url, { headers: { "X-Figma-Token": token } });
  if (!res.ok) throw new Error(`Figma images API ${res.status}`);
  const { images } = await res.json();
  for (const id of ids) {
    if (!images[id]) continue;
    const png = await fetch(images[id]);
    fs.writeFileSync(fileFor(id), Buffer.from(await png.arrayBuffer()));
  }
}

function onWhite(png, w, h, ox = 0, oy = 0) {
  const img = new PNG({ width: w, height: h });
  img.data.fill(255);
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      const s = (y * png.width + x) * 4;
      const d = ((y + oy) * w + (x + ox)) * 4;
      const a = png.data[s + 3] / 255;
      for (let c = 0; c < 3; c++) img.data[d + c] = Math.round(png.data[s + c] * a + 255 * (1 - a));
      img.data[d + 3] = 255;
    }
  }
  return img;
}

const missing = map.pairs.map((p) => p.figma).filter((id) => !fs.existsSync(fileFor(id)));
await fetchFigma(missing);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 });
const rows = [];
for (const pair of map.pairs) {
  const slug = pair.story;
  if (!fs.existsSync(fileFor(pair.figma))) {
    rows.push({ ...pair, result: "no Figma image" });
    continue;
  }
  const args = pair.args ? `&args=${encodeURIComponent(pair.args)}` : "";
  await page.goto(`${storybook}/iframe.html?id=${slug}&viewMode=story${args}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const el = page.locator("#storybook-root > *").first();
  // Pad the capture so shadows outside the element's box are included, like
  // Figma's render. The alignment step below absorbs the extra margin.
  const box = await el.boundingBox();
  const pad = 8;
  const clip = { x: box.x - pad, y: box.y - pad, width: box.width + pad * 2, height: box.height + pad * 2 };
  const shot = PNG.sync.read(await page.screenshot({ clip, omitBackground: true }));
  const fig = PNG.sync.read(fs.readFileSync(fileFor(pair.figma)));
  const w = Math.max(shot.width, fig.width);
  const h = Math.max(shot.height, fig.height);
  // Figma renders include effects such as shadows, so the two sizes can
  // differ by a few pixels. Slide the smaller image within the gap and keep
  // the offset with the fewest changed pixels.
  // Compare on Figma's frame: slide the padded story capture under it.
  let best = null;
  for (let oy = 0; oy <= h - fig.height; oy++) {
    for (let ox = 0; ox <= w - fig.width; ox++) {
      const a = onWhite(fig, w, h, ox, oy);
      const b = onWhite(shot, w, h);
      const diff = new PNG({ width: w, height: h });
      const n = pixelmatch(a.data, b.data, diff.data, w, h, { threshold: 0.1 });
      if (!best || n < best.px) best = { px: n, a, b, diff };
    }
  }
  const { px, a, b, diff } = best;
  // Score against Figma's own area so the capture margin doesn't dilute it.
  const ratio = px / (fig.width * fig.height);
  fs.writeFileSync(path.join(out, `${slug}.figma.png`), PNG.sync.write(a));
  fs.writeFileSync(path.join(out, `${slug}.story.png`), PNG.sync.write(b));
  fs.writeFileSync(path.join(out, `${slug}.diff.png`), PNG.sync.write(diff));
  rows.push({
    ...pair,
    figmaSize: `${fig.width}x${fig.height}`,
    storySize: `${shot.width}x${shot.height}`,
    off: `${(ratio * 100).toFixed(1)}%`,
    result: ratio > map.threshold ? "FLAG" : "ok",
  });
}
await browser.close();

const lines = [
  `| Component | Figma | Story | Off | Result |`,
  `|---|---|---|---|---|`,
  ...rows.map((r) => `| ${r.name} | ${r.figmaSize ?? "-"} | ${r.storySize ?? "-"} | ${r.off ?? "-"} | ${r.result} |`),
];
fs.writeFileSync(path.join(out, "report.md"), lines.join("\n") + "\n");
console.log(lines.join("\n"));
