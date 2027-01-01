import { redirect } from "next/navigation";
import { Button } from "../../../components/ui";
import { workspaceDestination, workspaceIdentity } from "../../../lib/workspace/session";
import { AccessPanel } from "../access-ui";
import { signOut } from "../auth-actions";
import { Enrollment, FactorForm } from "./enrollment";

export default async function MFA({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const identity = await workspaceIdentity();
  if (identity?.access !== "mfa") redirect(workspaceDestination(identity?.access));
  const { data, error } = await identity.db.auth.mfa.listFactors();
  const factor = data?.totp[0];
  return <AccessPanel title="Verify administrator access" description="Use your authenticator to continue to the administration dashboard.">
    {(await searchParams).notice && <p className="workspace-message" role="alert">That code could not be verified. Try the current code.</p>}
    {error ? <p role="alert">Authenticator settings are unavailable.</p> : factor ? <FactorForm factor={factor.id} /> : <Enrollment />}
    <form action={signOut}><Button type="submit" variant="ghost">Sign out</Button></form>
  </AccessPanel>;
}
