# Architecture

How the pipeline fits together today. The picture is the live board in Figma; the interactive version is [Ask the map](https://ask-the-map-theta.vercel.app), served from `src/app/map/`.

![The pipeline: Figma Desktop, Figma MCP Server, Claude Code, Pull Request, The Gate and Demo Page in a row, with the design map, Storybook, guidelines, customs desk, pixel diff and evals feeding it](images/pipeline.png)

This page says what each part is and how the parts connect. It does not repeat rules or values; each part links to the file that owns them.

## The main line: Figma to production

Think of it as one conveyor belt with a locked door near the end.

| Stop | What happens there | Where it lives |
|---|---|---|
| Figma Desktop | A designer changes a variable. Figma is the source of truth | Figma file `oodzXY4lwyWIu5qK05VTP7` |
| Figma MCP Server | Claude Code reads the live file through the Figma plugin or the claude.ai connector. `/sync` never writes to it | [`sync.md`](../.claude/commands/sync.md) |
| Claude Code | Runs `/sync`: matches by variable ID, compares names, bindings and values, flags spacing breaks. New variables wait as drafts | [`sync.md`](../.claude/commands/sync.md) |
| Pull Request | `/sync` opens it as a draft with the paperwork filled in, and marks it ready once every required check is green | `design-system-update/token-sync-*` branches |
| The Gate | `main` is protected. `checks ok`, `paperwork` and `token guard` must pass, then Bernardo merges | [`.github/workflows/`](../.github/workflows) |
| Demo Page | Vercel builds a preview for every pull request and deploys `main` | [ai-design-system-poc.vercel.app](https://ai-design-system-poc.vercel.app) |

## What Claude Code works from

| Part | Job | Changed by |
|---|---|---|
| [`design-map.json`](../design-map.json) | Translates Figma variable IDs to CSS properties and Tailwind keys | `/sync` only |
| [`src/styles/`](../src/styles) | The generated token CSS. `src/app/globals.css` imports all five files and types no token values of its own | `/sync` only |
| Storybook | Every component, variant and state, served to Claude Code as a manifest over MCP | Stories in `src/stories/` |
| [`guidelines/`](../guidelines/overview.md) | The rule book. Rules are written as orders, with one owner per fact | Pull requests |
| [`docs/atelier-host.md`](atelier-host.md) | What a build may copy and use here, and past rulings. It generates the block in `AGENTS.md` | Pull requests |

The token guard check is what makes "`/sync` only" true: it fails any other pull request that touches the map or the token CSS.

## The side door: work made outside the system

Something made in Claude, v0, Figma Make or Cursor goes through the customs desk. First question: do we already have it? If so, use ours. If not, there are two lanes.

- **Lane 1, clean up.** Raw values are swapped for existing tokens, by role, once Bernardo approves the mapping. It is built in a scratch file, then in code with a Storybook story for every state, and rides the main line as a pull request. Run three times; Star Rating is the first coded component to ship this way.
- **Lane 2, brand new component.** For parts that need a token the system does not have. Written down, not run yet.

Steps and permissions: [bringing-work-in.md](../guidelines/governance/bringing-work-in.md).

## The learning loop

Storybook screenshots feed the pixel diff, results get logged with each release, and lessons become rules that Claude Code reads next time. All of it is run by hand, and none of it blocks a merge.

- [Pixel diff](../guidelines/evals/pixel-diff.md): compares mapped stories with their Figma components and flags anything over 2% off.
- [Releases](../guidelines/governance/releases.md): versions, [changelog](../guidelines/CHANGELOG.md) and an impact report for every publish of the parent library.
- [Standing evals](../guidelines/evals/prompts.md): two fixed test runs, scored against logged baselines.
- [FAILURES.md](../FAILURES.md): what an agent got wrong. Two strikes on the same mistake becomes a rule.

## One repo, two sites

Both Vercel projects build this repo from `main`.

| Site | Shows | Difference |
|---|---|---|
| [ai-design-system-poc.vercel.app](https://ai-design-system-poc.vercel.app) | The component showcase, at `/` | None |
| [ask-the-map-theta.vercel.app](https://ask-the-map-theta.vercel.app) | Ask the map, at `/map/embed` | Sets `PIPELINE_MAP_HOME=1`, which `next.config.ts` uses to redirect `/` |

The map has its own look on purpose (ruling Dec 24): it copies the diagram, with its own stylesheet, and does not use the system's tokens or components.

## Not proven yet

- Lane 1 with a component Claude did not make.
- Lane 2: the design crit and the token gate.
- Evals after every release. The baselines exist; the routine does not.
- Renaming Figma layers to match the code.
- Parent > Child: on hold. There is one Figma file today, and it is the parent.

## Keeping this current

Change the Figma board first, then `src/app/map/pipeline-data.ts`, then this page and `docs/images/pipeline.png` (the live board exported at 2x).
