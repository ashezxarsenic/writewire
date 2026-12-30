import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "writewire - Siyuan Bullet Note App",
  description: "Siyuan-style bullet note and journal app with live HTML, CSS, and JS execution.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#121214] text-zinc-100 antialiased overflow-hidden">
        {children}
      </body>
    </html>
  );
}
