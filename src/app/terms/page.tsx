import type { Metadata } from "next";
import { AgencyShell } from "../../components/agency/shell";
import { Container, Link } from "../../components/ui";

export const metadata: Metadata = { title: "Terms of use" };

export default function Terms() {
  return <AgencyShell><Container>
    <header className="agency-page-intro">
      <h1>Terms of use</h1>
      <p className="home-lead">These terms cover use of the Bodrock website and Workspace.</p>
      <p>Keep your sign-in details private. Use Workspace only for projects Bodrock has authorised you to access. Contact support if you suspect someone has accessed your account.</p>
      <p>Use fictional information when reviewing the staging environment. Project scope, invoices and deliverables are governed by the applicable project agreement.</p>
      <p>See our <Link href="/privacy">privacy notice</Link> or <Link href="/support">contact support</Link> for help.</p>
    </header>
  </Container></AgencyShell>;
}
