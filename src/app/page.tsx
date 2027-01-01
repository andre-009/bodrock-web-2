import Image from "next/image";
import { AgencyShell } from "../components/agency/shell";
import { SelectedWork } from "../components/agency/selected-work";
import { WorkspaceIntro } from "../components/agency/workspace-intro";
import { WorkflowLab } from "../components/home/workflow";
import { Container, Link } from "../components/ui";
import "./studio.css";

export default function Home() {
  return <AgencyShell>
    <Container className="studio-flow">
      <section className="studio-hero" aria-labelledby="hero-title">
        <div className="studio-hero-copy">
          <h1 id="hero-title">Make the complex work beautifully.</h1>
          <p>Software engineering. Intelligent automation. Exceptional digital experiences.</p>
          <div className="studio-actions">
            <Link variant="primary" href="/brief">Start a project <span aria-hidden="true">→</span></Link>
            <Link variant="secondary" href="#work">Explore our work</Link>
          </div>
        </div>
        <div className="studio-hero-art">
          <Image src="/images/studio-glass.webp" alt="" width={1200} height={608} sizes="(min-width: 66rem) 50vw, (min-width: 48rem) 48vw, 90vw" preload />
        </div>
      </section>
      <section id="approach" className="studio-lab" aria-labelledby="lab-title">
        <WorkflowLab />
      </section>
      <SelectedWork />
      <WorkspaceIntro />
      <section id="contact" className="studio-contact" aria-labelledby="contact-title">
        <div>
          <h2 id="contact-title">Ready to build together?</h2>
          <p>Tell us about your goals and we’ll be in touch.</p>
        </div>
        <Link variant="primary" href="/brief">Start a project <span aria-hidden="true">→</span></Link>
      </section>
    </Container>
  </AgencyShell>;
}
