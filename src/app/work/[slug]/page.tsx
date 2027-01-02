import { Arrow } from "@/components/ui/arrow";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AgencyShell } from "../../../components/agency/shell";
import { Container, Link } from "../../../components/ui";
import { caseStudies } from "../../../content/case-studies";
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

  const story = caseStudies[project.slug];

  return <AgencyShell>
    <Container>
      <header className="agency-page-intro">
        <Link href="/work"><Arrow direction="left" /> Selected work</Link>
        <p className="home-overline"><span>{project.category}</span></p>
        <h1>{project.name}</h1>
        <p className="home-lead">{project.description}</p>
        <div className="home-actions">
          {project.slug !== "hitbay-apparels" && <Link variant="primary" href={project.href}>Open live project <Arrow direction="external" /></Link>}
          {"alternate" in project && <Link variant="secondary" href={project.alternate}>Open Inuka USA <Arrow direction="external" /></Link>}
        </div>
      </header>
      {story && <>
        <section className="agency-page-intro" aria-labelledby="case-context">
          <h2 id="case-context">The project</h2>
          <p>{story.background}</p>
          <p>{story.goal}</p>
        </section>
        {story.screenshots && <section className="agency-route-section" aria-labelledby="case-product-title">
          <h2 id="case-product-title">The published experience</h2>
          <div className="agency-case-screens">
            <figure>
              <Image src={"/images/case-studies/" + project.slug + "-desktop.webp"} width={1440} height={900}
                alt={project.name + " public homepage in a desktop browser"} sizes="(min-width: 768px) 65vw, 90vw" />
              <figcaption>Desktop</figcaption>
            </figure>
            <figure>
              <Image src={"/images/case-studies/" + project.slug + "-mobile.webp"} width={390} height={844}
                alt={project.name + " public homepage in a mobile viewport"} sizes="(min-width: 768px) 24vw, 85vw" />
              <figcaption>Mobile</figcaption>
            </figure>
          </div>
        </section>}
        <section className="agency-page-intro" aria-labelledby="case-scope">
          <h2 id="case-scope">What Bodrock delivered</h2>
          {story.strategy && <p>{story.strategy}</p>}
          <ul className="agency-feature-highlights">{story.scope.map(item => <li key={item}>{item}</li>)}</ul>
          {story.technology && <p>Built with {story.technology.join(", ")}.</p>}
          <h3>Outcome</h3>
          <p>{story.outcome}</p>
        </section>
      </>}
      <div className="home-actions"><Link variant="secondary" href="/brief">Talk about a project <Arrow direction="external" /></Link></div>
    </Container>
  </AgencyShell>;
}
