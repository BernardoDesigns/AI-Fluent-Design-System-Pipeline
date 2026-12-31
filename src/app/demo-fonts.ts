import { Anton, Archivo, JetBrains_Mono } from "next/font/google";

// Self-hosted copies of the system's fonts (ruling Dec 26, docs/atelier-host.md).
// The Figma parent uses the same three; demo-theme.css points the font tokens at these.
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
