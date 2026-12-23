import type { Metadata } from "next";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/orb.css";
import { DemoProvider } from "@/lib/demo";
import { NavTracker } from "@/lib/navHistory";

export const metadata: Metadata = {
  title: "TALENTnext · Phase 0",
  description: "TALENTnext Phase 0 prototype: Candidate, Talent Agent, and Super Admin portals on one design system.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <DemoProvider><NavTracker />{children}</DemoProvider>
      </body>
    </html>
  );
}
