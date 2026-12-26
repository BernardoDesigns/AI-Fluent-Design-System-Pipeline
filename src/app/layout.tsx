import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { demoFontVariables } from "./demo-fonts";
import "./globals.css";
import "./demo-theme.css";

export const metadata: Metadata = {
  title: "Bernardo Designs System",
  description: "Component Showcase — powered by the design-to-production pipeline",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="demo" className={demoFontVariables}>
      <body className="antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
