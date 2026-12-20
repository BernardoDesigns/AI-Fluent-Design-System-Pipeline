# Pipeline Slash Commands

Custom Claude Code commands for the design-to-production pipeline.
Type `/commandname` in Claude Code to run any of these. Claude Code no longer uses the old `/project:` prefix. `/status` shares its name with Claude Code's own status screen; if that opens instead, ask Claude Code to "run the status skill" (add "with args impact" for the impact report).

| Command | What it does |
|---------|-------------|
| `/status` | Pre-flight check. Verifies Figma connection, git state, dependencies. Run this first. `/status impact` adds the impact report before a parent publish. |
| `/sync` | Full sync over the native Figma MCP. Creates branch, syncs all tokens from Figma by variable ID, commits, pushes and opens the PR (marked ready once CI is green). |
| `/sync-legacy` | RETIRED. Old Desktop Bridge sync, kept for reference. Don't run. |
| `/reset` | Emergency reset. Returns to clean main, clears all caches. |
| `/map` | Quick summary of everything in design-map.json. |
| `/demo-prep` | Pre-demo checklist. Verifies every piece is ready for a live run. |

## Typical workflow

```
/status       # check everything is connected
/sync         # sync changes, creates branch: design-system-update/token-sync-2026-03-17-1430
```

## Notes

- The `sync` command uses "Switch to" as the opening verb intentionally. "Create" and "Build" trigger Claude Code built-in skills and cause problems.
- Figma access is the native Figma MCP (`plugin:figma:figma`, `use_figma` tool). Commands that touch Figma run a read-only file-key guard first (live file `oodzXY4lwyWIu5qK05VTP7`) and stop on any other key. If the tool is missing, reconnect with `/mcp`.
- Component lookups go through the Storybook MCP (`dspoc-storybook`, `localhost:6006/mcp`, set up in `.mcp.json`). Start `npm run storybook` before launching Claude Code; if it was started later, reconnect with `/mcp`. `/demo-prep` checks this.
- The Figma Console MCP / Desktop Bridge is retired. See the teardown section in `reset.md`.
- These are project-scoped commands (committed to the repo). Team members get them automatically on clone.
