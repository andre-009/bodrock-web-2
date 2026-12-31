import Image from "next/image";
import { AgencyShell } from "../components/agency/shell";
import { Projects } from "../components/agency/projects";
import { WorkflowLab } from "../components/home/workflow";
import { Container, Grid, Link } from "../components/ui";
import { agencyEmail } from "../content/agency";

const capabilities = [
  { name: "Web & commerce", description: "Business websites and online stores designed around how customers explore, decide and buy.", href: "/services/corporate-website", type: "web" },
  { name: "Mobile products", description: "App design and development that starts with what people need to get done.", href: "/services/mobile-app", type: "app" },
  { name: "AI automation", description: "Connected workflows that handle repeatable work and give your team control over the decisions.", href: "/services/automation-sprint", type: "automation" },
];

export default function Home() {
  return <AgencyShell>
    <section className="agency-hero" data-theme="dark" aria-labelledby="hero-title">
      <div className="agency-hero-image" aria-hidden="true"><Image src="/images/agency-hero.webp" fill alt="" sizes="100vw" preload /></div>
      <Container className="agency-hero-content">
        <p className="home-overline">Software studio <span aria-hidden="true">/</span> AI automation</p>
        <h1 id="hero-title">Make the complex<br /><span>work beautifully.</span></h1>
        <p className="home-lead">We design and engineer websites, mobile apps, and AI workflows around how your business actually works.</p>
        <div className="home-actions">
          <Link variant="primary" href="/brief">Start a project <span aria-hidden="true">↗</span></Link>
          <Link variant="secondary" href="#approach">Try a workflow <span aria-hidden="true">↓</span></Link>
        </div>
      </Container>
    </section>

    <Container>
      <section id="approach" className="agency-lab" aria-labelledby="lab-title">
        <div className="agency-section-intro">
          <p className="home-overline"><span>Workflow lab</span></p>
          <h2 id="lab-title">See the work in motion.</h2>
          <p>Run a sample enquiry through AI classification, human review and handoff.</p>
        </div>
        <WorkflowLab />
        <Link href="/services/automation-sprint" className="agency-lab-link">Explore AI automation <span aria-hidden="true">↗</span></Link>
      </section>

      <section id="work" className="home-section agency-work" aria-labelledby="work-title">
        <div className="home-section-heading">
          <p className="home-overline"><span>Selected work</span></p>
          <div><h2 id="work-title">From idea to something you can use.</h2></div>
        </div>
        <Projects />
      </section>

      <section id="services" className="home-section" aria-labelledby="services-title">
        <div className="home-section-heading">
          <p className="home-overline"><span>Capabilities</span></p>
          <div><h2 id="services-title">Build it. Connect it. Make it better.</h2>
            <p>Eight years of experience, applied to the product and the processes around it.</p></div>
        </div>
        <Grid className="agency-capabilities">
          {capabilities.map(capability => <article className={"agency-capability bdl-surface agency-capability--" + capability.type} key={capability.name}>
            <div className="agency-capability-art" aria-hidden="true"><i /><i /><i /></div>
            <h3>{capability.name}</h3>
            <p>{capability.description}</p>
            <Link href={capability.href}>Explore {capability.name.toLowerCase()} <span aria-hidden="true">↗</span></Link>
          </article>)}
        </Grid>
        <div className="home-actions"><Link variant="secondary" href="/services">Browse all six services <span aria-hidden="true">↗</span></Link></div>
      </section>

      <section id="contact" className="home-contact agency-contact" aria-labelledby="contact-title">
        <div>
          <p className="home-overline"><span>Work with Bodrock</span></p>
          <h2 id="contact-title">Let’s build what<br /><span>comes next.</span></h2>
          <p>Tell us what you want to build or which process you want to improve.</p>
          <div className="home-actions">
            <Link variant="primary" href="/brief">Start a project <span aria-hidden="true">↗</span></Link>
            <Link variant="ghost" href={"mailto:" + agencyEmail}>Email the studio</Link>
          </div>
        </div>
        <Image src="/images/glass-steps.webp" width={1600} height={900} alt="" sizes="(min-width: 768px) 40vw, 94vw" />
      </section>
    </Container>
  </AgencyShell>;
}
