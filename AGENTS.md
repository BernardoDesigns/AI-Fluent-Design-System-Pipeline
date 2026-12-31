<!-- atelier:host start (written from docs/atelier-host.md by Atelier's host-check.py --write; change that file, not this block) -->
## Atelier

- Design system: in this repo, in src/components/ui/. Look parts up in storybook.
- Copy these: `src/components/ui/` (the 17 component files (shadcn radix-nova style, plus our Toolbar and Star Rating) that Storybook serves through its MCP).
- Never copy these, even though they exist: `src/stories/Button.tsx`, use `src/components/ui/button.tsx` instead; `src/stories/Header.tsx`, use compose from `src/components/ui/` instead; `src/stories/Page.tsx`, use compose from `src/components/ui/` instead.
- Tokens: use the semantic layer, from src/styles/semantic-colors.css. Never use raw hex or oklch values in components, and Tailwind palette classes such as bg-neutral-500 directly.
- Breakpoints: Atelier sm = 375px, Atelier md = 768px, Atelier lg = 1280px (here: xl).
- Spacing: 0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64 px, from src/styles/spacing.css. A gap off this scale needs a reason in the SPEC.
- Protected, never edited by a build: .claude/commands/ (the pipeline's own slash commands, changed by hand only).
- Commands: lint `npm run lint`, typecheck `npx tsc --noEmit`, build `npm run build`.
- Words: semantic colors means the Figma variable collection that maps to CSS custom properties like --primary, in light and dark modes; design map means design-map.json, the Figma to code mapping keyed on variable ID; sync means the /sync command that pulls Figma variables into code over the native Figma MCP, pushes a branch and opens the PR; parent means the Bernardo Designs System Figma file, the shared foundations; no child exists yet, and a child may only override values.
- radius scale: Figma's fixed list wins; globals.css imports border-radius.css and the multiplier is gone (Dec 20)
- token source: generated files win; globals.css imports all of src/styles/ and its hand-typed values are gone (Dec 20)
- semantic colors defined twice: src/styles/semantic-colors.css owns them; globals.css copies get removed (Dec 20)
- spacing names: structure names (H3); Figma's control, input, inline, field, surface, row, menu and chip spacing tokens ship in src/styles/spacing.css, which globals.css now imports (Dec 20)
- menu item padding: Figma wins; tokens retuned and select.tsx items and labels use 8 by 5.5 (Dec 20)
- default text color: a mapping slip; remap foreground to a near black in Figma, then sync (Dec 20)
- light mode popover: a slip; map popover to the card surface in Figma, then sync (Dec 20)
- body font: replaced Dec 26. Anton for headings 1 to 3, Archivo for body, JetBrains Mono for labels and small text; Figma and code both have them (Dec 26)
- demo app fonts: Bernardo kept them and made them the parent's fonts too; Figma has them, and src/styles/typography.css got them in PR 67. The app hosts its own font files (src/app/demo-fonts.ts, src/app/demo-theme.css), so /sync has no font link to update in src/app/layout.tsx (Dec 26)
- Review: list at most 5 minor findings, the rest as a count. Major here also means: a component bound to a raw hex value or a Tailwind palette class instead of a semantic token, because it will ignore parent and child overrides. No minor or major findings on: src/stories/assets/ (Storybook starter images, not part of the system).
- Team: Vercel deploys main on every push; never run vercel deploy or vercel --prod from the CLI
- Team: Only /sync changes design-map.json and src/styles/, on a design-system-update/token-sync-* branch; the token guard workflow fails any other PR that touches them
- Team: Before building or changing UI, check the Storybook MCP (docs-list, then docs-show) and never guess props
<!-- atelier:host end -->
