import type { Metadata } from "next";
import { AgencyShell } from "../../components/agency/shell";
import { WorkflowLab } from "../../components/home/workflow";
import { Container, Link } from "../../components/ui";
import "../studio.css";

export const metadata: Metadata = { title: "AI Lab", description: "Explore how Bodrock designs and tests business automation." };

export default function AiLab() {
  return <AgencyShell>
    <Container className="studio-flow">
      <header className="agency-page-intro">
        <h1>AI Lab</h1>
        <p className="home-lead">Turn repeated decisions into workflows your team can trust.</p>
        <Link variant="primary" href="/brief?service=automation-sprint">Start an automation project</Link>
      </header>
      <section id="approach" className="studio-lab" aria-labelledby="lab-title"><WorkflowLab /></section>
      <section className="agency-page-intro" aria-labelledby="lab-use-cases">
        <h2 id="lab-use-cases">Where automation helps</h2>
        <dl>
          <dt>Route incoming enquiries</dt><dd>Collect essential details, flag gaps and let a person review the handoff.</dd>
          <dt>Connect business systems</dt><dd>Transfer approved records between tools and track which transfers need attention.</dd>
          <dt>Keep projects moving</dt><dd>Use deadlines and review events to remind the right person at the right time.</dd>
        </dl>
        <p>The workflow above is a simulation. It uses sample data and does not connect to live systems.</p>
        <Link href="/services/automation-sprint">Explore AI automation services</Link>
      </section>
    </Container>
  </AgencyShell>;
}
