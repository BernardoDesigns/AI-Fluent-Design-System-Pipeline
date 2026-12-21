# Agent permissions

What an agent may do, layer by layer, and who approves it. Think building permits: anyone can inspect, only some can draw plans, only the owner signs off.

## Levels

| Level | What the agent does |
|---|---|
| 1. Recommend | Read, audit, flag and suggest. Changes nothing. |
| 2. Propose | Makes the change on a branch, a scratch file or a child, for review. |
| 3. Publish | Merges, publishes the library, or ships to `main`. Humans only. |

## By layer

| Layer | Agent level | Who approves |
|---|---|---|
| Parent collection in Figma | 1. Recommend (see "Before the child exists") | Bernardo |
| Product child in Figma | 2. Propose | Bernardo reviews |
| Scratch and test Figma files | 2. Propose, freely | nobody until promotion |
| Repo branches and PRs | 2. Propose | Bernardo merges |
| `main`, Figma library publish, Vercel production | 3. Publish | Bernardo only |

## Before the child exists

There is one Figma file today, Bernardo Designs System (`oodzXY4lwyWIu5qK05VTP7`), so it is the parent. Until the product child is forked from it:

- Write to it only when Bernardo asks for that change in the same session.
- Save a Figma version before and after every write.
- Once the child exists, the parent goes back to Level 1 for agents. In that PR, delete this section and add the Claude Code hook from the Dec 8 plan that blocks `use_figma` writes to the parent file key.

## Orders for agents

- Do not merge a PR. Open it as a draft, mark it ready when checks pass, and stop.
- Do not publish the Figma library.
- Save a Figma version before and after any write, so every change can be rolled back.
- Do not edit `.claude/commands/`, `design-map.json` or `src/styles/` outside the paths in [overview.md](../overview.md).
- Do not enter passkeys or approve security prompts. Bernardo does those himself.
- Do not add, remove or rename a component's slots, props or variants without Bernardo's yes. One such change per PR, with the reason in the description. Why: an agent once quietly removed two slots and every screen inherited a decision nobody made (learnings #132).
- Fix it in the system, never in the app. Do not patch a component or token where it is used. Every line in `overrides.css` (once H4 creates it) names the upstream fix it is waiting on.
