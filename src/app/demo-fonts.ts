import { Anton, Archivo, JetBrains_Mono } from "next/font/google";

// The demo app's own type set (ruling Dec 26, docs/atelier-host.md). The parent
// library keeps its fonts; demo-theme.css points the font tokens at these.
const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-demo-display",
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-demo-body",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-demo-label",
});

export const demoFontVariables = [anton, archivo, jetbrainsMono]
  .map((font) => font.variable)
  .join(" ");

export const demoFontNames = ["Anton", "Archivo", "JetBrains Mono"];
