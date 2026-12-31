import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AgencyShell } from "../../../components/agency/shell";
import { Container, Link } from "../../../components/ui";
import { projects } from "../../../content/agency";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find(item => item.slug === slug);
  return project ? { title: project.name, description: project.description } : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = projects.find(item => item.slug === slug);
  if (!project) notFound();

  return <AgencyShell>
    <Container>
      <header className="agency-page-intro">
        <Link href="/work">← Selected work</Link>
        <p className="home-overline"><span>{project.category}</span></p>
        <h1>{project.name}</h1>
        <p className="home-lead">{project.description}</p>
        <div className="home-actions">
          <Link variant="primary" href={project.href}>Open live project <span aria-hidden="true">↗</span></Link>
          {"alternate" in project && <Link variant="secondary" href={project.alternate}>Open Inuka USA <span aria-hidden="true">↗</span></Link>}
        </div>
      </header>
      {"highlights" in project &&
        <article className="agency-feature bdl-surface">
          <div className="agency-feature-copy">
            <h2>Explore the experience</h2>
            <ul className="agency-feature-highlights">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>
          </div>
          <div className="agency-feature-art">
            <Image src="/images/bodrock-connect-preview.webp" width={900} height={720} alt="Bodrock Connect profile with Save Contact and QR shortcuts" sizes="(min-width: 768px) 56vw, 94vw" />
          </div>
        </article>}
      <div className="home-actions"><Link variant="secondary" href="/brief">Talk about a project <span aria-hidden="true">↗</span></Link></div>
    </Container>
  </AgencyShell>;
}
