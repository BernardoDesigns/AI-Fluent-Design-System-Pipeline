# Parent changelog

One entry per parent publish: version, what changed, why. How to pick the version is in [governance/releases.md](governance/releases.md).

## Unreleased

Major by the table, because 9 variables were removed. Nothing in code or any child used them (they were never written to CSS), so no one has to re-point anything.

- Added the `Toolbar` component (new page after Toggle & Toggle Group): `Style=Floating` (pill radius, card surface, border, shadow-md) and `Style=Attached` (surface radius, no shadow), holding Small ghost Toggle Icon Buttons and vertical Separators. No new tokens. Why: Run B (Dec 21) gap 1, approved as a new component by Bernardo. Code: `toolbar.tsx` on Radix Toolbar, story `UI/Toolbar`.
- Added a `Tools` slot to `Toolbar` (both styles), holding the same seven tools and two dividers. Instances can now add, remove or reorder items without detaching, as code already allowed through children. No pixel changes, no new tokens. Why: Run A round 2 (Dec 22) needed a Clear action, and the set was fixed. Approved by Bernardo.
- Added the `Star Rating` component (new page after Spinner): `Size` Small, Default, Large and `State` Default, Hover, Focus, Disabled, Error, Read only, built from an internal `_Star Rating/Star`. Set the score with each star's `Fill`. No new tokens. Why: first component with its own code through lane 1 (Run A, Dec 22). Bernardo approved black stars over a new gold token, and adding it to the library. Code: `star-rating.tsx`, story `UI/Star Rating`.
- Added `Selected?` (No, Yes) to `Card`. Yes draws a 2px `focus/ring` outline. No new tokens. Why: Run B (Dec 21) gap 2, ruling: a library state, not CMS-only. Code: `selected` prop on `card.tsx`, story `UI/Card/Selected`.
- Changed the parent's fonts to match the demo app (ruling Dec 26): `font-family-sans` Source Sans 3 to Archivo, `font-family-monospace` Sometype Mono to JetBrains Mono, `font-family-headings` to Anton, `font-family-body` from the serif to the sans. Headings 1 to 3 now follow `font-family-headings`, at Regular weight and 0 letter spacing, because Anton has one weight. Caption and mini text move to the mono. `font-family-serif` keeps Source Serif 4 and has no users. No variables added or removed. Why: Bernardo picked the set on the demo app and kept it. Code: tokens synced in PR 67.
- Added the text style `label` (JetBrains Mono Medium, 14/20), used by Label, Checkbox, Radio and Switch. Tooltips now hug their text, because the mono is wider and was cut off at the old fixed 80px.
- The Small `Select Menu Group Label` moves from `paragraph mini/medium` to `paragraph mini/regular`, so it is mono like the other labels. Code: `badge.tsx` and the `SelectLabel` in `select.tsx` now set the mono themselves, so no page has to.
- Swapped the sans from SF Pro Rounded to Source Sans 3 (`font definitions/font-family-sans`), so heading 1 to 4 and caption change typeface. Heading weight values renamed `Semibold` to `SemiBold` to match the new family. Why: SF Pro Rounded is Apple licensed, agents can't load it in Figma and the web can't embed it (ruling Dec 21: any licensed font becomes Source Sans 3). Code: Google Fonts link added here; `typography.css` follows in the next token sync.
- Removed all 9 `hacks to fit scale` spacing variables (3, 5p5, 6, 7, 7p5, 9, 9p5, 10, 14). Why: components must bind to structure tokens, never raw steps, and every binding has moved. Map and counts: `article-vetting/2026-12-20-hacks-migration.md` in the project files.
- Added 8 structure spacing variables so nothing had to change size: `control/inset-x-tight-sm` 6, `control/inset-x-tight` 10, `control/inset-x-tight-lg` 14 (Toggle), `control/icon-inset-xs` 6, `control/icon-inset-sm` 7, `control/icon-inset` 10 (square icon buttons), `row/inset-y-xs` 10 and `row/inset-y-2xs` 7.5 (Data Table). Why: Figma wins, keep every pixel (ruling Dec 20). Code: needs a token sync.
- Rebound about 2,600 component bindings across Toggle, Button Group, Icon Button, Loading Button, Link Button, Select, Input File, Input OTP, Data Table, Tooltip, Breadcrumb, Command and the rich Checkbox, Radio and Switch groups. Same values, except 12 Toggle Icon Button Small paddings that were 9 next to 84 siblings at 7; those are now 7.
- Moved every remaining binding off the raw `spacing (absolute)` scale onto same-value tokens, about 750 in all: Table Header, Input, Toggle, Breadcrumb, Link Button, docs frames, Breadcrumb and Screen examples instance overrides, and the Marketing example page (its 96 and 128 paddings now use the draft `7xl` and `9xl`). Zero paddings and gaps are unbound instead. No pixel changes. Why: the token rules never let components bind to primitives. The one value with no token, the Marketing example Header Container gap (36), snapped to `3xl` (40) at Bernardo's call.
- Approved the draft spacing steps `6xl` 80, `7xl` 96, `8xl` 112, `9xl` 128 and `10xl` 144 (ruling Dec 20). No Figma change; code gets them in this token sync. Chart colors: code now takes `categorical/chart 1` to `chart 5` from the parent (ruling Dec 20, Figma's set wins), replacing a hand-written blue ramp. No Figma change.
- Alert's sample buttons had a local 7.5 padding override; they now follow the Button component (8). Command's group labels follow `menu/item-inset-y-lg` (same 7.5).

## 1.0.0 (2026-12-20)

First versioned parent. Tagged `v1.0.0`. Major by the table (one rename, two removals), and no child or code used the old names. Impact report: run on Dec 20, clean.


- Added 15 structure spacing variables to the parent (control, inline, field, surface, row, menu, chip), then size steps for control, inline, row and input, for 36 in total. Why: H3 structure-first naming, so children inherit named spaces instead of raw steps. Code: PR 27.
- Added 5 structure radius variables (control, control-xs, surface, menu-item, pill). Why: same H3 pass. Code: PRs 22 and 27.
- Renamed `row/inset` to `row/inset-x` before anything used it.
- Removed the unused hacks `8p5` and `15p5`. Why: no bindings, off scale.
- Rebound every button, card, dialog, field, item and input component to structure tokens. Dialog radius 10 to 8 and padding 16 to 24. Why: Figma wins rulings, Dec 20.
- Foreground light now points at `brand-neutrals/950`, and popover points at the card surface in both modes. Why: both were mapping slips. Code: PR 20.
- Menu item padding retuned to Figma (ruling Dec 20, Figma wins): `menu/item-inset-x` 6 to 8, `menu/item-inset-y` 4 to 5.5. Added `menu/item-inset-x-lg` (12) and `menu/item-inset-y-lg` (7.5). Bound 24 Menu Item and 4 Select Menu Group Label components, which also drops their `hacks to fit scale` 5p5 and 7p5 bindings. Code: select.tsx items and labels move from 6 by 4 to 8 by 5.5 (PR 34), tokens synced in PR 35.
- Bound Badge padding to `chip/inset-x` and `chip/inset-y` (20 badges), round badges to radius `pill`, and Menu Item corners to radius `menu-item`. Same pixel values.
- Rebound Tooltip from `popover/*` to `general/foreground` (surface and arrow) and `general/background` (text), the same pairing shadcn uses. Why: Tooltip was the only user of popover, so mapping popover to the card surface turned tooltips white on white. Found by the first impact report.
