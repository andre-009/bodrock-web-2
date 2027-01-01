# Agency homepage and storefront

The studio homepage uses original, compressed glass artwork and a real screenshot of the Bodrock Connect profile. The services pages retain the glass-loop and workflow imagery from the published 2027 concept. The interactive workflow lab demonstrates deterministic sample states in the browser. It does not call an AI service, store enquiries, or send messages. The company portfolio contains the previously approved Bodrock Connect, Melanin Circle, HitBay Apparels and Inuka projects. The site uses Bodrock’s public business inbox and links to the current Bodrock Connect profile.

## Service sales

The draft catalog defines Corporate Website, E-commerce Development, AI Automation Sprint, Mobile App Design & Development, Website Audit and SEO Optimization in `src/content/agency.ts`. Each package has a review dialog and proceeds to a project brief when it has no approved checkout offer. The brief prepares a mail draft on the visitor’s device, and the visitor sends it from their email app.

For each fixed-price service the owner approves, create a hosted payment link in the authorised provider dashboard and set `BODROCK_SERVICE_OFFERS` in the authorized `SITE_ENV=production` environment before rebuilding. The service catalog and detail pages suppress checkout offers in development and previews, even if offer configuration is present. The configuration is a JSON object keyed by service ID. Each value has a positive numeric `amount` in the currency’s major units, a three-letter `currency` code, and an HTTPS `checkoutUrl`. Supported service IDs are `corporate-website`, `ecommerce-development`, `automation-sprint`, `mobile-app`, `website-audit`, and `seo-optimization`. Stripe, Paystack and Flutterwave hosted checkout hosts are supported. Confirm that the provider link charges the same amount and currency and covers the agreed scope and terms. The payment provider owns the payment step. This site does not collect payment credentials or record orders.

The default uses quote requests because payment details have not been configured. Before going live with payments, verify an approved sandbox transaction through the actual provider, define how paid orders are handed off to Bodrock, and add approved commercial and privacy terms.

## Studio direction

The home route opens with the studio’s positioning, then lets visitors try a workflow before showing completed work and services. The lab includes a human review step before the simulated handoff. The detailed service routes explain scope and provide the appropriate quote or approved checkout action. Work pages link out to the real projects and avoid unsupported performance claims.

The headline artwork is decorative and served as WebP. Motion enhances the opening and workflow status while honoring reduced-motion preferences. The home, work and service content is server-rendered, with client code limited to the theme, navigation, storefront and workflow interactions.
