"use client";

import { Arrow } from "@/components/ui/arrow";
import { useRef, useState } from "react";
import { services, type Service, type Offers } from "../../content/agency";
import { Dialog } from "../patterns";
import { Button, Grid, Icon, Link, Surface } from "../ui";

const categories = ["All services", "Web & SEO", "Commerce", "Automation", "Mobile apps", "Software", "Support"] as const;
type Category = (typeof categories)[number];

function ServiceIcon({ symbol }: { symbol: Service["symbol"] }) {
  return <Icon className="home-service-icon"><svg viewBox="0 0 24 24" width="24" height="24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {symbol === "window" && <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18m-13 5-2 2 2 2m8-4 2 2-2 2" /></>}
    {symbol === "bag" && <><path d="M5 8h14l2 12H3L5 8Z" /><path d="M9 10V6a3 3 0 0 1 6 0v4" /></>}
    {symbol === "mobile" && <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M10 5h4m-3 14h2" /></>}
    {symbol === "audit" && <><path d="M8 4H5v17h14V4h-3" /><rect x="8" y="2" width="8" height="4" rx="1" /><path d="m8 14 3 3 5-6" /></>}
    {symbol === "search" && <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>}
    {symbol === "flow" && <><rect x="3" y="3" width="6" height="6" rx="1" /><rect x="15" y="15" width="6" height="6" rx="1" /><path d="M9 6h6a3 3 0 0 1 3 3v6M6 9v6a3 3 0 0 0 3 3h6" /></>}
  </svg></Icon>;
}

export function Storefront({ offers }: { offers: Offers }) {
  const [category, setCategory] = useState<Category>("All services");
  const [selected, setSelected] = useState<Service | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selection = selected ? offers[selected.id] : undefined;
  const visible = services.filter(service => category === "All services" || category === service.category);

  function close() {
    setSelected(null);
    requestAnimationFrame(() => trigger.current?.focus());
  }

  return <>
    <div className="home-filters" role="group" aria-label="Filter services">
      {categories.map(item => <Button key={item} variant={category === item ? "secondary" : "ghost"}
        aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</Button>)}
    </div>
    <Grid className="home-store-grid">
      {visible.map(service => <Surface key={service.id} className="home-offer">
        <ServiceIcon symbol={service.symbol} />
        <p className="home-meta">{service.category}</p>
        <h3>{service.name}</h3>
        <p>{service.description}</p>
        <ul className="home-inclusions">{service.includes.map(item => <li key={item}>{item}</li>)}</ul>
        <div className="home-offer-footer">
          <span>{offers[service.id]?.price ?? "Custom quote"}</span>
          <Button variant="secondary" aria-haspopup="dialog" aria-label={"View package: " + service.name} onClick={event => {
            trigger.current = event.currentTarget;
            setSelected(service);
          }}>View package <Arrow direction="external" /></Button>
        </div>
      </Surface>)}
    </Grid>
    <Dialog open={selected !== null} onClose={close} title={selected?.name ?? "Service package"}>
      {selected && <>
        <p className="home-dialog-copy">{selected.description}</p>
        <ul className="home-inclusions">{selected.includes.map(item => <li key={item}>{item}</li>)}</ul>
        {selection && <p className="home-dialog-price">{selection.price}</p>}
        <div className="home-actions">
          {selection
            ? <Link variant="primary" href={selection.checkoutUrl}>Continue to checkout <Arrow direction="external" /></Link>
            : <Link variant="primary" href={"/brief?service=" + selected.id}>Request a quote <Arrow direction="external" /></Link>}
          <Link variant="ghost" href={"/services/" + selected.id}>Service details</Link>
        </div>
      </>}
    </Dialog>
  </>;
}
