import { Arrow } from "@/components/ui/arrow";
import type { Metadata } from "next";
import Image from "next/image";
import { AgencyShell } from "../../components/agency/shell";
import { Storefront } from "../../components/home/storefront";
import { Container, Link } from "../../components/ui";
import { approvedOffers } from "../../lib/service-offers";

export const metadata: Metadata = { title: "Services", description: "Explore Bodrock’s software, web, commerce, SEO and AI automation services." };

export default function Services() {
  return <AgencyShell>
    <Container>
      <header className="agency-services-intro">
        <div className="agency-page-intro">
          <p className="home-overline"><span>Services</span></p>
          <h1>Find the right<br /><span>starting point.</span></h1>
          <p className="home-lead">Compare what’s included, then choose a package or bring us a custom brief.</p>
        </div>
        <Image className="agency-services-art" src="/images/workflow-loop.webp" width={1600} height={900} alt=""
          sizes="(min-width: 768px) 47vw, 94vw" />
      </header>
      <section aria-label="Service packages" className="agency-route-section">
        <Storefront offers={approvedOffers(process.env.BODROCK_SERVICE_OFFERS, process.env.SITE_ENV)} />
      </section>
      <div className="home-actions"><Link variant="secondary" href="/brief">Discuss a custom project <Arrow direction="external" /></Link></div>
    </Container>
  </AgencyShell>;
}
