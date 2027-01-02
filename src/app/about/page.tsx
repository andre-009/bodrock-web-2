import type { Metadata } from "next";
import Image from "next/image";
import { AgencyShell } from "../../components/agency/shell";
import { Container, Link } from "../../components/ui";

export const metadata: Metadata = { title: "About Bodrock" };

export default function About() {
  return <AgencyShell>
    <Container>
      <header className="agency-page-intro">
        <h1>About Bodrock</h1>
        <p className="home-lead">Bodrock Web Design builds software that people can use and businesses can operate with confidence.</p>
      </header>
      <div className="agency-feature">
        <div className="agency-feature-copy">
          <h2>Andrew Ayeni</h2>
          <p>Founder &amp; Lead Developer</p>
          <p>Andrew leads Bodrock’s work across web applications, digital products and business automation. The studio’s work has grown from websites into software that supports how teams actually operate.</p>
          <Link href="https://bodrock-connect.vercel.app/">Open Andrew’s contact card</Link>
        </div>
        <div className="agency-feature-art">
          <Image src="/images/andrew-ayeni.webp" width={560} height={700} alt="Andrew Ayeni, Founder and Lead Developer of Bodrock Web Design" sizes="(min-width: 768px) 35vw, 90vw" />
        </div>
      </div>
      <section className="agency-page-intro" aria-labelledby="about-mission">
        <h2 id="about-mission">Build for the people who will run it.</h2>
        <p>Our mission is to make complex work easier to understand, manage and improve. We start with what customers and staff need to do, define what delivery means, and make sure the team can operate the result after handover.</p>
        <p>That means clear scope, accessible interfaces, documented integrations and human oversight where an automated decision needs review.</p>
      </section>
      <section className="agency-page-intro" aria-labelledby="about-work">
        <h2 id="about-work">From public websites to private workspaces.</h2>
        <p>Our public work spans community, apparel, nonprofit and professional networking projects. We’re developing Bodrock Workspace to bring project milestones, approvals and invoicing together for clients.</p>
        <div className="home-actions">
          <Link href="/work" variant="secondary">Explore our work</Link>
          <Link href="/brief" variant="primary">Start a project</Link>
        </div>
      </section>
    </Container>
  </AgencyShell>;
}
