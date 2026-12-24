import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "QuoteAI — CBDEVS", template: "%s | QuoteAI" },
  description: "Create clear, professional estimates and share them with your customers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
