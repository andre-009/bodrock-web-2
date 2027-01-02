import { Arrow } from "@/components/ui/arrow";
import Image from "next/image";
import { Link } from "../ui";
import { projects } from "../../content/agency";

const featured = [
  { slug: "bodrock-connect", image: "/images/bodrock-connect-preview.webp" },
  { slug: "inuka-africa", image: "/images/inuka-africa-preview.webp" },
  { slug: "melanin-circle", image: "/images/melanin-circle-preview.webp" },
] as const;

export function SelectedWork() {
  return <section id="work" className="studio-work" aria-labelledby="work-title">
    <div className="studio-section-heading">
      <h2 id="work-title">Selected work</h2>
      <Link href="/work">View all work <Arrow /></Link>
    </div>
    <ul className="studio-projects">
      {featured.map(({ slug, image }) => {
        const project = projects.find(item => item.slug === slug)!;
        return <li key={slug}>
          <Link href={`/work/${slug}`} className="studio-project-link">
            <div className="studio-project-art">
              <Image src={image} fill alt="" sizes="(min-width: 48rem) 30vw, 90vw" />
            </div>
            <span className="studio-project-title">{project.name} <Arrow direction="external" /></span>
          </Link>
        </li>;
      })}
    </ul>
  </section>;
}
