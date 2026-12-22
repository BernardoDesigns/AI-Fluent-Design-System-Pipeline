# Pixel diff: Storybook vs Figma

Eyes judge, diffs measure. The parity check compares names, props and defaults. This one compares pixels: each story in `pixel-diff/map.json` against the Figma component it maps to. It flags, it never fails a build.

## Run it

1. Start Storybook (`npm run storybook`, or any port).
2. Get the Figma renders at 1x into `pixel-diff/figma/<node-id>.png` (`:` becomes `-`). Two ways:
   - An agent uses the Figma MCP `get_screenshot` (read only) for each `figma` id in the map.
   - Or set `FIGMA_TOKEN` (a Figma personal access token with file read access) and the script fetches them from the Figma REST API.
3. `npm run pixel-diff -- --storybook http://localhost:6006`. Needs Playwright installed globally (`npx playwright install chromium` once).

Output goes to `pixel-diff/out/`: a Figma, story and diff PNG per pair, and `report.md`. Both folders are ignored by git.

## How it scores

- Both images are flattened onto white. The story is captured with an 8px margin so shadows count, then slid under the Figma render to the best fit.
- Off = changed pixels over the Figma render's area. pixelmatch threshold 0.1.
- Over 2% is a FLAG. Start there and tune once the noise is known (plan H10). Text antialiasing alone costs about 1 to 2%.
- Stories pass Figma's sample text through `args` (for example `children:Label`) so the copy matches.

## Adding a pair

Add `{ "story": "<storybook id>", "figma": "<node id>", "name": "<Component / Variant>" }` to the map. Pick the Figma variant that matches the story's props, in its default state.

## Log

| Date | Pairs | Flags | Notes |
|---|---|---|---|
| 2026-12-21 | 12 | 10 | First run. Toolbar Floating and Attached pass (1.8%, 1.3%). Fixed on the way: Storybook forced a sans body font over the app's serif (`preview-head.html`), and Toolbar separators had 4px of extra margin. Still flagged, for Bernardo: Button and Badge Destructive are solid red with white text in Figma but a soft red tint with red text in code (83%, 68%). Badge Default corners are rounded in Figma, a pill in code. Ghost Button label is muted grey in Figma, foreground in code. Button is 1px wider in code. |
| 2026-12-21 | 12 | 8 | After "Figma wins" (ruling Dec 21): Destructive Button 83% to 1.9%, Badge Destructive 68% to 6.6%. Badge corners now radius 8 with a semibold label, and the Button fill now reaches its edge (dropped `bg-clip-padding`, which left it 1px short on each side). What still flags is text antialiasing only: Buttons at about 2%, Badges at about 7% because a 49x20 badge is mostly text. Ghost Button label (Figma `unofficial/ghost foreground`, neutral 700) waits on that token reaching code through a sync. |
| 2026-12-22 | 12 | 7 | Ghost Button label now uses `ghost-foreground` and passes at 0.2%. The 7 left are the text antialiasing already noted: two Buttons just over 2%, Badges at about 7%. Reused the Dec 21 Figma renders. The map covers light mode and resting states only, so the pressed and hover fix was checked separately in Storybook. |
| 2026-12-22 | 14 | 7 | Added Star Rating (Default and Read only), both 0.1%. The same 7 text antialiasing flags as before. Reused the Dec 21 Figma renders for the other 12. |
