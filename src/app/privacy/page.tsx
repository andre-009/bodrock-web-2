import type { Metadata } from "next";
import { AgencyShell } from "../../components/agency/shell";
import { Container, Link } from "../../components/ui";
import { agencyEmail } from "../../content/agency";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return <AgencyShell><Container>
    <article className="agency-page-intro">
      <h1>Privacy</h1>
      <p className="home-lead">How this website handles your project enquiries and Workspace information.</p>
      <h2>Project enquiries</h2>
      <p>The project brief prepares an email in your mail app. When you send it, Bodrock receives the details you include and uses them to respond to your enquiry.</p>
      <h2>Workspace access</h2>
      <p>Workspace uses sign-in cookies to keep you signed in and restrict access to your account and projects. The private review site also uses Cloudflare Access to verify approved reviewers. Your browser stores your light or dark mode preference.</p>
      <h2>Questions about your information</h2>
      <p>Contact <Link href={`mailto:${agencyEmail}`}>{agencyEmail}</Link> with privacy questions.</p>
    </article>
  </Container></AgencyShell>;
}
