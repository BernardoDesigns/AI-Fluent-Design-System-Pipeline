# Naming in the Figma library

The library's own naming is the first rule an agent reads when it opens the file. Name things so an agent can tell what is finished, what is internal and what maps to code.

Figma file: `oodzXY4lwyWIu5qK05VTP7` (Bernardo Designs System).

## Pages

- Start every page name with its status: `✅ Approved` or `🚧 In progress`, then the name. Example: `✅ Button`.
- Do not build from a `🚧` page. Ask first.

## Components

- Name components after the code component in `src/components/ui/`. Example: the Figma `Button` maps to `button.tsx`.
- Name variant properties and values after the code props. Size values follow the button scale: Mini, Small, Default, Large, XL map to `xs`, `sm`, `default`, `lg`, `xl`.
- Start internal parts (building blocks nobody should place directly) with an underscore: `_Button/Base`.

## Layers

- Name layers like code, separated by ` / `: `Button / Primary / Icon`.
- Do not leave default names such as `Frame 12` or `Rectangle 4` in a published component.

## Status today

- TODO: Most pages and layers predate these rules. Rename them during the clean-file handoff, or page by page alongside the hacks migration?
- TODO: Run B (2026-12-21) found no floating toolbar surface. Should a Toolbar container (pill, card surface, shadow) join the library, or should toolbars use Popover content?
- TODO: Run B (2026-12-21) found no selected or editing state for a content block. Is that a library component, or does it belong to the CMS product only?
