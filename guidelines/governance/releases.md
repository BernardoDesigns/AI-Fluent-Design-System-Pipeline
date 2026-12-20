# Parent releases

Every publish of the parent library gets a version, a changelog line and an impact report. Children inherit every parent change, so a publish is a release, not a save.

## Pick the version from the change

Let the kind of change decide the number. Do not pick it by feel.

| Change in the parent | Bump | Example |
|---|---|---|
| Remove or rename a variable, collection or mode | Major (breaking) | `row/inset` renamed to `row/inset-x` |
| Add a variable or mode | Minor | add `control/inset-x-xl` |
| Change a value or rebind an alias | Patch | `surface/inset` 16 to 24 |

- When one publish mixes kinds, use the biggest bump.
- A rename is a removal plus an addition. It is always major, because every child override and every code reference to the old name breaks.
- Changes to components only (no variables touched) are a patch, unless they remove a component or a variant property. Removing one is major.

## Before you publish

1. Write the changelog line in [CHANGELOG.md](../CHANGELOG.md) under Unreleased.
2. Run `/status impact`. It lists every component and code file that uses each changed token, every child override that touches it, and the bump it implies. Paste the result into the PR or Figma comment.
3. For a major bump, list what each child has to do (re-point an override, rename a reference) before the publish goes out.

## Publish

1. Move the Unreleased lines under a new heading: `## <version> (<date>)`.
2. Save a Figma version named `parent <version>`.
3. Publish the library in Figma. Bernardo does this step (see [agent-permissions.md](agent-permissions.md)).
4. Run `/sync` so code catches up, and link its PR in the changelog entry.
5. Tag the merge commit on `main` as `v<version>` (for example `v1.0.1`), so the repo and the Figma version line up.

## Where we start

- `1.0.0` was cut on Dec 20, 2026 at Bernardo's call, ahead of the child fork, and tagged `v1.0.0`. Everything before it is in that entry.
- After `1.0.0`, every publish follows the table above.
