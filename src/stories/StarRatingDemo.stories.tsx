import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";

import { StarRating } from "@/components/ui/star-rating";

const meta = {
  title: "UI/Star Rating",
  component: StarRating,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
  },
  args: {
    "aria-label": "Rating",
    onValueChange: fn(),
  },
} satisfies Meta<typeof StarRating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { defaultValue: 4 },
};

export const Empty: Story = {};

export const Small: Story = {
  args: { defaultValue: 4, size: "sm" },
};

export const Large: Story = {
  args: { defaultValue: 4, size: "lg" },
};

export const Hover: Story = {
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole("radio", { name: "3 stars" }));
  },
};

export const Focus: Story = {
  args: { defaultValue: 4 },
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "4 stars" })).toHaveFocus();
  },
};

export const Disabled: Story = {
  args: { defaultValue: 4, disabled: true },
};

export const Error: Story = {
  args: { "aria-invalid": true },
};

/** An average score. Nobody can change it. */
export const ReadOnly: Story = {
  args: { value: 4.3, readOnly: true },
};

export const PickAScore: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "2 stars" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(2);
    // Hold the key: Radix picks on focus only while an arrow key is down.
    await userEvent.keyboard("{ArrowRight>}");
    await waitFor(() =>
      expect(canvas.getByRole("radio", { name: "3 stars" })).toBeChecked()
    );
    await userEvent.keyboard("{/ArrowRight}");
  },
};
