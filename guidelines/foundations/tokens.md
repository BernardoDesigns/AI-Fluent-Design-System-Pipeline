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
- TODO: Component tokens (for example `button/background`): in the parent, in the component library only, or skipped? The Dec 7 lean was "skip for now, add to the parent only where a child needs the knob". Is that the ruling?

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
- Do not use the `hacks to fit scale` spacing variables in new work. Nine are left in Figma and get migrated page by page.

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
