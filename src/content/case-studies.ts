type CaseStudy = {
  background: string;
  goal: string;
  scope: string[];
  strategy?: string;
  technology?: string[];
  screenshots?: boolean;
  outcome: string;
};

export const caseStudies: Record<string, CaseStudy> = {
  "bodrock-connect": {
    background: "Bodrock built Connect for Andrew Ayeni’s professional networking. People can open the profile from a QR code and save his contact details on their phone.",
    goal: "Make it possible to move from a brief introduction to a saved contact without typing a phone number or email address.",
    scope: ["Mobile-first digital profile", "A downloadable vCard", "Profile sharing and link copying", "Online and offline QR formats"],
    strategy: "Put saving a contact and sharing the profile ahead of the portfolio. Provide an offline contact QR for situations where mobile reception is unreliable.",
    technology: ["React", "TypeScript", "Vite"],
    screenshots: true,
    outcome: "The published profile gives visitors direct access to the contact card and networking links.",
  },
  "melanin-circle": {
    background: "Melanin Circle is a community platform featured in Bodrock’s completed portfolio.",
    goal: "Give prospective members one place to understand its purpose, values and community pillars.",
    scope: ["Public community platform", "Community values and pillars"],
    technology: ["WordPress", "Elementor"],
    screenshots: true,
    outcome: "Visitors can read about the community and its pillars on its public website.",
  },
  "hitbay-apparels": {
    background: "HitBay Apparels is an apparel brand in Bodrock’s completed portfolio.",
    goal: "Give customers an official online destination for the brand.",
    scope: ["Public apparel website"],
    outcome: "The live site is currently unavailable.",
  },
  "inuka-africa": {
    background: "Bodrock’s portfolio includes public websites for Inuka Africa and Inuka USA.",
    goal: "Give Inuka’s health, agriculture and community initiatives a public home and distinguish the work of its US organisation.",
    scope: ["Inuka Africa website", "Inuka USA website", "Mission and programme pages"],
    technology: ["WordPress", "Elementor"],
    screenshots: true,
    outcome: "Visitors can find programme information and giving options through the two distinct public websites.",
  },
};
