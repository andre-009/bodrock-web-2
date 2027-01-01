import Image from "next/image";
import { Link } from "../../components/ui";
import { ThemeControl } from "../../components/home/theme-control";

export function AccessPanel({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <main className="workspace-access">
    <div className="workspace-access-header">
      <Link href="/" className="workspace-brand">
        <Image src="/images/bodrock-symbol.png" alt="" width={38} height={38} />
        Bodrock Workspace
      </Link>
      <ThemeControl />
    </div>
    <section className="workspace-access-panel" aria-labelledby="access-title">
      <h1 id="access-title">{title}</h1>
      <p>{description}</p>
      {children}
    </section>
  </main>;
}
