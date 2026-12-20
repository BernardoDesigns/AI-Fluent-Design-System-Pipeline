# How rules get written

Agents weigh preferences and follow orders. Write every rule in this folder so an agent can follow it without guessing.

## The four rules

1. **Write orders.** Write "Do not use X; use Y." Do not write "prefer X" or "try to avoid Y".
2. **One owner per fact.** A value or decision lives in one file. Every other file links to it. This is the Parent > Child idea applied to docs: the value lives in one place and everything else points at it. The owner table is in [overview.md](overview.md).
3. **Unsure? Write a TODO as a question.** Write `TODO: <question>?` and stop. Do not fill a gap with a guess that sounds right.
4. **Keep each file under about 300 lines.** When a file grows past that, split it by topic and link the parts from [overview.md](overview.md).

## The two strikes rule

When the same correction is made twice, write it down as a rule in this folder in the same PR as the second fix. Log both strikes in [FAILURES.md](../FAILURES.md). If a written rule keeps getting ignored, turn it into a check (a CI job, a hook or a `/sync` scan step) instead of a louder sentence.

## Checklist for a new rule

- It starts with a verb: Use, Do not, Bind, Ask.
- It names the exact file, token or component.
- It says what to do instead, not only what to avoid.
- It links to the owner of any value instead of repeating the value.
