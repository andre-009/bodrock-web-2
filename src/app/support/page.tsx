import type { Metadata } from "next";
import { AgencyShell } from "../../components/agency/shell";
import { Container, Link } from "../../components/ui";
import { agencyEmail } from "../../content/agency";

export const metadata: Metadata = { title: "Help and support" };

export default function Support() {
  return <AgencyShell><Container>
    <header className="agency-page-intro">
      <h1>Help and support</h1>
      <p className="home-lead">Get help signing in to Workspace or managing an existing project.</p>
      <div className="home-actions">
        <Link href="/workspace/login" variant="primary">Workspace sign-in</Link>
        <Link href={`mailto:${agencyEmail}?subject=Bodrock%20Workspace%20support`} variant="secondary">Email support</Link>
      </div>
      <p>Use your Bodrock account to access assigned projects. Staging also requires separate Cloudflare approval.</p>
      <p><Link href="/workspace/verify">Resend a verification code</Link> or use “Forgot your password?” on the sign-in page.</p>
    </header>
  </Container></AgencyShell>;
}
