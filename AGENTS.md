<!-- atelier:host start (written from docs/atelier-host.md by Atelier's host-check.py --write; change that file, not this block) -->
## Atelier

- Design system: in this repo, in src/components/ui/. Look parts up in storybook.
- Copy these: `src/components/ui/` (the 12 shadcn parts (radix-nova style) the pipeline maps to Figma and Storybook serves through its MCP).
- Never copy these, even though they exist: `src/stories/Button.tsx`, use `src/components/ui/button.tsx` instead; `src/stories/Header.tsx`, use compose from `src/components/ui/` instead; `src/stories/Page.tsx`, use compose from `src/components/ui/` instead.
- Tokens: use the semantic layer, from src/styles/semantic-colors.css. Never use raw hex or oklch values in components, and Tailwind palette classes such as bg-neutral-500 directly.
- Breakpoints: Atelier sm = 375px, Atelier md = 768px, Atelier lg = 1280px (here: xl).
- Spacing: 0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64 px, from src/app/globals.css. A gap off this scale needs a reason in the SPEC.
- Protected, never edited by a build: .claude/commands/ (the pipeline's own slash commands, changed by hand only).
- Commands: lint `npm run lint`, typecheck `npx tsc --noEmit`, build `npm run build`.
- Words: semantic colors means the Figma variable collection that maps to CSS custom properties like --primary, in light and dark modes; design map means design-map.json, the Figma to code mapping keyed on variable ID; sync means the /sync command that pulls Figma variables into code over the native Figma MCP, pushes a branch and opens the PR; parent means the planned shared foundations collection; children extend it and may only override values.
- radius scale: settled Dec 20, Figma's fixed list wins via src/styles/border-radius.css (was: src/app/globals.css derives sm 6, md 8, lg 10, xl 14, 2xl 18 from --radius; src/styles/border-radius.css says sm 4, md 6, lg 8, xl 12, 2xl 16).
- token source: generated files win; globals.css will import src/styles/ and drop its hand-typed values (Dec 20)
- semantic colors defined twice: src/styles/semantic-colors.css owns them; globals.css copies get removed (Dec 20)
- spacing names: pending, ask the owner before a build touches it (found: src/styles/spacing.css has a named scale (3xs to 5xl) imported nowhere; components use Tailwind numeric steps, including 6px (gap-1.5) and 10px (px-2.5) that the named scale lacks).
- default text color: a mapping slip; remap foreground to a near black in Figma, then sync (Dec 20)
- light mode popover: a slip; map popover to the card surface in Figma, then sync (Dec 20)
- body font: pending, ask the owner before a build touches it (found: src/styles/typography.css sets body to the serif family; globals.css sets html to font-sans).
- Review: list at most 5 minor findings, the rest as a count. Major here also means: a component bound to a raw hex value or a Tailwind palette class instead of a semantic token, because it will ignore parent and child overrides. No minor or major findings on: src/stories/assets/ (Storybook starter images, not part of the system).
- Team: Vercel deploys main on every push; never run vercel deploy or vercel --prod from the CLI
- Team: Only /sync changes design-map.json and src/styles/, on a design-system-update/token-sync-* branch; the token guard workflow fails any other PR that touches them
- Team: Before building or changing UI, check the Storybook MCP (docs-list, then docs-show) and never guess props
<!-- atelier:host end -->
