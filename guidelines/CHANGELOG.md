# Parent changelog

One entry per parent publish: version, what changed, why. How to pick the version is in [governance/releases.md](governance/releases.md).

## Unreleased (rolls into 1.0.0)

- Added 15 structure spacing variables to the parent (control, inline, field, surface, row, menu, chip), then size steps for control, inline, row and input, for 36 in total. Why: H3 structure-first naming, so children inherit named spaces instead of raw steps. Code: PR 27.
- Added 5 structure radius variables (control, control-xs, surface, menu-item, pill). Why: same H3 pass. Code: PRs 22 and 27.
- Renamed `row/inset` to `row/inset-x` before anything used it.
- Removed the unused hacks `8p5` and `15p5`. Why: no bindings, off scale.
- Rebound every button, card, dialog, field, item and input component to structure tokens. Dialog radius 10 to 8 and padding 16 to 24. Why: Figma wins rulings, Dec 20.
- Foreground light now points at `brand-neutrals/950`, and popover points at the card surface in both modes. Why: both were mapping slips. Code: PR 20.
- Rebound Tooltip from `popover/*` to `general/foreground` (surface and arrow) and `general/background` (text), the same pairing shadcn uses. Why: Tooltip was the only user of popover, so mapping popover to the card surface turned tooltips white on white. Found by the first impact report.
