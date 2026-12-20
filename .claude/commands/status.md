---
description: Quick pre-flight check. Verifies the native Figma MCP connection and live-file guard, and repo state.
allowed-tools: Bash(git:*), Bash(grep:*), Read, Skill, mcp__plugin_figma_figma__use_figma
---

# Pipeline Status Check

Run these checks in order and report results as a simple pass/fail table:

1. **Figma connection**: Load the `figma:figma-use` skill, then run one READ-ONLY `use_figma` call (`plugin:figma:figma`) with `fileKey: "oodzXY4lwyWIu5qK05VTP7"` that returns `figma.fileKey`. Pass = it returns `oodzXY4lwyWIu5qK05VTP7` and matches `meta.figmaFileKey` in design-map.json. Anything else (including the scratch key `73hToYOQf1TRgE3sRDq6f0`) = fail. No writes.
2. **Git branch**: Run `git branch --show-current`. Report current branch name.
3. **Working tree**: Run `git status --short`. Pass = clean (no uncommitted changes). If dirty, list the changed files.
4. **Node modules**: Check that `node_modules/` exists in the repo root. Pass = directory exists.
5. **design-map.json**: Check that `design-map.json` exists in the repo root. Pass = file exists.

If the Figma connection check fails: if the tool is missing or errors, tell me to reconnect the Figma MCP with `/mcp` (server `plugin:figma:figma`); if it returned the wrong file key, tell me which key came back. Then re-run `/project:status`.

If everything passes, say "All clear, ready to sync."

## Impact report (before a parent publish)

Run this part only when I pass `impact` as an argument (`/project:status impact`, optionally followed by Figma variable names such as `surface/inset control/inset-x`). It is the impact report that `guidelines/governance/releases.md` asks for. Read only: no writes to Figma, the repo or design-map.json.

1. **Which tokens**: use the variable names I passed. If I passed none, use the names in the `## Unreleased` section of `guidelines/CHANGELOG.md`. If that is empty too, say so and stop.
2. **Figma uses**: one READ-ONLY `use_figma` call per page of `oodzXY4lwyWIu5qK05VTP7` (pages in parallel, one page switch per call). For each token, count the nodes whose `boundVariables` point at it, grouped by the component or top-level frame they sit in. Return counts and names only, never full node dumps.
3. **Code uses**: look up each token's `codeToken` in design-map.json, then `grep -rn` for it in `src/`. List the files and line counts. A token with no `codeToken` gets "not in code".
4. **Child overrides**: if design-map.json lists a child file, read its overrides of each token. If there is no child yet, write "no child file yet".
5. **Version hint**: using the table in `guidelines/governance/releases.md`, say which bump the change needs (major, minor or patch) and why.

Report it as one table per token (Figma uses, code uses, child overrides), then the version hint. Put any token that is used somewhere and is being removed or renamed at the top, marked breaking.
