import type { Metadata } from "next";
import "./globals.css";
import { KhombisaProvider } from "@/components/khombisa-provider";
import { HRShell } from "@/components/hr-shell";
import { KhombisaWelcomeDialog } from "@/components/khombisa-welcome-dialog";
import { KhombisaTourEngine } from "@/components/khombisa-tour-engine";
import { KhombisaHelpWidget } from "@/components/khombisa-help-widget";
import { KhombisaCompletionCard } from "@/components/khombisa-completion-card";
import { KhombisaToast } from "@/components/khombisa-toast";

export const metadata: Metadata = {
  title: "Demo HR — Guided by Khombisa",
  description:
    "Clickable demo of Khombisa, a Digital Adoption Platform guiding users live inside Demo HR.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <KhombisaProvider>
          <HRShell>{children}</HRShell>
          {/* Khombisa Digital Adoption Layer (distinct overlay above Demo HR) */}
          <KhombisaWelcomeDialog />
          <KhombisaTourEngine />
          <KhombisaCompletionCard />
          <KhombisaHelpWidget />
          <KhombisaToast />
        </KhombisaProvider>
      </body>
    </html>
  );
}
