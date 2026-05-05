import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "DurableFlew Console",
  description: "Fullstack DurableFlew 3.6.0 Console",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body suppressHydrationWarning className="bg-white text-gray-900 antialiased selection:bg-gray-200">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
