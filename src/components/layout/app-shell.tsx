import type { ReactNode } from "react";
import { ArcadeBackground } from "@/components/layout/arcade-background";
import { Footer } from "@/components/layout/footer";
import { MainNavigation } from "@/components/navigation/main-navigation";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <ArcadeBackground>
      <MainNavigation />
      {children}
      <Footer />
    </ArcadeBackground>
  );
}
