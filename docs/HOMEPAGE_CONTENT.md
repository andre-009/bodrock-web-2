# Agency homepage and storefront

The homepage uses the glass loop, glass steps and workflow image from the Bodrock 2027 automation concept published on GitHub Pages. The company portfolio contains the previously approved Melanin Circle, HitBay Apparels and Inuka projects. The site uses Bodrock’s public business inbox and links to the current Bodrock Connect profile.

## Service sales

The draft catalog defines Corporate Website, E-commerce Development, AI Automation Sprint, Mobile App Design & Development, Website Audit and SEO Optimization in `src/content/agency.ts`. Each package has a review dialog and proceeds to a project brief when it has no approved checkout offer. The brief prepares a mail draft on the visitor’s device, and the visitor sends it from their email app.

For each fixed-price service the owner approves, create a hosted payment link in the authorised provider dashboard and set `BODROCK_SERVICE_OFFERS` in that deployment environment before rebuilding. The configuration is a JSON object keyed by service ID. Each value has a positive numeric `amount` in the currency’s major units, a three-letter `currency` code, and an HTTPS `checkoutUrl`. Supported service IDs are `corporate-website`, `ecommerce-development`, `automation-sprint`, `mobile-app`, `website-audit`, and `seo-optimization`. Stripe, Paystack and Flutterwave hosted checkout hosts are supported. Confirm that the provider link charges the same amount and currency and covers the agreed scope and terms. The payment provider owns the payment step. This site does not collect payment credentials or record orders.

The default uses quote requests because payment details have not been configured. Before going live with payments, verify an approved sandbox transaction through the actual provider, define how paid orders are handed off to Bodrock, and add approved commercial and privacy terms.
