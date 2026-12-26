# Tokens

Values live in `src/styles/*.css`, generated from Figma by `/sync`. This file says how tokens are layered, named and added. It does not list values; read the CSS files for those.

## Layers

| Layer | What it is | Example | Bind components to it? |
|---|---|---|---|
| Primitive | Raw scales: color ramps, the absolute spacing and radius scales | `amber/700`, `spacing (absolute)/4` | No. Never. |
| Semantic (meaning) | What a color is for | `--primary`, `--card`, `--muted-foreground` | Yes |
| Structure | What a space or corner is for | `--spacing-control-inset-x`, `--radius-surface` | Yes |

Bind every component to a semantic or structure token. A component bound to a primitive ignores child overrides: the cascade looks fine in the variables panel and fails on canvas.

## Where tokens live: parent and children

- Every semantic and structure token lives in the parent collection. Figma's extended (child) collections can only override values. They cannot add variables or modes, rename, or change descriptions or scopes.
- A token you skip now has to be added to the parent later, and a rename ripples into every child. Name carefully before the parent locks.
- For color variables, color and opacity count as one override. Do not override only the opacity in a child; later parent color changes will stop reaching it.
- No component tokens (for example `button/background`) for now. Add one to the parent only when a child asks for that knob, as a minor release. Adding a variable never breaks a child; renaming or removing one does, so do not guess knobs ahead of need (ruling Dec 20).

## Naming structure tokens

Name a space or corner by the structure it belongs to, not by a size bucket. Ask "what is being spaced?" before "how big?".

- Figma: `<structure>/<part>` with an optional size step, for example `control/inset-x-sm`.
- Code: `--spacing-<structure>-<part>[-<size>]` and `--radius-<structure>[-<size>]`, for example `--spacing-control-inset-x-sm`, `--radius-control-xs`.
- Size steps: `xs`, `sm`, no suffix for default, `lg`, `xl`. They match the five button sizes (Mini, Small, Default, Large, XL).
- Parts: `inset-x` (inline padding), `inset-y` (block padding), `gap` (between siblings), `label-gap`, `help-gap`, `icon-gap`, `section-gap`.

Structures in use today (Dec 20):

| Structure | Covers |
|---|---|
| control | buttons and other pressable controls |
| input | text inputs and select triggers |
| inline | an icon next to its text |
| field | label, control and help text |
| surface | cards and dialogs (radius too) |
| row | list rows and items |
| menu | menu and select items (radius `menu-item`) |
| chip | badges and chips |
| pill | fully round corners (radius only) |

- TODO: Components still use Tailwind numeric classes (`px-4`, `h-9`) that match these tokens by value. Should components switch to the tokens (for example `px-(--spacing-control-inset-x)`), and when?
- TODO: May a component bind to a plain spacing step such as `--spacing-xs` when no structure token fits, for example the padding of a toolbar?
- TODO: Icon sizes (16, 24, 32) and the 50% disabled opacity have no tokens. Components use plain values by convention. Should either become a token?
- TODO: Shadows exist as Figma styles but not in `src/styles/` or `design-map.json`. Where should they live, and which level does a floating bar use?
- Ghost controls (Ghost Button, Ghost Toggle, Toolbar items) use `ghost-hover` for hover and pressed fills, and Ghost Button labels use `ghost-foreground`. Do not use `muted` for these: in dark mode it equals `--card` and `--popover`, so the fill does not show.
- Outlined Toggles use `outline-active` for hover and pressed fills, for the same reason.
- The `hacks to fit scale` group is gone (all 9 removed Dec 20). If a value has no token, raise it with Bernardo; do not bind to the absolute scale.

## Inside vs outside

- Do not make the padding inside a component bigger than the gap around it. Space inside a box should read as tighter than the space between boxes, or the parts stop looking grouped.
- This applies to any child that draws a box (a fill or a stroke) in an auto layout container. Compare the child's padding on the container's direction with the container's gap.
- `/sync` checks this on every run and flags breaks without blocking. Flagged breaks are questions for Bernardo, not orders to change anything. Do not change a component's spacing to clear a flag without his yes.
- Joined children and hairline grids (gap 2 or less, like segmented controls, avatar stacks and calendar day cells) and wrapped or space-between containers are not checked. Those gaps are cell borders, not spacing, so the rule doesn't apply.
- Controls are not checked: buttons, inputs, selects, textareas and comboboxes keep their own padding, so a row of buttons (16 padding, 8 gap) or an input under its label (7.5 to 12 padding, 4 gap) is fine (ruling Dec 21). The rule is for surfaces and groups, like cards, panels and menu items.

## Fonts

- Three families, one job each (ruling Dec 26, replaces the Dec 20 serif body):
  - Anton is for big display type: the heading 1 to 3 text styles, through `font-family-headings`. It has one weight, Regular, so never ask for a bold Anton.
  - Archivo is for body text, buttons, inputs and component titles, through `font-family-body`, which points to `font-family-sans`. Heading 4 is Archivo SemiBold, because it titles components such as dialogs, where Anton is too loud.
  - JetBrains Mono is for labels and small text, through `font-family-monospace`: the `label`, `caption`, `paragraph mini/regular` and `paragraph mini/bold` text styles. `paragraph mini/medium` stays Archivo, because it is the text inside mini controls.
- Code sets the body font on `html`. Use `font-heading` or `font-mono` only where Figma uses a heading, label, caption or mini style.
- `font-family-serif` still holds Source Serif 4, but nothing uses it. Do not use it for new work.
- Never set a font family by hand in a component. Point at the font variables.
- No licensed fonts. Every family in the parent must be free to embed on the web and loadable by agents, as Anton, Archivo and JetBrains Mono are. If a licensed font shows up, swap it for Archivo (Dec 21 ruling, which named Source Sans 3, the sans at the time). SF Pro Rounded was dropped for this reason: agents could not load it in Figma and the web could not embed it.

## Chart colors

- Chart colors live in the parent collection `chart colors` (modes `shadcn` and `shadcn-dark`). Code takes `categorical/chart 1` to `chart 5` as `--chart-1` to `--chart-5` from the generated file. Never retype them in `globals.css` (ruling Dec 20: Figma's set wins).
- The `sentiment/*` and `shades/*` chart variables are mapped but not in code yet.

## Adding a token: the gate

Before you add any semantic or structure token, answer all three questions in the PR or Figma comment that adds it:

1. Is this a distinct intent that shows up in more than one place?
2. Can an existing token, or a child override of one, do the job?
3. Does it belong in the parent (shared by every child), or is it really a component token?

If the answer to 2 is yes, do not add the token. If you cannot answer 3, ask Bernardo before you add it.

### Request template

```
Token: <figma name> / <css name>
Structure or meaning: <what it is for>
Used in: <at least two places>
Why existing tokens don't work: <one line>
Parent or component: <answer and why>
```

Agents: do not add tokens. Write the request and stop.
