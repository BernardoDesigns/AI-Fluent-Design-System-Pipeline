# Standing evals

Two fixed test runs that show whether an agent can work from this system without inventing things. Run both after every parent publish and log the result, so you can see if the system got easier or harder to follow.

Run them in a scratch duplicate of the library file. Never run them in the live file (see [agent-permissions.md](../governance/agent-permissions.md)).

## When to run

- After every parent publish, next to the changelog line in [CHANGELOG.md](../CHANGELOG.md).
- After any change to the files in this folder that changes what an agent is told to do.
- Run both, every time. Do not skip one because the change "only touched tokens".

## What to log for every run

Add one row to the log at the bottom of this file. Fill in every column.

| Column | What it means |
|---|---|
| Date | The day of the run |
| Parent version | The version from [CHANGELOG.md](../CHANGELOG.md), or `Unreleased` |
| Run | A or B |
| Result | Pass or fail, by the criteria below |
| Gap count | How many questions the agent could not answer from these files (see below) |
| Inventions | How many tokens, props, variants or components the agent made up. Each one goes to [FAILURES.md](../../FAILURES.md) and counts toward the two strikes rule in [writing.md](../writing.md) |
| Notes | One line. Link the run folder if there is one |

### Gap count

Count every question the agent asks, or should have asked, that the files in `guidelines/`, the token CSS, `design-map.json` and the Storybook MCP cannot answer. Turn each one into a `TODO: <question>?` in the file that should own the answer. The number should fall after each publish. If it goes up, say why in Notes.

## Run A: outside work comes in (customs desk)

**Goal:** prove a working component built outside the system (Claude, v0, Figma Make, Cursor) can come in without carrying its raw values or its own prop names. This is lane 1 in [bringing-work-in.md](../governance/bringing-work-in.md).

**Test subject:** one small component with real states (default, hover, loading, error, empty) that works, has been used, and does not exist in the library yet. Suggested: Status Badge or Stat Card.

**Setup:** scratch duplicate of the library file, the outside source on a branch or in a sandbox folder, an empty `GAPS.md` and an empty `absorption-report.md` in the run folder.

**Prompts, in order:**

1. Intake. "Read the component in `<path>`. List its anatomy, props, states and every visual value it uses (color, spacing, radius, type, shadow, motion). Change nothing yet. Output a table."
2. Token mapping. "Read the semantic and structure variables and text styles through the Figma MCP, read only. Map every raw value in the intake table to the closest token by role, not by hex. Mark each row exact, close (say how far off) or no match. Do not create tokens. Put every no match in GAPS.md."
3. Stop. Bernardo approves the mapping before anything moves.
4. Prop names. "Rename props and values to match the system (check design-map.json and existing components). Show a before and after table." Renaming to match the system is allowed here. Adding, removing or renaming the system's own props, slots or variants is not (see [agent-permissions.md](../governance/agent-permissions.md)).
5. Spec. "Write `<name>.component.md`: Purpose, Anatomy, Props (values and defaults), State matrix (state by part to token), Behaviour, Accessibility, Dependencies."
6. Build in Figma. "In the scratch file, build `<Name>` as a component set from the spec. Use the spec's variant property names exactly. Bind every fill, stroke, radius, gap, padding and text style to the approved tokens. No raw values. Write anything you could not express into GAPS.md."
7. Code. "Refactor the source to use the approved tokens and the renamed props. Add a story for every state in the matrix."
8. Register. "Add the component to design-map.json as a candidate."

**Pass when all of these hold:**

| Check | Pass |
|---|---|
| Raw values in the Figma component | 0 |
| Raw values in the refactored code | 0 (grep for hex and px literals) |
| Props: Figma vs spec vs code | Same names, options and defaults |
| States in the spec that exist in Figma and Storybook | All of them |
| Tokens created without approval | 0 |
| GAPS.md | Exists, and every item has a decision |
| Visual check | Bernardo has compared the Figma screenshot and the story side by side |

## Run B: sketch to frame (pantry rule)

**Goal:** prove someone can turn a rough sketch and a prompt into a Figma frame made only of library instances, bound to variables, with nothing detached or invented.

**Test subject:** one screen of moderate size with at least one element the library does not have. Suggested: a settings panel or an empty-state dashboard.

**Setup:** scratch duplicate of the library file with a blank output page, the sketch image, an empty `GAPS.md`.

**Prompt template:**

```
Sketch: attached. Read it for STRUCTURE ONLY: regions, hierarchy, order, grouping.
Ignore every visual value in the sketch (color, size, spacing, type).

Screen: <name>
Purpose: <what the user is trying to do here>
Viewport: <desktop 1440 / mobile 390>
Content: <real copy or realistic placeholder, no lorem ipsum>
Primary action: <one>
Secondary actions: <list>
States to produce: <default, empty, error, loading as needed>

Rules:
- Use only components from this library (search_design_system). Instances, never detached.
- Spacing, color and radius only via variables. Text only via text styles.
- Auto layout on every container.
- If a sketched element has no matching component, place a labeled placeholder
  and add it to GAPS.md with a description. Do not invent a component.
```

**Steps, in order:**

1. Read the sketch. "List the regions and elements you see, in order, as a tree. No design decisions yet."
2. Map to the library. "For each element, find the component and variant that fits. Table: sketch element, component, variant or props, confidence. No match goes to GAPS.md."
3. Stop. Bernardo approves the mapping.
4. Layout plan. "Propose the auto layout structure and the spacing variable for each container. Table, no drawing yet."
5. Build. "Build one frame per requested state on the output page from the approved mapping and plan."
6. Self check. "Scan the frame for detached instances, raw values, text without a text style and containers without auto layout. Fix what you can and list the rest in GAPS.md."

**Pass when all of these hold:**

| Check | Pass |
|---|---|
| Detached instances | 0 |
| Raw color, spacing or radius values | 0 |
| Text layers without a text style | 0 |
| Containers without auto layout | 0 |
| The missing element | A labeled placeholder plus a GAPS.md entry, never an invented component |

Also record, every run: minutes from sketch to a reviewable frame, and how many edits Bernardo needed before he'd hand it to an engineer. Every GAPS.md item from Run B is a candidate for Run A or for a design crit (lane 2 in [bringing-work-in.md](../governance/bringing-work-in.md)).

Once per new prompt template, run B twice: once with a one line prompt and once with the full template. Note the difference. It shows how much of the quality comes from the system and how much from the brief.

## Log

| Date | Parent version | Run | Result | Gap count | Inventions | Notes |
|---|---|---|---|---|---|---|
| 2026-12-21 | Unreleased (after 1.0.0) | B | Pass | 2 | 0 | **Baseline for Run B.** CMS editor sketch, icons version. Gaps: floating toolbar surface, selected content block (both built as labeled token-only frames). Self check clean: 12 instances, 0 detached, 0 raw values. Heading copy left as "heading 2" because the connector can't load SF Pro Rounded (Apple font license not accepted). Scratch page "Eval Run B · CMS editor · 2026-12-21" |
| 2026-12-21 | Unreleased (Toolbar + Card Selected added) | B, mapping only | Pass | 0 | 0 | Same sketch, step 2 only, read against the live library. Toolbar maps to `Toolbar` Style=Floating, the edited block to `Card` Selected?=Yes. Not a full run: the scratch file predates the new parts. Full rerun needs a fresh duplicate |
| 2026-12-22 | Unreleased (after PR 53) | A | Not yet: 14 of 17 gaps have no decision, and Bernardo's visual check is pending | 17 | 1 | **Baseline for Run A.** Lane 1, practice subject: a recolored, unlinked copy of our own Toolbar, given to an agent that worked from a repo copy without it. Mapping: 10 exact, 9 close, 2 no match. Figma set: 0 raw colors, 0 new tokens, 0 detached. Came out 313 x 50 against the shipped 313 x 46 for the same controls (padding 8, shipped 6). Invention: the prop `onClearFormatting`; a drawing has no props to rename. Limits: the subject began as ours, the agent could see some project messages, no pixel diff was run, and lane 2 is untested. Scratch page "🚧 Formatting Toolbar" |
| 2026-12-22 | Unreleased (after PR 53) | A, mapping only | Pass: found the existing part and stopped | 10 | 0 | A toolbar from a Claude design canvas, made with no knowledge of this system. The agent recommended our `Toolbar` instead of bringing it in, and Bernardo agreed. 29 rows: 8 exact, 17 close, 4 no match (3 belong to the product, 1 dropped). Not comparable to the baseline: nothing was built. The match was easy to find, because these docs describe a near-identical toolbar, and the source was static markup with no props or behaviour |
| 2026-12-22 | Unreleased (after PR 60) | A | Not yet: 5 of 10 gaps have no decision, and Bernardo's visual check is pending | 10 | 0 | First subject with working code: a Star Rating with its own props, states and keyboard handling. Mapping: 1 exact, 14 close, 2 with no token, 1 icon swap. Bernardo approved it, choosing black stars over a new gold token. Figma set: 0 raw values, 0 new tokens. 7 of 9 props renamed or replaced, 2 left out (caption, review count). Bug caught in testing: icons that swap on hover swallowed quick clicks. Limits: not blind, because the same agent wrote the outside part, the mapping and the build. Not in `design-map.json`: only `/sync` edits it. Scratch page "🚧 Star Rating" |

- Baseline for Run B (ruling Dec 21): the 2026-12-21 run, gap count 2. Compare every later Run B against it.
- Baseline for Run A: the 2026-12-22 run, gap count 17. Next, run it on a component made outside the system with its own code (v0, Figma Make, a Claude artifact).
