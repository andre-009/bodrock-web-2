export const agencyEmail = "hello@bodrockwebdesign.com";

export const services = [
  {
    id: "corporate-website",
    category: "Web & SEO",
    name: "Corporate Website",
    description: "A considered, responsive business website that makes it easy to understand what you offer and get in touch.",
    includes: ["Site structure and visual direction", "Responsive design and development", "Search and launch essentials"],
    symbol: "window",
  },
  {
    id: "ecommerce-development",
    category: "Commerce",
    name: "E-commerce Development",
    description: "An online shop that takes customers from product discovery to a clear, easy checkout.",
    includes: ["Storefront and product page setup", "Checkout and payment integration", "Store handover and launch checklist"],
    symbol: "bag",
  },
  {
    id: "automation-sprint",
    category: "Automation",
    name: "AI Automation Sprint",
    description: "Take a repetitive process off your team’s hands with a workflow that fits the tools you already use.",
    includes: ["Workflow mapping and opportunity review", "A connected workflow with testing", "Documentation and team handover"],
    symbol: "flow",
  },
  {
    id: "mobile-app",
    category: "Mobile apps",
    name: "Mobile App Design & Development",
    description: "Design and build a mobile experience around what your users need to get done.",
    includes: ["User flows and interface design", "Prototype and development scope", "Device testing and release planning"],
    symbol: "mobile",
  },
  {
    id: "website-audit",
    category: "Web & SEO",
    name: "Website Audit",
    description: "Get a clearer picture of where your site loses momentum and which fixes to tackle first.",
    includes: ["Website and usability review", "Performance and accessibility checks", "Prioritised list of improvements"],
    symbol: "audit",
  },
  {
    id: "seo-optimization",
    category: "Web & SEO",
    name: "SEO Optimization",
    description: "Make it easier for search engines to understand the pages your customers need to find.",
    includes: ["Technical search review", "On-page structure and metadata", "Search visibility recommendations"],
    symbol: "search",
  },
  {
    id: "custom-software",
    category: "Software",
    name: "Custom Software Engineering",
    description: "Build applications and internal tools around the work your team needs to do.",
    includes: ["Requirements and architecture", "Application development and testing", "Documentation and handover"],
    symbol: "window",
  },
  {
    id: "digital-products",
    category: "Software",
    name: "Digital Product Development",
    description: "Take a product idea from the first usable prototype to an application customers can use.",
    includes: ["Product discovery", "Prototype and first release", "Release and iteration plan"],
    symbol: "window",
  },
  {
    id: "systems-integration",
    category: "Automation",
    name: "Systems Integration",
    description: "Connect business tools so approved records move reliably and your team can handle exceptions.",
    includes: ["Data mapping and integration design", "API or webhook implementation", "Monitoring and recovery guidance"],
    symbol: "flow",
  },
  {
    id: "technical-support",
    category: "Support",
    name: "Ongoing Technical Support",
    description: "Keep your software dependable after launch with a maintenance plan matched to the system.",
    includes: ["Application and dependency review", "Agreed maintenance schedule", "Issue triage and change records"],
    symbol: "audit",
  },
] as const;

export type Service = (typeof services)[number];
export type ServiceId = Service["id"];
export type Offer = { price: string; checkoutUrl: string };
export type Offers = Partial<Record<ServiceId, Offer>>;

export const projects = [
  { slug: "bodrock-connect", name: "Bodrock Connect", category: "Networking platform", description: "A mobile-first networking experience for sharing a profile, downloading a vCard, and presenting branded online and offline QR codes.", href: "https://bodrock-connect.vercel.app/", accent: "connect", highlights: ["Mobile contact profile", "Share and copy actions", "QR exports and offline vCard"] },
  { slug: "melanin-circle", name: "Melanin Circle", category: "Community platform", description: "A digital home for the Melanin Circle community.", href: "https://melanincircle.com/", accent: "community" },
  { slug: "hitbay-apparels", name: "HitBay Apparels", category: "Apparel website", description: "A web presence for the HitBay Apparels brand.", href: "https://hitbayapparels.com/", accent: "commerce" },
  { slug: "inuka-africa", name: "Inuka Africa", category: "Organisation website", description: "An online home for Inuka Africa and Inuka USA.", href: "https://inuka-africa.org/", alternate: "https://inukausa.org/", accent: "impact" },
] as const;
