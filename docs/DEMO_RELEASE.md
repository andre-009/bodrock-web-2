# Bodrock 2027 demo release

The approved “Make work flow” demo is live through GitHub Pages at https://andre-009.github.io/bodrock-web-2/. Its source is `preview-2027-automation:/docs`. The initial verified snapshot was commit `3fe23fc6181cbda70ae743809642c1292cebb22c`. The initial served HTML matched SHA-256 `c56926ec53c8ada47591c422754c48bfa318e7637813d1e62ae811c98f6228e1`. Leave the Pages source in place as an independent release and fallback.

## Isolated build

`release/demo-2027` preserves that demo and packages only `docs/index.html`. It uses the approved blue-and-turquoise logo in both placements and retains the artwork and interactive evidence tabs. The recorded workflow uses sample data. The enquiry form simulates its result locally and the deployment policy blocks form submissions and network connections. The demo is public by intent and requests exclusion from search indexes.

```sh
node scripts/build-demo.mjs
node --test scripts/demo-release.test.mjs
```

The artifact is `demo-dist/index.html`. It has no Next.js, WordPress, database, or secret dependency. Next.js development stays separate from the published static demo.

## Vercel setup and release control

1. Confirm a commercially eligible team and approve any plan costs. Create the dedicated project `bodrock-2-demo` on the approved team. Keep Bodrock Connect in its existing project. Configure Other, repository root, the checked-in build settings, and no environment variables or custom domains. Use a manual deployment from the release branch instead of importing a live branch with automatic deployment. Git-triggered deployments are also disabled in the project configuration.
2. Check that `Public demo release checks / validate-demo` passes for the full candidate SHA. Deploy the exact checked-out branch revision as a preview. Verify the preview response, headers, artifact, links, mobile layouts, keyboard interactions and form isolation. Use a provider share link for protected review when necessary.
3. Keep the tested preview, original Pages URL and all artifact hashes in the release record. If a stable Vercel alias is needed, stage that exact revision as a production build without assigning aliases, verify its immutable URL, then require explicit release authorization before promoting. Keep custom domains detached until their separately approved cutover.
4. Roll back by restoring the previous healthy Vercel production deployment/alias after authorization. If this is the first Vercel deployment, GitHub Pages remains the established public demo. Test HTTPS, HTML digest, mobile navigation and demo behavior after rollback. An application rollback and a DNS rollback are separate operations.

## Development separation

| Environment | Release boundary |
| --- | --- |
| Public demo | Only approved SHA on `release/demo-2027` may be promoted. |
| Bodrock public Next.js website | Separate Vercel project for app previews when approved. Review PR builds with indexing disabled and no production data. |
| Bodrock Workspace | Separate protected app preview and authentication environment. |
| AI Lab | Separate sandbox, using labelled synthetic data and no live integrations by default. |
| Service marketplace | Isolated preview and payment sandbox. No production credentials or checkout during demo builds. |
| Backend APIs and future integrations | Separate private API environments and credentials. No shared demo services. |

Require the relevant CI statuses, protected release branches or equivalent repository rules, recorded candidate and prior-release URLs, and explicit production approval. Until remote rules are confirmed, treat designations here as workflow policy and use manual deployment only. No unfinished environment is a source for the public demo artifact.
