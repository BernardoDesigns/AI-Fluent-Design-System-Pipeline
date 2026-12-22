# Naming in the Figma library

The library's own naming is the first rule an agent reads when it opens the file. Name things so an agent can tell what is internal and what maps to code.

Figma file: `oodzXY4lwyWIu5qK05VTP7` (Bernardo Designs System).

## Components

- Name components after the code component in `src/components/ui/`. Example: the Figma `Button` maps to `button.tsx`.
- Name variant properties and values after the code props. Size values follow the button scale: Mini, Small, Default, Large, XL map to `xs`, `sm`, `default`, `lg`, `xl`.
- Start internal parts (building blocks nobody should place directly) with an underscore: `_Button/Base`.

## Layers

- Name layers like code, separated by ` / `: `Button / Primary / Icon`.
- Do not leave default names such as `Frame 12` or `Rectangle 4` in a published component.

## Status today

- TODO: Layers and internal parts still predate the naming rules. Rename them during the clean-file handoff, or page by page?
- Toolbar (ruling Dec 21): a row of related controls is the `Toolbar` component (page `Toolbar`, `toolbar.tsx`), never Popover content. `Style=Floating` sits over content, `Style=Attached` sits on top of a panel. Fill its `Tools` slot with Small ghost Toggle Icon Buttons, vertical Separators, and Small ghost Icon Buttons for one-off actions such as Clear (`ToolbarButton` in code). Never detach it to add a tool.
- Selected surface (ruling Dec 21): a picked or editing block is a `Card` with `Selected?=Yes` (`selected` in code), a 2px `focus/ring` outline. Product-only details, such as an edit icon, stay in the product.
- TODO: Toggle Icon Button calls its properties `Active?` and `State`, not the code props. Should new components copy the code props or the library's older words?
- TODO: Toggle Icon Button has no hover variant and its focus ring looks faint in dark mode. Should both change?
