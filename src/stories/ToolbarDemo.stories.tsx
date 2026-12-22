import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link,
  List,
  Quote,
  RemoveFormatting,
} from "lucide-react";

import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/ui/toolbar";

const meta = {
  title: "UI/Toolbar",
  component: Toolbar,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["floating", "attached"],
    },
  },
  args: {
    "aria-label": "Formatting",
  },
  render: (args) => (
    <Toolbar {...args}>
      <ToolbarToggleGroup type="single" aria-label="Heading level">
        <ToolbarToggleItem value="h2" aria-label="Heading 2">
          <Heading2 />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="h3" aria-label="Heading 3">
          <Heading3 />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarToggleGroup type="multiple" aria-label="Text style">
        <ToolbarToggleItem value="bold" aria-label="Bold">
          <Bold />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="italic" aria-label="Italic">
          <Italic />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="link" aria-label="Link">
          <Link />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarToggleGroup
        type="single"
        defaultValue="quote"
        aria-label="Block type"
      >
        <ToolbarToggleItem value="list" aria-label="List">
          <List />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="quote" aria-label="Quote">
          <Quote />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
    </Toolbar>
  ),
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── Styles (Figma: Floating, Attached) ──────────────────────────────────────

export const Floating: Story = {
  args: { variant: "floating" },
};

export const Attached: Story = {
  args: { variant: "attached" },
};

// ─── With an action (ToolbarButton does something once, so it never stays on) ─

export const WithAction: Story = {
  render: (args) => (
    <Toolbar {...args}>
      <ToolbarToggleGroup
        type="multiple"
        defaultValue={["bold"]}
        aria-label="Text style"
      >
        <ToolbarToggleItem value="bold" aria-label="Bold">
          <Bold />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="italic" aria-label="Italic">
          <Italic />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarButton aria-label="Clear formatting">
        <RemoveFormatting />
      </ToolbarButton>
    </Toolbar>
  ),
};
