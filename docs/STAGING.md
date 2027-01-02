# Private Workspace staging

Staging runs the full Next.js application from PR #10 on the dedicated `staging/bodrock-workspace` release branch. It uses a separate Cloudflare Worker named `bodrock-web-2` and a dedicated Supabase project. The maintenance site, Bodrock Connect, DNS and email have independent release paths.

The current private review URL is [Bodrock Workspace](https://bodrock-web-2.ayeniandre.workers.dev/workspace/login). Phase Three is deployed, the Worker-wide email allow-list is active, and anonymous requests to the application and a direct asset were verified to receive the Access challenge. The dedicated Supabase schema is migrated. Workspace administrator and client accounts are awaiting provisioning. First deployment was manual through scoped Cloudflare OAuth. GitHub deployment protections are pending and automated release remains disabled.

## Connect Cloudflare

1. Open **Workers & Pages** in the intended Cloudflare account. Set up an account `workers.dev` subdomain if the account lacks one. Open **Zero Trust** and complete the Free setup if necessary. Keep any existing subdomain and DNS settings.
2. In **My Profile → API Tokens → Create Token → Create Custom Token**, grant **Account → Workers Scripts → Edit** and **Account → Access: Apps and Policies → Edit**. Include only the chosen account. Use a short expiration for this commissioning token. Do not grant Zone or DNS permissions.
3. Supply the commissioning token as a personal **Network secret** called `CLOUDFLARE_API_TOKEN` in Codex Cloud, scoped to `api.cloudflare.com`. Attach it under **Settings → Codex Cloud → Environments → HTTP secrets** on a configurable environment. Keep the token in the vault and out of Git, logs and chat. Share only the account ID and the two exact authorized email addresses.
4. Revoke the commissioning token after setup. For CI, use a separate token with **Workers Scripts → Edit** and **Access: Apps and Policies → Read** scoped to the same account. Store it in the GitHub environment secret below.

## Commission the Worker

1. Build and test with Node 24, `npm ci`, `npm run check`, `SITE_ENV=staging npm run build:workers` and `npm run check:workers`. Verify server execution under Wrangler separately from the normal Next.js browser test.
2. Create the dedicated Worker with `workers_dev` and `preview_urls` disabled for initial provisioning. For first-time provisioning, use a configuration with both routes disabled. If using Workers Builds, set the existing Worker's **Settings → Build → Branch control → Production branch** to `staging/bodrock-workspace` and turn off **Enable Preview Builds**. Use `npm run build:workers` and `npx wrangler deploy` as the build and deploy commands. If the log shows `wrangler preview`, Cloudflare has classified the commit as a preview rather than deploying it to this Worker. Do not attach any custom domains or routes.
3. In **Workers & Pages → bodrock-web-2 → Access**, protect **All traffic**. Select a single Allow policy with the two exact authorized email addresses and an identity provider that verifies it, such as Cloudflare One-time PIN. Never use an entire email domain, allow everyone, or set a bypass. Disable version and branch preview URLs. The Worker additionally verifies the signed Access application token before serving each route or asset.
4. Confirm the exact Supabase project reference and that it belongs exclusively to Bodrock 2.0 staging. Use [the Workspace setup](WORKSPACE.md) to apply the migration, verify private Storage, turn off public signup and provision the owner. Set the Auth Site URL and exact redirect allow-list to the stable `workers.dev` origin and the Workspace callbacks. Use fictional data and a separate fictional client login behind the same owner-only Cloudflare session. Keep the client credentials private. Supabase's default hosted email service may restrict recipients to team members, so verify invitations and recovery before relying on them.
5. Put `WORKSPACE_SUPABASE_URL`, `WORKSPACE_SUPABASE_PUBLISHABLE_KEY`, `WORKSPACE_SUPABASE_SECRET_KEY`, `BODROCK_STAGING_OWNER_EMAILS` and `WORKSPACE_SITE_URL` in the Worker secret store. Set `BODROCK_ACCESS_ISSUER` to the Access team HTTPS origin and `BODROCK_ACCESS_AUDIENCE` to this Worker's Access application audience tag. Set `BODROCK_STAGING_OWNER_EMAILS` to the two approved email addresses separated by a comma, using the same value in GitHub. Use the stable HTTPS origin without a trailing slash for `WORKSPACE_SITE_URL`. Use only the staging project. Keep live payment credentials absent and indexing disabled.
6. The current staging Worker enables only its stable route. Verify the exact Worker Access policy before every promotion. Check signed-out requests immediately. Verify the owner can sign in, then run both Workspace role journeys in separate browser sessions. Check persistence, authorized file downloads, cross-client denial and unpaid release blocking before handover.

## Enable staged releases

1. On GitHub, add a rule under **Settings → Branches** for `staging/bodrock-workspace`. Require a pull request and the `validate` and `validate-workers` checks. Apply the rule to admins and block force pushes and deletions. A sole maintainer can merge without requiring approval from a second account.
2. Under **Settings → Environments**, create `bodrock-workspace-staging`, select **Selected branches and tags**, and add the exact branch `staging/bodrock-workspace`.
3. In that environment, add secrets `CLOUDFLARE_API_TOKEN` and `BODROCK_STAGING_OWNER_EMAILS`. Add variables `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_WORKER_ID`, `CLOUDFLARE_ACCESS_APP_ID`, `CLOUDFLARE_ACCESS_HOST` (the team hostname ending in `.cloudflareaccess.com`), and `BODROCK_STAGING_URL`.
4. Once initial verification passes, set repository variable `BODROCK_STAGING_ENABLED` to `true`. The workflow checks the Worker identity, sole Access policy and live signed-out denial before and after each release. It never writes to Supabase or a production project.

## Roll back staging

Disable automatic releases by removing the enable flag. If needed, roll back the dedicated Worker to the last verified version in **Deployments** and rerun the signed-out and owner checks. Leave Access enabled. Do not roll back a Supabase migration by restoring unrelated infrastructure.
