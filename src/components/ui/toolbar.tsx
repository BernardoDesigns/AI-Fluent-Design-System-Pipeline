"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Toolbar as ToolbarPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { toggleVariants } from "@/components/ui/toggle"

// Follows the Figma "Toolbar" set (Dec 21, closes Run B gap 1). Built from
// existing tokens only: padding control/icon-inset-xs (6), gap
// inline/icon-gap-xs (4), card surface, general/border.
// Floating: radius pill + shadow-md, for toolbars over content.
// Attached: radius surface (8), no shadow, for toolbars on top of a panel.
// Items are Small icon toggles (Figma Toggle Icon Button, Ghost, Small).
const toolbarVariants = cva(
  "flex w-fit items-center gap-1 border border-border bg-card p-1.5 text-card-foreground",
  {
    variants: {
      variant: {
        floating: "rounded-full shadow-md",
        attached: "rounded-lg",
      },
    },
    defaultVariants: {
      variant: "floating",
    },
  }
)

function Toolbar({
  className,
  variant = "floating",
  ...props
}: React.ComponentProps<typeof ToolbarPrimitive.Root> &
  VariantProps<typeof toolbarVariants>) {
  return (
    <ToolbarPrimitive.Root
      data-slot="toolbar"
      data-variant={variant}
      className={cn(toolbarVariants({ variant, className }))}
      {...props}
    />
  )
}

function ToolbarToggleGroup({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarPrimitive.ToggleGroup>) {
  return (
    <ToolbarPrimitive.ToggleGroup
      data-slot="toolbar-toggle-group"
      className={cn("flex items-center gap-1", className)}
      {...props}
    />
  )
}

function ToolbarToggleItem({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarPrimitive.ToggleItem>) {
  return (
    <ToolbarPrimitive.ToggleItem
      data-slot="toolbar-toggle-item"
      className={cn(toggleVariants({ variant: "default", size: "icon-sm" }), className)}
      {...props}
    />
  )
}

function ToolbarButton({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarPrimitive.Button>) {
  return (
    <ToolbarPrimitive.Button
      data-slot="toolbar-button"
      className={cn(toggleVariants({ variant: "default", size: "icon-sm" }), className)}
      {...props}
    />
  )
}

function ToolbarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarPrimitive.Separator>) {
  return (
    <ToolbarPrimitive.Separator
      data-slot="toolbar-separator"
      className={cn("mx-0.5 h-5 w-px shrink-0 bg-border", className)}
      {...props}
    />
  )
}

export {
  Toolbar,
  ToolbarToggleGroup,
  ToolbarToggleItem,
  ToolbarButton,
  ToolbarSeparator,
  toolbarVariants,
}
