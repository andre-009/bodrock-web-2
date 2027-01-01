import type { ReactNode } from "react";
import Image from "next/image";
import { Container, Link } from "../ui";
import { SiteFooter, SiteHeader } from "../patterns";
import { ThemeControl } from "../home/theme-control";

const navigation = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "AI Lab", href: "/#approach" },
  { label: "About", href: "/about" },
  { label: "Start a project", href: "/brief" },
];

export function AgencyShell({ children }: { children: ReactNode }) {
  return <div className="home agency-shell" id="top">
    <a className="home-skip" href="#main">Skip to content</a>
    <div className="agency-header">
      <Container className="studio-topbar">
        <SiteHeader brand={<Image className="studio-symbol" src="/images/bodrock-symbol.png" width={44} height={44} alt="Bodrock Web Design" />} items={navigation} />
        <div className="studio-header-actions">
          <Link href="/#workspace" className="studio-workspace-link">
            <span className="studio-lock" aria-hidden="true" />
            <span>Workspace</span>
          </Link>
          <ThemeControl />
          <Link href="/brief" variant="primary" className="studio-header-brief">Start a project</Link>
        </div>
      </Container>
    </div>
    <main id="main">{children}</main>
    <Container>
      <SiteFooter brand="Bodrock Web Design · Your Vision. Our Code." items={[
        { label: "Bodrock Connect", href: "https://bodrock-connect.vercel.app/" },
        { label: "Email Bodrock", href: "mailto:hello@bodrockwebdesign.com" },
        { label: "Back to top", href: "#top" },
      ]} />
    </Container>
  </div>;
}
