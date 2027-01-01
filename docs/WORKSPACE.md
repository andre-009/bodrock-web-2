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

## Staging status

Cloudflare staging work is suspended. The full OpenNext application built on Cloudflare, but the integration ran the staging branch as a preview. Subsequent staging pushes did not receive a Cloudflare build report after the dashboard change. The separate staging branch retains its configuration with public and preview routes disabled. The Phase Two schema is installed on the dedicated staging database. There is no verified private URL or hosted authentication test.

## Phase Three commissioning

Run the full migration set on an isolated development stack. The new revenue migration is additive and preserves legacy agreement and invoice history. Apply it before running the Phase Three application. Rolling back the application can leave the additional tables and records in place, but the Phase Two agreement editor cannot create or mark digital agreements as signed after this migration. Retain the migration and audit records during rollback.

- **Agreements and schedules**. Publish the project terms in Agreements. Only an authorized client can accept a digital agreement, with their authenticated account, typed name and server timestamp. For a milestone payment, use the milestone invoice category and link the installment to its milestone. The due date drives the schedule; uploading a milestone deliverable does not collect a payment. Existing standalone invoices remain readable.
- **Changes and timeline**. Set project and feedback deadlines under Projects. Record and resume pauses with a reason and timestamps. An accepted quote issues exactly one change invoice and resets an already-recorded final acceptance for client re-review. Overdue feedback does not silently change a deadline.
- **Invoicing and reports**. Invoice references can be supplied or generated. Authenticated, authorized users can download invoice and project closeout PDFs. Administrators can view verified transactions, totals by currency and the financial CSV. Handover-only documents require both recorded authorization and current delivery and payment clearance, including at the storage layer.
- **Test gateways**. Store `WORKSPACE_STRIPE_TEST_KEY`, `WORKSPACE_STRIPE_WEBHOOK_SECRET` and `WORKSPACE_PAYSTACK_TEST_KEY` server-side. The locker reserves one checkout per invoice at a time. Stripe accepts supported project currencies and the Paystack sandbox checkout is restricted to NGN. Client checkout and settlement are test-only. Server-side provider verification checks the attempt, amount, currency and test mode before a transaction enters the ledger. Return URLs are informational. Duplicate events and repeated settlement notifications do not add the amount again. Stripe refund events update the verified net balance. Paystack refund and dispute reconciliation require further provider lifecycle integration before production use.
- **Webhook delivery**. Point test providers at `POST /api/workspace/webhooks/stripe` and `POST /api/workspace/webhooks/paystack` on a test ingress that can receive provider requests. A private Access-protected frontend does not serve as the provider ingress. Use fixture or provider CLI delivery for local testing. No live public ingress is enabled by these changes.
- **Reminders**. Configure n8n to call `POST /api/workspace/reminders` daily with `Authorization: Bearer <WORKSPACE_REMINDER_SECRET>` from its credential store. Use a random secret of at least 32 characters. It queues in-app overdue test invoice notices per client and deduplicates per invoice and week. This phase provides the authenticated queue endpoint and Workspace notifications. It does not activate n8n or send email reminders.
- **Release**. MFA administrators can authorize handover only when the server verifies agreement, deposit, milestone approvals, client acceptance and every invoice. An open change request or project pause also blocks authorization. Existing external client websites have no dependency on the Workspace release state.
