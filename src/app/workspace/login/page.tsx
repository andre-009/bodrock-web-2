import { redirect } from "next/navigation";
import { Button, Input, Label, Link } from "../../../components/ui";
import { workspaceConfig } from "../../../lib/workspace/config";
import { workspaceDestination, workspaceIdentity } from "../../../lib/workspace/session";
import { signIn, recover } from "../auth-actions";
import { AccessPanel } from "../access-ui";

const messages: Record<string, string> = {
  invalid: "Sign-in failed. Check your email and password, or reset your password.",
  recovery: "If this address can receive a reset, an email will arrive shortly.",
  expired: "This link has expired or already been used. Request a password reset or a new invitation.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const identity = await workspaceIdentity();
  const notice = (await searchParams).notice;
  if (identity) redirect(identity.access === "none" ? "/workspace/account" : workspaceDestination(identity.access));
  return <AccessPanel title="Sign in to Workspace" description="Review projects, approve deliverables and manage invoices with your Bodrock Workspace account.">
    {notice && Object.hasOwn(messages, notice) && <p className="workspace-message" role="status">{messages[notice]}</p>}
    {!workspaceConfig() ? <p role="status" className="workspace-message">Workspace authentication is unavailable in this environment.</p>
     : <>
      <form action={signIn} className="workspace-form">
        <Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="username" maxLength={254} required />
        <Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" autoComplete="current-password" maxLength={128} required />
        <Button type="submit">Sign in</Button>
      </form>
      <details className="workspace-recovery"><summary>Forgot your password?</summary>
        <form action={recover} className="workspace-form">
          <Label htmlFor="recovery-email">Account email</Label><Input id="recovery-email" name="email" type="email" autoComplete="email" maxLength={254} required />
          <Button type="submit" variant="secondary">Send reset email</Button>
        </form>
      </details>
      <nav className="workspace-account-links" aria-label="Account access">
        <Link href="/workspace/register">Create an account</Link>
        <Link href="/workspace/verify">Verify email</Link>
      </nav>
    </>}
  </AccessPanel>;
}
