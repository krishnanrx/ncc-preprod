import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Kovai NCCGQ", template: "%s | Kovai NCCGQ" },
  description: "NCC Group Headquarters — Integrated Management System",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="overflow-x-hidden">
      <body className="antialiased overflow-x-hidden">{children}</body>
    </html>
  );
}
