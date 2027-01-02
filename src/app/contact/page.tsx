import type { Metadata } from "next";
import { AgencyShell } from "../../components/agency/shell";
import { Container, Link } from "../../components/ui";
import { agencyEmail } from "../../content/agency";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return <AgencyShell><Container>
    <header className="agency-page-intro">
      <h1>Contact Bodrock</h1>
      <p className="home-lead">Tell us what you need to build, improve or automate.</p>
      <div className="home-actions">
        <Link variant="primary" href="/brief">Start a project</Link>
        <Link variant="secondary" href={`mailto:${agencyEmail}`}>{agencyEmail}</Link>
      </div>
      <p>Already working with Bodrock? <Link href="/workspace">Open Workspace</Link>.</p>
    </header>
  </Container></AgencyShell>;
}
