import type { Metadata } from "next";
import { BriefForm } from "../../components/home/brief-form";
import { Container, Link, Surface } from "../../components/ui";
import { agencyEmail, services } from "../../content/agency";
import "../home.css";

export const metadata: Metadata = { title: "Project brief", description: "Tell Bodrock Web Design about your next project." };

export default async function Brief({ searchParams }: { searchParams: Promise<{ service?: string | string[] }> }) {
  const params = await searchParams;
  const service = services.find(item => item.id === params.service);

  return <main className="home home-brief">
    <Container>
      <Link href="/#contact">← Back to Bodrock</Link>
      <section aria-labelledby="brief-title" className="home-brief-layout">
        <div>
          <p className="home-overline"><span>Project brief</span></p>
          <h1 id="brief-title">Tell us what<br /><span>you need.</span></h1>
          <p className="home-lead">Fill in the basics and prepare an email draft for the Bodrock team.</p>
          <Link href={"mailto:" + agencyEmail}>{agencyEmail}</Link>
        </div>
        <Surface><BriefForm initialService={service?.id} /></Surface>
      </section>
    </Container>
  </main>;
}
