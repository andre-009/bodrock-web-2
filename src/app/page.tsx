import Image from "next/image";
import { Container, Grid, Link } from "../components/ui";
import { SiteHeader, SiteFooter } from "../components/patterns";
import { ThemeControl } from "../components/home/theme-control";
import { Storefront } from "../components/home/storefront";
import { WorkflowSteps } from "../components/home/workflow";
import { agencyEmail, projects } from "../content/agency";
import { approvedOffers } from "../lib/service-offers";
import "./home.css";

const navigation = [{ label: "Services", href: "#services" }, { label: "Work", href: "#work" }, { label: "Approach", href: "#approach" }, { label: "Contact", href: "#contact" }];

export default function Home() {
  const offers = approvedOffers(process.env.BODROCK_SERVICE_OFFERS);

  return <>
    <a className="home-skip" href="#main">Skip to content</a>
    <div id="top" className="home">
      <Container>
        <div className="home-topbar">
          <SiteHeader brandHref="#top" brand={<span className="home-logo" role="img" aria-label="Bodrock Web Design" />} items={navigation} />
          <ThemeControl />
        </div>
        <main id="main">
          <section className="home-hero" aria-labelledby="hero-title">
            <div className="home-hero-copy">
              <p className="home-overline"><span>Digital agency</span> <span aria-hidden="true">/</span> Design &amp; engineering</p>
              <h1 id="hero-title">Make work<br /><span>flow.</span></h1>
              <p className="home-lead">We design and build websites, online stores, mobile apps and automations that help your business grow.</p>
              <div className="home-actions">
                <Link variant="primary" href="#services">Explore services <span aria-hidden="true">↗</span></Link>
                <Link variant="ghost" href="#work">See our work <span aria-hidden="true">↓</span></Link>
              </div>
            </div>
            <div className="home-hero-art">
              <Image src="/images/workflow-loop.webp" width={1600} height={900} alt="A blue and turquoise glass loop" preload sizes="(min-width: 768px) 53vw, 94vw" />
            </div>
          </section>

          <section id="services" className="home-section" aria-labelledby="services-title">
            <div className="home-section-heading">
              <p className="home-overline"><span>Services</span></p>
              <div><h2 id="services-title">Choose what you need.</h2><p>Start with a defined package or tell us about a project that needs a custom scope.</p></div>
            </div>
            <Storefront offers={offers} />
          </section>

          <section id="approach" className="home-section" aria-labelledby="approach-title">
            <div className="home-section-heading">
              <p className="home-overline"><span>Our approach</span></p>
              <div><h2 id="approach-title">From enquiry to action.</h2><p>See how a lead qualification workflow can connect your website, CRM, and follow-up.</p></div>
            </div>
            <div className="home-workflow">
              <Image src="/images/automation-workflow.webp" width={1599} height={909} alt="Example n8n lead workflow connecting enquiry intake, qualification, Google Sheets, Gmail and Slack" sizes="(min-width: 1024px) 55vw, 94vw" />
              <WorkflowSteps />
            </div>
          </section>

          <section id="work" className="home-section" aria-labelledby="work-title">
            <div className="home-section-heading">
              <p className="home-overline"><span>Selected work</span></p>
              <div><h2 id="work-title">Built for real businesses.</h2></div>
            </div>
            <Grid className="home-work-grid">
              {projects.map(project => <article className="home-project bdl-surface" key={project.name}>
                <div className={"home-project-visual home-project-visual--" + project.accent} aria-hidden="true">
                  <strong>{project.name}</strong>
                </div>
                <div className="home-project-details">
                  <p className="home-meta">{project.category}</p>
                  <h3>{project.name}</h3>
                  <p>{project.description}</p>
                  <div className="home-project-links">
                    <Link href={project.href} aria-label={"Visit " + project.name}>Visit website <span aria-hidden="true">↗</span></Link>
                    {"alternate" in project && <Link href={project.alternate}>Inuka USA <span aria-hidden="true">↗</span></Link>}
                  </div>
                </div>
              </article>)}
            </Grid>
          </section>

          <section id="contact" className="home-contact" aria-labelledby="contact-title">
            <div>
              <p className="home-overline"><span>Start a conversation</span></p>
              <h2 id="contact-title">What’s your<br /><span>next move?</span></h2>
              <p>Show us what you’re working on and where you want to take it.</p>
              <div className="home-actions">
                <Link variant="primary" href="/brief">Start a project <span aria-hidden="true">↗</span></Link>
                <Link variant="ghost" href={"mailto:" + agencyEmail}>Email the studio</Link>
              </div>
            </div>
            <Image src="/images/glass-steps.webp" width={1600} height={900} alt="" sizes="(min-width: 768px) 40vw, 94vw" />
          </section>
        </main>
        <SiteFooter brand="Bodrock Web Design · Your Vision. Our Code." items={[
          { label: "Bodrock Connect", href: "https://bodrock-connect.vercel.app/" },
          { label: "Back to top", href: "#top" },
        ]} />
      </Container>
    </div>
  </>;
}
