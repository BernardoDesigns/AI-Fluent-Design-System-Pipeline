import "../src/app/globals.css";

import { useEffect } from "react";
import type { Decorator, Preview } from "@storybook/nextjs-vite";

// Same switch as the app: `.dark` on <html>, so popovers and dialogs follow too.
const WithTheme: Decorator = (Story, { globals }) => {
  const isDark = globals.theme === "dark";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  return <Story />;
};

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  globalTypes: {
    theme: {
      description: "Light or dark mode",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "light",
  },
  decorators: [WithTheme],
};

export default preview;
