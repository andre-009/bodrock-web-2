import { redirect } from "next/navigation";
import { Button, Input, Label } from "../../../components/ui";
import { workspaceConfig } from "../../../lib/workspace/config";
import { workspaceDestination, workspaceIdentity } from "../../../lib/workspace/session";
import { signIn, recover, signOut } from "../auth-actions";
import { AccessPanel } from "../access-ui";

const messages: Record<string, string> = {
  invalid: "Sign-in failed. Check your email and password, or reset your password.",
  recovery: "If this address can receive a reset, an email will arrive shortly.",
  access: "This account has no Workspace access. Ask Bodrock to check your invitation.",
  expired: "This link has expired or already been used. Request a password reset or a new invitation.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const identity = await workspaceIdentity();
  const notice = (await searchParams).notice;
  if (identity && identity.access !== "none") redirect(workspaceDestination(identity.access));
  return <AccessPanel title="Sign in to Workspace" description="Review projects, approve deliverables and manage invoices with your Bodrock Workspace account.">
    {notice && messages[notice] && <p className="workspace-message" role="status">{messages[notice]}</p>}
    {!workspaceConfig() ? <p role="status" className="workspace-message">Workspace authentication is unavailable in this environment.</p>
     : identity ? <form action={signOut}><Button type="submit" variant="secondary">Sign out</Button></form>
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
    </>}
  </AccessPanel>;
}
