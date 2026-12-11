import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: {
    default: "Postkvant kalit taqsimlash — interaktiv dissertatsiya",
    template: "%s · Postkvant KEM",
  },
  description:
    "Postkvant kalit taqsimlash algoritmlarining samaradorligi va xavfsizligini tadqiq etish: magistrlik dissertatsiyasining boblari animatsiyalar, grafiklar va interaktiv misollar bilan.",
};

export const viewport: Viewport = {
  themeColor: "#0a0e1a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${inter.variable} ${mono.variable} antialiased`}>
      <body className="bg-quantum min-h-screen">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
