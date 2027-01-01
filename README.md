# Bodrock Web Design 2.0

**Your Vision. Our Code.**

A custom Next.js site for Bodrock Web Design, built on BDL 2.0. Phase 1 implements the approved glass homepage, interactive Workflow Lab, selected work, Workspace introduction, a six-service catalog and a project brief.

Quote requests prepare an email draft for the visitor to send. Fixed-price services can open an approved hosted checkout. See [the service catalog and checkout configuration](docs/HOMEPAGE_CONTENT.md).

## Local setup (Node.js 24 / npm)
```bash
nvm use                 # or install Node.js 24 by your normal version manager
npm ci
npm run dev
npm run check
npm exec -- playwright install chromium
npm run test:browser
```

`.env.example` documents nonsecret deployment settings. Copy to `.env.local` when necessary; never commit `.env.local`.

## Canonical documentation
- [Workspace development and testing](docs/WORKSPACE.md).
- [Master specification](docs/MASTER_SPECIFICATION.md) — business, product, technical, creative and QA governance.
- `AGENTS.md` — Codex contract.
- `docs/ARCHITECTURE.md` — product/runtime/repository architecture.
- `docs/DESIGN_SYSTEM.md` — BDL 2.0 system and component governance.
- `src/styles/tokens.css` — actual token values (single source).
- `docs/DEPLOYMENT.md` — environments, risk gates and no-DNS-change requirement.
- `docs/decisions/` — records of locked decisions.

## Repository and release workflow

Work in reviewable feature branches in `andre-009/bodrock-web-2`. Run the full check suite before opening a PR. Existing GitHub Pages and production domains use their own release paths. Follow the separate validation and approval gates in [the deployment policy](docs/DEPLOYMENT.md).
