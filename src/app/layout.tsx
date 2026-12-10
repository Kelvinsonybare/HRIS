import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";

// Roboto-style type in the Figma render; exact family to confirm (DECISIONS.md D-19).
const roboto = Roboto({ variable: "--font-roboto", subsets: ["latin"], weight: ["400", "500", "700"] });

export const metadata: Metadata = {
  title: { default: "HRIS", template: "%s · HRIS" },
  description: "One dependable workspace for core employee information and everyday HR operations.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${roboto.variable} h-full`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
