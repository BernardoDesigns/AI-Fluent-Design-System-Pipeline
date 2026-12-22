"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Toggle as TogglePrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// Sizes follow the Figma "Toggle Button" and "Toggle Icon Button" sets (Dec 20).
// Toggles carry a 1px border like inputs, so block padding uses input/inset-y
// (3, 5.5, 7.5, 9.5). Inline padding: 2xs, control/inset-x-tight-sm, xs, sm.
// Icon-only toggles are square: control/icon-inset-sm (7) on Small and
// control/icon-inset (10) on Large, inside the same 24/32/36/40 heights.
// Ghost hover and on use unofficial/ghost hover, which is see-through, so it
// shows on any surface. Outlined still uses bg-muted until unofficial/outline
// active is reviewed into code.
const toggleVariants = cva(
  "group/toggle inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent text-sm font-medium whitespace-nowrap text-foreground transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Figma Skin=Ghost
        default:
          "bg-transparent hover:bg-ghost-hover data-[state=on]:bg-ghost-hover",
        // Figma Skin=Outlined
        outline:
          "border-border bg-transparent hover:bg-muted data-[state=on]:bg-muted dark:border-input",
      },
      size: {
        // Mini: 24 high, py 3 (control/inset-y-xs), px 4 (2xs), gap 4, radius 4 (control-xs)
        xs: "h-6 min-w-6 gap-1 rounded-sm px-1 py-0.75 text-xs",
        // Small: 32 high, py 5.5 (input/inset-y-sm), px 6 (control/inset-x-tight-sm), gap 6
        sm: "h-8 min-w-8 gap-1.5 px-1.5 py-[5.5px]",
        // Default: 36 high, py 7.5 (input/inset-y), px 8 (xs), gap 8
        default: "h-9 min-w-9 gap-2 px-2 py-[7.5px]",
        // Large: 40 high, py 9.5 (input/inset-y-lg), px 12 (sm), gap 8
        lg: "h-10 min-w-10 gap-2 px-3 py-[9.5px]",
        // Icon only, square
        "icon-xs": "size-6 rounded-sm p-1",
        "icon-sm": "size-8 p-[7px]",
        icon: "size-9 p-2",
        "icon-lg": "size-10 p-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      data-variant={variant}
      data-size={size}
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
