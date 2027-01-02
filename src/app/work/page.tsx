import { Arrow } from "@/components/ui/arrow";
import type { Metadata } from "next";
import { AgencyShell } from "../../components/agency/shell";
import { Projects } from "../../components/agency/projects";
import { Container, Link } from "../../components/ui";

export const metadata: Metadata = { title: "Selected work", description: "Selected software and digital projects from Bodrock Web Design." };

export default function Work() {
  return <AgencyShell>
    <Container>
      <header className="agency-page-intro">
        <p className="home-overline"><span>Selected work</span></p>
        <h1>In use.<br /><span>Out in the world.</span></h1>
        <p className="home-lead">Explore Bodrock’s own networking platform and client websites, then open the live projects.</p>
      </header>
      <section aria-label="Projects" className="agency-route-section"><Projects /></section>
      <div className="home-actions"><Link variant="secondary" href="/brief">Discuss your project <Arrow direction="external" /></Link></div>
    </Container>
  </AgencyShell>;
}
