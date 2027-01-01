import type { ReactNode } from "react";
import Image from "next/image";
import { Container, Link } from "../ui";
import { SiteHeader } from "../patterns";
import { agencyEmail } from "../../content/agency";
import { ThemeControl } from "../home/theme-control";

const navigation = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "AI Lab", href: "/#approach" },
  { label: "About", href: "/about" },
];
const headerNavigation = [...navigation, { label: "Start a project", href: "/brief" }];
const contactNavigation = [
  { label: "Email the studio", href: `mailto:${agencyEmail}` },
  { label: "Client Workspace", href: "/#workspace" },
  { label: "Bodrock Connect", href: "https://bodrock-connect.vercel.app/" },
];

export function AgencyShell({ children }: { children: ReactNode }) {
  return <div className="home agency-shell" id="top">
    <a className="home-skip" href="#main">Skip to content</a>
    <div className="agency-header">
      <Container className="studio-topbar">
        <SiteHeader brand={<Image className="studio-symbol" src="/images/bodrock-symbol.png" width={44} height={44} alt="Bodrock Web Design" />} items={headerNavigation} />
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
    <footer className="studio-footer">
      <Container>
        <div className="studio-footer-main">
          <div className="studio-footer-identity">
            <Link href="/" className="studio-footer-brand" aria-label="Bodrock Web Design home">
              <Image className="studio-symbol" src="/images/bodrock-symbol.png" width={44} height={44} alt="" />
              <span>Bodrock<br />Web Design</span>
            </Link>
            <p>Your Vision. Our Code.</p>
          </div>
          <nav aria-label="Explore Bodrock" className="studio-footer-group">
            <h2>Explore</h2>
            <ul>{navigation.map(item => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}</ul>
          </nav>
          <nav aria-label="Connect with Bodrock" className="studio-footer-group">
            <h2>Connect</h2>
            <ul>{contactNavigation.map(item => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}</ul>
          </nav>
        </div>
        <div className="studio-footer-base">
          <small>© {new Date().getUTCFullYear()} Bodrock Web Design</small>
          <Link href="#top">Back to top <span aria-hidden="true">↑</span></Link>
        </div>
      </Container>
    </footer>
  </div>;
}
