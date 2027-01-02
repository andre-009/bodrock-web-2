# Bodrock staging authentication

Cloudflare Access admits the two approved owner addresses to the staging Worker. It is independent of the Bodrock email/password session. A verified self-registration creates an identity only. The existing Workspace membership tables and row-level policies govern access to project records. Administrator access continues to require a server-side administrator assignment and authenticator MFA.

## Commission hosted Supabase Auth

Use the [staging Authentication dashboard](https://supabase.com/dashboard/project/dmjevmgrpnvkfrqutdro/auth/users). Confirm that this is the dedicated staging project before saving anything.

- Under [Email templates](https://supabase.com/dashboard/project/dmjevmgrpnvkfrqutdro/auth/templates/confirm-sign-up), apply the confirmation HTML from `supabase/templates/confirmation.html` and use the subject “Your Bodrock Workspace verification code”. Apply the existing templates for Invitation and Recovery as well. Preserve their token hash URLs.
- Under [URL configuration](https://supabase.com/dashboard/project/dmjevmgrpnvkfrqutdro/auth/url-configuration), set the site URL to `https://bodrock-web-2.ayeniandre.workers.dev`. Allow the exact redirect URL `https://bodrock-web-2.ayeniandre.workers.dev/workspace/auth/confirm`.
- Enable email/password, verified-email signup, six-digit OTPs with a 10-minute validity and at least 60 seconds between sends. Keep anonymous sign-ins disabled. Set a minimum password length of 12 and keep the Auth token-verification and sign-in rate limits enabled.
- Configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) in the staging project only using an approved sender. Supabase's default email service is limited to project-team recipients and is unsuitable for client registration. Enter SMTP credentials only in the Supabase dashboard. Keep link tracking disabled for Auth emails, and check sender verification and delivery before commissioning.
- Use Supabase Auth Admin to invite the authorized owner at `andrew@bodrockwebdesign.com`. Verify ownership via the invitation. Assign the verified user UUID in `workspace_private.administrators` through the project’s authorized database console. Require TOTP enrollment and confirmation before the admin dashboard opens.
- Use the second approved address, `bodrockwebdesign01@gmail.com`, for a separate client test identity. Assign its verified UUID to a fictional organization through `public.memberships` using the existing administrator workflow or an authorized database assignment. Do not insert that UUID into the administrator table. Use only fictional projects and documents.

## Hosted acceptance evidence

Test with fresh browser profiles. Verify delivery of the six-digit code, bad and expired codes, resend cooldown, a valid code, sign-out and password recovery. Confirm both roles persist after a reload. Confirm that a new unassigned account sees only the account settings page. Confirm the approved owner enters MFA before the admin dashboard, the client sees only the assigned test project, and the client cannot access administrator pages or another organization’s documents. Anonymous requests should continue to receive the Cloudflare Access challenge.

The staging Worker can be redeployed with the previous version if a regression requires rollback. Supabase Auth template and rate limit changes are separate dashboard settings.
