import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProspectPilot — AI Customer Discovery & Lead Generation",
  description:
    "Autonomous Claude-powered customer discovery across Reddit and X using isolated cloud browser sessions, lead scoring, and personalized outreach.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#F5F8FF] text-[#0F1B3D] font-sans selection:bg-[#E8EFFF] selection:text-[#1D4ED8]">
        {children}
      </body>
    </html>
  );
}
