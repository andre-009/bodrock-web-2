import { redirect } from "next/navigation";
import { Button, Input, Label, Link } from "../../../components/ui";
import { workspaceConfig } from "../../../lib/workspace/config";
import { workspaceIdentity } from "../../../lib/workspace/session";
import { AccessPanel } from "../access-ui";
import { register } from "../auth-actions";

const messages: Record<string, string> = {
  invalid: "Check your email, matching passwords and agreement to the terms.",
  limited: "Too many requests. Wait before trying again or request a new code from the verification page.",
  unavailable: "Registration could not be completed. Try again later or contact support.",
};

export default async function Register({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (await workspaceIdentity()) redirect("/workspace/account");
  const { notice } = await searchParams;
  return <AccessPanel title="Create a Bodrock account" description="Verify your email to create your account. Bodrock will assign access to your projects separately.">
    {notice && Object.hasOwn(messages, notice) && <p className="workspace-message" role="alert">{messages[notice]}</p>}
    {workspaceConfig() ? <form className="workspace-form" action={register}>
      <Label htmlFor="register-email">Email</Label>
      <Input id="register-email" name="email" type="email" autoComplete="username" maxLength={254} required />
      <Label htmlFor="register-password">Password</Label>
      <Input id="register-password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required />
      <p className="workspace-field-note">Use 12 to 72 characters.</p>
      <Label htmlFor="register-confirm">Confirm password</Label>
      <Input id="register-confirm" name="confirm" type="password" autoComplete="new-password" minLength={12} maxLength={72} required />
      <div className="workspace-consent">
        <label><input name="terms" type="checkbox" value="yes" required /> I agree to the Terms of Use.</label>
        <span><Link href="/terms">Terms of use</Link> · <Link href="/privacy">Privacy</Link></span>
      </div>
      <Button type="submit">Send verification code</Button>
    </form> : <p className="workspace-message" role="status">Workspace authentication is unavailable in this environment.</p>}
    <nav className="workspace-account-links" aria-label="Account access"><Link href="/workspace/login">Sign in</Link><Link href="/workspace/verify">Already have a code?</Link></nav>
  </AccessPanel>;
}
