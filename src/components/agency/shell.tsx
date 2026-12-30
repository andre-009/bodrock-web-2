import type { ReactNode } from "react";
import { Container } from "../ui";
import { SiteFooter, SiteHeader } from "../patterns";
import { ThemeControl } from "../home/theme-control";

const navigation = [
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "Workflow lab", href: "/#approach" },
  { label: "Start a project", href: "/brief" },
];

export function AgencyShell({ children }: { children: ReactNode }) {
  return <div className="home agency-shell" id="top">
    <a className="home-skip" href="#main">Skip to content</a>
    <div className="agency-header">
      <Container>
        <div className="home-topbar">
          <SiteHeader brand={<span className="home-logo" role="img" aria-label="Bodrock Web Design" />} items={navigation} />
          <ThemeControl />
        </div>
      </Container>
    </div>
    <main id="main">{children}</main>
    <Container>
      <SiteFooter brand="Bodrock Web Design · Your Vision. Our Code." items={[
        { label: "Bodrock Connect", href: "https://bodrock-connect.vercel.app/" },
        { label: "Back to top", href: "#top" },
      ]} />
    </Container>
  </div>;
}
