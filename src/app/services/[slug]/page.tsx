import { Arrow } from "@/components/ui/arrow";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AgencyShell } from "../../../components/agency/shell";
import { Container, Link, Surface } from "../../../components/ui";
import { serviceDetails } from "../../../content/service-details";
import { services, projects } from "../../../content/agency";
import { approvedOffers } from "../../../lib/service-offers";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find(item => item.id === slug);
  return service ? { title: service.name, description: service.description } : {};
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = services.find(item => item.id === slug);
  if (!service) notFound();
  const detail = serviceDetails[service.id];
  const example = projects.find(project => project.slug === detail.example);
  const offer = approvedOffers(process.env.BODROCK_SERVICE_OFFERS, process.env.SITE_ENV)[service.id];

  return <AgencyShell>
    <Container>
      <header className="agency-page-intro">
        <Link href="/services"><Arrow direction="left" /> All services</Link>
        <p className="home-overline"><span>{service.category}</span></p>
        <h1>{service.name}</h1>
        <p className="home-lead">{service.description}</p>
      </header>
      <section className="agency-page-intro" aria-labelledby="service-approach-title">
        <h2 id="service-approach-title">How we approach the work</h2>
        <p>{detail.problem}</p><p>{detail.approach}</p>
        <p>{detail.tools}</p>
        {example && <Link href={`/work/${example.slug}`}>View the {example.name} case study</Link>}
      </section>
      <section className="agency-detail" aria-labelledby="scope-title">
        <Surface className="agency-detail-scope">
          <h2 id="scope-title">What’s included</h2>
          <ul className="home-inclusions">{service.includes.map(item => <li key={item}>{item}</li>)}</ul>
        </Surface>
        <Surface className="agency-detail-action">
          <h2>{offer?.price ?? "Request a quote"}</h2>
          <p>{offer ? "Review the amount and payment details on the hosted checkout page." : "Tell us what you need so we can confirm the scope and pricing with you."}</p>
          <div className="home-actions"><Link variant="primary" href={offer?.checkoutUrl ?? "/brief?service=" + service.id}>
            {offer ? "Continue to checkout" : "Start a project"} <Arrow direction="external" />
          </Link></div>
        </Surface>
      </section>
      {service.id === "automation-sprint" && <section className="home-section agency-automation-example" aria-labelledby="automation-example-title">
        <div className="home-section-heading">
          <p className="home-overline"><span>Workflow example</span></p>
          <div><h2 id="automation-example-title">See the steps behind the handoff.</h2>
            <p>This lead qualification workflow brings together intake, classification, CRM updates, and follow-up.</p></div>
        </div>
        <Image src="/images/automation-workflow.webp" width={1599} height={909}
          alt="n8n workflow connecting an enquiry intake, AI qualification, CRM storage and follow-up"
          sizes="(min-width: 1024px) 75vw, 94vw" />
        <div className="home-actions"><Link variant="secondary" href="/ai-lab">Try an interactive sample <Arrow direction="external" /></Link></div>
      </section>}
    </Container>
  </AgencyShell>;
}
