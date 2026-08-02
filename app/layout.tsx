import type { Metadata } from "next";
import { Comfortaa } from "next/font/google";
import "./globals.css";

const comfortaa = Comfortaa({ subsets: ["latin"], variable: "--font-comfortaa" });

export const metadata: Metadata = {
  title: "DopeDuka — Poultry, Goats, Sheep & Livestock Supplies",
  description: "Vaccinated day-old chicks, chicken, ducks, turkeys, goats, sheep and rabbits — with the feeds and equipment to raise them. Farm-gate prices, health records, same-day delivery across Kenya.",
  icons: {
    icon: "/Phoneplacelg.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${comfortaa.variable} scroll-smooth`}>
      <body className="min-h-screen bg-[#f8faf5] text-[#0f172a] antialiased">
        {children}
      </body>
    </html>
  );
}
