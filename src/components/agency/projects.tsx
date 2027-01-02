import { Arrow } from "@/components/ui/arrow";
import Image from "next/image";
import { projects } from "../../content/agency";
import { Grid, Link } from "../ui";

export function Projects() {
  const [feature, ...others] = projects;
  return <>
    <article className="agency-feature bdl-surface">
      <div className="agency-feature-copy">
        <p className="home-overline"><span>{feature.category}</span></p>
        <h3>{feature.name}</h3>
        <p>{feature.description}</p>
        <ul className="agency-feature-highlights">{feature.highlights.map(item => <li key={item}>{item}</li>)}</ul>
        <div className="home-actions">
          <Link variant="secondary" href={"/work/" + feature.slug}>Explore the project <Arrow direction="external" /></Link>
          <Link variant="ghost" href={feature.href}>Open live site</Link>
        </div>
      </div>
      <div className="agency-feature-art">
        <Image src="/images/bodrock-connect-preview.webp" width={900} height={720}
          alt="Bodrock Connect public profile with a Save Contact button and a QR shortcut" sizes="(min-width: 768px) 56vw, 94vw" />
      </div>
    </article>
    <Grid className="home-work-grid agency-project-grid">
      {others.map(project => <article key={project.slug} className={"agency-project bdl-surface agency-project--" + project.accent}>
        <p className="home-meta">{project.category}</p>
        <h3>{project.name}</h3>
        <p>{project.description}</p>
        <Link href={"/work/" + project.slug} aria-label={"Explore " + project.name}>Explore project <Arrow direction="external" /></Link>
      </article>)}
    </Grid>
  </>;
}
