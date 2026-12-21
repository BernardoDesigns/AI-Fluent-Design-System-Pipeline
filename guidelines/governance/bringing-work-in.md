# Bringing outside work in

How anything made outside the system becomes part of it: a Figma sketch or prototype, a prototype built in Claude Code, or something from v0, Figma Make or Cursor. Most of it carries raw values and its own prop names. There are two lanes. Pick the lane before you change anything.

This path is designed but untested. The first real run is Run A in [evals/prompts.md](../evals/prompts.md).

## Pick the lane

- **Lane 1, clean up:** every value can be matched to an existing token, and every part to an existing component or a new component built only from existing tokens.
- **Lane 2, brand new component:** it needs at least one token or variable the system does not have.

If you are not sure, start in lane 1. Anything that does not fit goes to lane 2 as a gap. Do not stretch a token to make it fit.

## Lane 1: clean up

1. Intake. List the parts, props, states and every raw value. Change nothing yet.
2. Map each raw value to an existing semantic or structure token by role, not by hex. Mark each one exact, close or no match.
3. Do not create tokens in this lane. Every no match goes to `GAPS.md` and on to lane 2.
4. Stop and ask Bernardo to approve the mapping. Nothing moves before he does.
5. Rename the incoming props to the system's names. Do not add, remove or rename the system's own props, slots or variants to fit the newcomer (see [agent-permissions.md](agent-permissions.md)).
6. Write the spec (`<name>.component.md`).
7. Build the component set in a scratch Figma file through the Figma MCP. Write only to scratch files. Bernardo promotes it into the live library.
8. Refactor the code to the approved tokens and props, add a story per state, and open a draft PR.
9. Register it in `design-map.json` as a candidate.

## Lane 2: brand new component

1. Do not add a token or variable yet.
2. Bring it to a design crit. The team reviews it and agrees it earns a place in the system.
3. Verify it in a scratch Figma file built from the agreed design.
4. Run every new token through the gate in [tokens.md](../foundations/tokens.md). Agents write the request and stop.
5. Bernardo adds the approved tokens and variables to the parent as a minor release (see [releases.md](releases.md)) and logs it in [CHANGELOG.md](../CHANGELOG.md).
6. `/sync` brings them into code as `new-unreviewed` drafts. Bernardo approves each one before it reaches CSS.
7. Finish the component through lane 1, steps 6 to 9.

## Who writes where

| Step | Figma MCP | Who approves |
|---|---|---|
| Intake, mapping, spec | Read only | Bernardo approves the mapping |
| Build | Write, scratch files only | Nobody until promotion |
| Promote to the live library | Bernardo does it | Bernardo |
| New tokens and variables | Bernardo adds them | Design crit, then the token gate |

## Not decided yet

- TODO: `design-map.json` has no `candidate` status and no `origin` field for components today (its statuses are `synced`, `figma-only`, `code-only` and `drift`). Should both be added to the schema before the first run, and who adds them, since only `/sync` edits the map?
- TODO: Who sits in the design crit, and where is its decision recorded?
