import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Zynn0x Market — Roblox creator resources",
    template: "%s · Zynn0x Market",
  },
  description: "Discover scripts, systems, tools, and assets made for Roblox creators.",
  applicationName: "Zynn0x Market",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen overflow-hidden">
          <SiteHeader />
          <main className="relative">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
