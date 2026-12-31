# AI-Fluent Design System Pipeline

**A Figma-to-code design token pipeline run by Claude Code.** A designer changes a variable in Figma, runs one command, and Claude Code reads the live file, diffs every token against a mapping layer, opens a branch, updates the code, and opens a pull request for review. No hand-copied hex values, no drift between design and production.

[Live demo](https://ai-design-system-poc.vercel.app) · [Ask the map](https://ask-the-map-theta.vercel.app) · [Case study](https://www.bellwetherdesigns.io/projects/design-system-poc) · Built by [Bernardo Garcia](https://www.bellwetherdesigns.io)

---

## Why this exists

Design systems drift. Figma says the primary color is orange, the codebase still says blue, and nobody notices until a launch review. The usual fix is a person copying values between tools, which is slow and error prone.

This project tests a different idea: give an AI agent a precise map between Figma and code, a strict set of rules, and a narrow job. The agent does the translation. The designer stays in Figma and approves the result.

## How it works

![The pipeline: Figma to Claude Code to a pull request, through a protected gate, to the live demo](docs/images/pipeline.png)

Prefer to click through it? [Ask the map](https://ask-the-map-theta.vercel.app) answers five questions by walking you along the path. Every part is described in [`docs/architecture.md`](docs/architecture.md).

A token change travels like this:

1. **Pre-flight.** A file-key guard confirms Claude is connected to the live design system file (and not a scratch copy). If the check fails, the sync stops.
2. **Read.** Claude reads every variable in each mapped collection, including the full alias chain (e.g. `general/primary → brand-neutrals/900 → neutral/900`), not just the resolved value.
3. **Match.** Tokens are joined on Figma's `figmaVariableId`, never on name. Renaming a variable in Figma never creates false adds or deletes.
4. **Diff.** Each token is checked three ways, independently: name change, alias binding change, and value change. A binding can move while the hex stays the same, and the summary reports both.
5. **Guardrails.** New Figma variables become draft map entries marked `new-unreviewed` and never reach CSS until a human approves them. Variables missing from Figma are flagged, never deleted.
6. **Spacing check.** Every run flags components whose inside padding is bigger than the gap around them. It flags, it never blocks.
7. **Open the pull request.** If anything changed, Claude creates a `design-system-update/token-sync-<timestamp>` branch, updates the code and the map, and opens a draft with the paperwork filled in. It marks the draft ready once every required check is green. If nothing changed, it says so and touches nothing.
8. **The gate.** `main` is protected. `checks ok`, `paperwork` and `token guard` must pass, then a person merges and Vercel deploys. The token guard fails any other pull request that touches the generated token files.

## Component lookups (Storybook MCP)

Tokens are half the system. When Claude Code builds or changes UI, it checks the real component library first instead of guessing from memory.

- Storybook generates a **components manifest** from the stories and component code: every component, prop, variant and default.
- The `@storybook/addon-mcp` addon serves that manifest at `localhost:6006/mcp`. It's registered for this project as `dspoc-storybook` in `.mcp.json`.
- `CLAUDE.md` tells the agent to call `docs-list` and `docs-show` before building, never to guess props, and to end every prototype with a list of which system components it used and anything it had to invent.
- Storybook's starter example stories are tagged `!manifest`, so the agent can't mistake them for real components.

Launch order matters: MCP servers connect when a Claude Code session starts, so start Storybook first. If it comes up later, reconnect with `/mcp`. `/demo-prep` checks this.

## Work made outside the system

A component made in Claude, v0, Figma Make or Cursor goes through a "customs desk" first. If the system already has a part for that job, the newcomer is turned away. If not, its raw values are swapped for existing tokens, a person approves the mapping, and it ships through the same pull request and gate. Star Rating is the first coded component to come in this way. The steps are in [`bringing-work-in.md`](guidelines/governance/bringing-work-in.md).

## Checking the result

- **Pixel diff** (`npm run pixel-diff`) compares 14 mapped stories with their Figma components and flags anything over 2% off.
- **Releases** give the Figma library a version, a changelog and an impact report. `1.0.0` was cut on Dec 20, 2026.
- **Standing evals** are two fixed test runs that show whether an agent can work from the system without inventing things.

All three are run by hand and none blocks a merge. Lessons become rules in [`guidelines/`](guidelines/overview.md).

## What's in the map today

| Collection | Tokens | Modes |
|---|---|---|
| Semantic colors | 54 | light, dark |
| Typography | 58 | default |
| Spacing | 62 | default |
| Border radii | 15 | default |
| Chart colors | 11 | light, dark |

That's 200 variables. 170 are in code and 30 wait as drafts for review or are marked to ignore. The map also holds entries for `button` and `card`, and 32 logged syncs in `design-map.json → syncLog` (counted Dec 31, 2026).

## Slash commands

Project-scoped Claude Code commands live in `.claude/commands/`, so anyone who clones the repo gets them.

| Command | What it does |
|---|---|
| `/status` | Pre-flight check: Figma connection, file guard, git state, dependencies. `/status impact` adds the report to read before a library release |
| `/sync` | Full Figma → code sync over the native Figma MCP, ending in a pull request |
| `/map` | Quick summary of everything in `design-map.json` |
| `/demo-prep` | Checklist that verifies every piece is ready for a live demo, including the Storybook MCP connection |
| `/reset` | Emergency reset to a clean `main` with caches cleared |
| `/sync-legacy` | Retired. Kept for reference only |

## Key files

| File | Purpose |
|---|---|
| `docs/architecture.md` | How every part of the pipeline connects, and what isn't proven yet |
| `guidelines/` | The design system's rule book, for people and agents. Start at `overview.md` |
| `design-map.json` | The mapping layer between Figma variables and CSS tokens, Tailwind keys and components |
| `design-map-schema-reference.md` | Full schema documentation for the map |
| `FINDINGS.md` | Issues the pipeline surfaced in the source Figma file (see below) |
| `CLAUDE.md`, `AGENTS.md` | Project instructions agents read at the start of every session |
| `docs/atelier-host.md` | What a build may use here, plus past rulings. Generates the block in `AGENTS.md` |
| `.mcp.json` | Registers the Storybook MCP server for this project |
| `src/styles/` | Generated token CSS (colors, chart colors, typography, spacing, radius). Only `/sync` changes it |
| `src/components/ui/` | The 17 component files: shadcn/ui parts plus our own Toolbar and Star Rating |
| `src/app/map/` | Ask the map, the interactive version of the diagram |
| `scripts/pixel-diff.mjs` | Compares Storybook stories with their Figma components |
| `.github/workflows/` | The checks behind the gate |
| `src/stories/` | Storybook stories for every component |
| `sync.sh` | Restarts the local dev server with a clean build cache. Runs in the current tab, so Ctrl+C stops it. Port 3000 by default, `PORT=3001 ./sync.sh` for another; it only stops a server started from this repo |

## What the pipeline found

Reading every variable and every alias chain turned out to be a useful design audit on its own. `FINDINGS.md` documents eight issues in the source Figma file that a visual review missed, and which ones have been fixed since. Among them:

- Popover surface and foreground colors swapped between light and dark mode (fixed)
- Small shadow tokens pointing at fully transparent black, so they rendered nothing
- A "serif" font token that actually held a sans-serif value (fixed)
- Chart colors and the dark focus error ring hard-coded as hex instead of aliasing the color ramps

## Design decisions worth noting

- **IDs over names.** Names are labels that people change. IDs are stable. Map keys are slugs owned by the map and never follow Figma renames.
- **Read-only by default.** The sync never writes to Figma. Other work writes to scratch files, and to the live file only when asked. Direction today is Figma → code. The map schema is built to support code → Figma later.
- **Humans approve anything new.** New tokens are drafted, not shipped.
- **Migrated mid-project.** The pipeline started on a WebSocket "Desktop Bridge" plugin and moved to the native Figma MCP in September 2026, which made it possible to match on IDs and diff alias bindings. The retired command stays in the repo as a record.
- **Known limitation.** Alias chains are walked through each target collection's default mode. That's correct for every chain in this file today, but a future multi-mode semantic layer would need per-mode walking. The sync flags that case instead of trusting the result.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui · Radix · Storybook 10 + MCP addon · Claude Code · Figma MCP · Vercel

## Run it locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run storybook    # http://localhost:6006 (also serves the MCP at /mcp)
# Switch Storybook between light and dark with the theme button in its toolbar.
```

Start each in its own terminal tab, then launch Claude Code from the repo root so it picks up `.mcp.json`. `./sync.sh` is an alternative to `npm run dev` that clears the Next.js cache first.

The sync itself needs Claude Code with the Figma MCP connected and access to the source Figma file, so it's a demo of the approach more than a drop-in tool.

## License

MIT
