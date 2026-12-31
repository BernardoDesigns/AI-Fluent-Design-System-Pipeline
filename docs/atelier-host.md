# Atelier host: AI Fluent Design System Pipeline

## Design system

- Kind: in-repo
- Package: none
- Wrappers: src/components/ui/
- Look up parts: storybook

## Approved and legacy

- approved: `src/components/ui/` | why: the 17 component files (shadcn radix-nova style, plus our Toolbar and Star Rating) that Storybook serves through its MCP
- legacy: `src/stories/Button.tsx` | instead: `src/components/ui/button.tsx`
- legacy: `src/stories/Header.tsx` | instead: compose from `src/components/ui/`
- legacy: `src/stories/Page.tsx` | instead: compose from `src/components/ui/`

## Tokens

- Use: semantic
- Source: src/styles/semantic-colors.css
- Never: raw hex or oklch values in components, and Tailwind palette classes such as bg-neutral-500

## Breakpoints

- sm = 375px | host: none
- md = 768px | host: md
- lg = 1280px | host: xl

## Spacing scale

- Unit: px
- Scale: 0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64
- Source: src/styles/spacing.css

## Protected paths

- .claude/commands/ | why: the pipeline's own slash commands, changed by hand only

## Commands

- Lint: npm run lint
- Typecheck: npx tsc --noEmit
- Test: none
- E2E: none
- Build: npm run build

## Glossary

- semantic colors | means: the Figma variable collection that maps to CSS custom properties like --primary, in light and dark modes
- design map | means: design-map.json, the Figma to code mapping keyed on variable ID
- sync | means: the /sync command that pulls Figma variables into code over the native Figma MCP, pushes a branch and opens the PR
- parent | means: the Bernardo Designs System Figma file, the shared foundations; no child exists yet, and a child may only override values

## Contradictions

- radius scale | found: src/app/globals.css derives sm 6, md 8, lg 10, xl 14, 2xl 18 from --radius; src/styles/border-radius.css says sm 4, md 6, lg 8, xl 12, 2xl 16 | ruling: Figma's fixed list wins; globals.css imports border-radius.css and the multiplier is gone (Dec 20)
- token source | found: src/app/globals.css is the only token file loaded (layout.tsx, .storybook/preview.tsx); the generated src/styles/*.css files are imported nowhere | ruling: generated files win; globals.css imports all of src/styles/ and its hand-typed values are gone (Dec 20)
- semantic colors defined twice | found: src/app/globals.css and src/styles/semantic-colors.css; --destructive-foreground exists only in the second | ruling: src/styles/semantic-colors.css owns them; globals.css copies get removed (Dec 20)
- spacing names | found: src/styles/spacing.css has a named scale (3xs to 5xl) imported nowhere; components use Tailwind numeric steps, including 6px (gap-1.5) and 10px (px-2.5) that the named scale lacks | ruling: structure names (H3); Figma's control, input, inline, field, surface, row, menu and chip spacing tokens ship in src/styles/spacing.css, which globals.css now imports (Dec 20)
- menu item padding | found: Figma menu items use 8 by 5.5 px (Large 12 by 7.5); src/components/ui/select.tsx and the menu/item-inset tokens used shadcn's 6 by 4 | ruling: Figma wins; tokens retuned and select.tsx items and labels use 8 by 5.5 (Dec 20)
- default text color | found: --foreground is #737373 in light mode, the same as --muted-foreground, while --card-foreground is #0A0A0A (src/app/globals.css) | ruling: a mapping slip; remap foreground to a near black in Figma, then sync (Dec 20)
- light mode popover | found: --popover is #000000 on a #FFFFFF page in light mode and inverts in dark (src/app/globals.css) | ruling: a slip; map popover to the card surface in Figma, then sync (Dec 20)
- body font | found: src/styles/typography.css sets body to the serif family; globals.css sets html to font-sans | ruling: replaced Dec 26. Anton for headings 1 to 3, Archivo for body, JetBrains Mono for labels and small text; Figma and code both have them (Dec 26)
- demo app fonts | found: the parent uses Source Sans 3, Source Serif 4 and Sometype Mono; Bernardo wants Anton (big display type), Archivo (body) and JetBrains Mono (labels and small text) in the demo app | ruling: Bernardo kept them and made them the parent's fonts too; Figma has them, and src/styles/typography.css got them in PR 67. The app hosts its own font files (src/app/demo-fonts.ts, src/app/demo-theme.css), so /sync has no font link to update in src/app/layout.tsx (Dec 26)

## Review

- major: a component bound to a raw hex value or a Tailwind palette class instead of a semantic token, because it will ignore parent and child overrides
- quiet: src/stories/assets/ | why: Storybook starter images, not part of the system
- Minor cap: 5

## Team constraints

- Vercel deploys main on every push; never run vercel deploy or vercel --prod from the CLI
- Only /sync changes design-map.json and src/styles/, on a design-system-update/token-sync-* branch; the token guard workflow fails any other PR that touches them
- Before building or changing UI, check the Storybook MCP (docs-list, then docs-show) and never guess props
