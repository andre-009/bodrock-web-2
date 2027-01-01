import type { Metadata } from "next";
import { AgencyShell } from "../../components/agency/shell";
import { Container, Link } from "../../components/ui";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return <AgencyShell>
    <Container>
      <section className="agency-page-intro" aria-labelledby="about-title">
        <h1 id="about-title">About Bodrock</h1>
        <p className="home-lead">Bodrock Web Design is a software and automation studio led by Andrew Ayeni, Founder &amp; Lead Developer.</p>
        <p className="home-lead">We build websites, commerce platforms, mobile applications and workflows around the way your business works.</p>
        <div className="home-actions">
          <Link href="/work" variant="secondary">Explore our work</Link>
          <Link href="/brief" variant="primary">Start a project <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </Container>
  </AgencyShell>;
}
