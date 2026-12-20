import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bold, Italic, Underline } from "lucide-react";

import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const meta = {
  title: "UI/Toggle",
  component: Toggle,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "outline"],
    },
    size: {
      control: "select",
      options: ["xs", "sm", "default", "lg", "icon-xs", "icon-sm", "icon", "icon-lg"],
    },
  },
  args: {
    "aria-label": "Toggle bold",
    children: (
      <>
        <Bold />
        Bold
      </>
    ),
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── Skins (Figma: Ghost, Outlined) ──────────────────────────────────────────

export const Ghost: Story = {
  args: { variant: "default" },
};

export const Outline: Story = {
  args: { variant: "outline" },
};

export const On: Story = {
  args: { variant: "outline", defaultPressed: true },
};

export const Disabled: Story = {
  args: { variant: "outline", disabled: true },
};

// ─── Sizes (Figma: Mini, Small, Default, Large) ──────────────────────────────

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      <Toggle {...args} size="xs" />
      <Toggle {...args} size="sm" />
      <Toggle {...args} size="default" />
      <Toggle {...args} size="lg" />
    </div>
  ),
  args: { variant: "outline" },
};

export const IconSizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      {(["icon-xs", "icon-sm", "icon", "icon-lg"] as const).map((size) => (
        <Toggle key={size} {...args} size={size}>
          <Bold />
        </Toggle>
      ))}
    </div>
  ),
  args: { variant: "outline" },
};

// ─── Group (Figma: Position Left, Middle, Right) ─────────────────────────────

export const Group: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup type="multiple" variant="outline" size="icon" aria-label="Text style">
        <ToggleGroupItem value="bold" aria-label="Bold">
          <Bold />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">
          <Italic />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Underline">
          <Underline />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="single" defaultValue="center" aria-label="Alignment">
        <ToggleGroupItem value="left">Left</ToggleGroupItem>
        <ToggleGroupItem value="center">Center</ToggleGroupItem>
        <ToggleGroupItem value="right">Right</ToggleGroupItem>
      </ToggleGroup>
    </div>
  ),
};
