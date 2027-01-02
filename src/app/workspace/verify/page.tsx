import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Button, Input, Label, Link } from "../../../components/ui";
import { workspaceConfig } from "../../../lib/workspace/config";
import { workspaceIdentity } from "../../../lib/workspace/session";
import { AccessPanel } from "../access-ui";
import { resendRegistration, verifyRegistration } from "../auth-actions";

const messages: Record<string, string> = {
  sent: "If this address has an unverified account, look for an email from Bodrock Workspace.",
  unverified: "Verify your account email to continue.",
  invalid: "We couldn’t verify that code. Check the email address and use the latest six-digit code.",
  expired: "That code is invalid or has expired. Request a new code and use the latest email.",
  limited: "Too many requests. Wait before trying again.",
  unavailable: "The code could not be sent. Try again later or contact support.",
  "invalid-email": "Enter a valid email address to request another code.",
};

export default async function Verify({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (await workspaceIdentity()) redirect("/workspace/account");
  const email = (await cookies()).get("bodrock-verification-email")?.value;
  const { notice } = await searchParams;
  return <AccessPanel title="Verify your email" description="Enter the six-digit code from your Bodrock Workspace email.">
    {notice && Object.hasOwn(messages, notice) && <p className="workspace-message" role="status">{messages[notice]}</p>}
    {workspaceConfig() ? <form className="workspace-form" action={verifyRegistration}>
      <Label htmlFor="verification-email">Account email</Label>
      <Input id="verification-email" name="email" type="email" autoComplete="email" maxLength={254} defaultValue={email} required />
      <Label htmlFor="verification-code">Verification code</Label>
      <Input id="verification-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
      <Button type="submit">Verify email</Button>
      <Button type="submit" formAction={resendRegistration} formNoValidate variant="secondary">Resend code</Button>
    </form> : <p className="workspace-message" role="status">Workspace authentication is unavailable in this environment.</p>}
    <nav className="workspace-account-links" aria-label="Account access"><Link href="/workspace/login">Sign in</Link><Link href="/workspace/register">Create an account</Link></nav>
  </AccessPanel>;
}
