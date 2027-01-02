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
      <p>Supabase Auth uses your email to verify your account and send sign-in and recovery messages. Workspace uses cookies to maintain your session and checks your project assignments before showing private records. The private review site uses Cloudflare Access to verify approved reviewers independently. Your browser stores your appearance preference.</p>
      <h2>Questions about your information</h2>
      <p>Contact <Link href={`mailto:${agencyEmail}`}>{agencyEmail}</Link> with privacy questions.</p>
    </article>
  </Container></AgencyShell>;
}
