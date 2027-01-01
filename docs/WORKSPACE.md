# Bodrock Workspace development

Phase Two uses the accepted homepage at PR #9 as its baseline. The public site, legacy demo, maintenance host and production domains have independent release paths. Workspace routes are dynamic, private and excluded from indexing.

## Run locally

1. Use Node.js 24 and run `npm ci`. From this checkout run `npm exec --yes --package=supabase@3.8.0 -- supabase start` with a Docker daemon that has enough storage for Supabase images.
2. Copy the four `WORKSPACE_*` variables from `.env.example` to a local ignored env file. Set the API URL, publishable key and server-only secret from `supabase status`. Set the Site URL to `http://127.0.0.1:4197`. Start Next with `npm run dev -- --hostname 127.0.0.1 --port 4197`.
3. Create one confirmed fictional administrator in local Supabase Auth. Run the following statement as the database owner with the resulting Auth user UUID. Only a database owner may bootstrap administrators. Workspace invitations create client memberships and cannot grant administrator access.

   ```sql
   insert into workspace_private.administrators (user_id)
   values ('00000000-0000-4000-8000-000000000000');
   ```

4. Open `/workspace/login`, sign in with that account, and enroll a TOTP factor. In **Clients**, create a fictional organization and send an invitation. Local email is captured by Mailpit at port 54324. The invitee opens the invitation, confirms it, and sets a password. Clients can view only records for their organizations.
5. In **Projects**, create a project and add milestones. In **Invoices**, create an invoice against that project. Use the admin account to record agreements and request approvals. There is no live payment collection. Test ledger fixtures must use test invoices and test payments.

Use `npm run workspace:types` to regenerate checked-in table types from the migrated catalog. Run `npm run check` to test runtime contracts and PostgreSQL RLS. Run `npm run test:workspace-browser` against a local stack with a fresh confirmed fictional admin, a local mail-capture URL, browser binary if needed, and test credentials supplied at runtime as `WORKSPACE_TEST_ADMIN_EMAIL`, `WORKSPACE_TEST_PASSWORD` and `WORKSPACE_TEST_MAIL_URL`. The browser journey creates new fictional records.

## Dedicated development deployment

Confirm the development project reference, scope and owner before applying migrations. Configure invitation-only Auth, verified email, TOTP enrollment and verification, the exact HTTPS Site URL and redirect allow-list, and the [invitation and recovery templates](../supabase/templates). Put environment variables in the preview host’s server-side secret store. Use a deployment with authenticated preview access and keep the production domain and existing Phase One static Sites review separate. The static preview cannot run Workspace server actions or expose its cookie-based session.

Database migrations are append-only after application. The migration grants access explicitly, creates a private storage bucket, and restricts document downloads to authorized project records. Use test data only for commissioning.

## Release rules

The server requires a signed agreement and verified deposit before development begins. A client may approve a ready milestone after those prerequisites, then accept after the milestones have approvals. Development release also requires a verified final invoice payment and no unpaid balance. Payment amounts use integer minor units and the invoice currency. Release authorization is idempotent and audited. Payment writes and provider event history are restricted to trusted server roles. Stripe and Paystack ingestion and live settlement are outside this development release.

No release action targets or disables a client-owned website. The release record records permission to proceed with handover. Roll back a preview by restoring the previous application build. Keep any dedicated development database for inspection or reset only its disposable local instance.
