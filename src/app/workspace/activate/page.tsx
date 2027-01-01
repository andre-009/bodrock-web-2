import { redirect } from "next/navigation";
import { Button, Input, Label } from "../../../components/ui";
import { workspaceIdentity } from "../../../lib/workspace/session";
import { AccessPanel } from "../access-ui";
import { setPassword } from "../auth-actions";

export default async function Activate({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!await workspaceIdentity()) redirect("/workspace/login?notice=expired");
  return <AccessPanel title="Set your password" description="Use at least 12 characters.">
    {(await searchParams).notice && <p className="workspace-message" role="alert">The password could not be saved. Check both fields and try again.</p>}
    <form className="workspace-form" action={setPassword}>
      <Label htmlFor="new-password">New password</Label><Input id="new-password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required />
      <Label htmlFor="confirm-password">Confirm password</Label><Input id="confirm-password" name="confirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} required />
      <Button type="submit">Save password</Button>
    </form>
  </AccessPanel>;
}
