import { redirect } from "next/navigation";
import { Button, Link } from "../../../components/ui";
import { workspaceDestination, workspaceIdentity } from "../../../lib/workspace/session";
import { AccessPanel } from "../access-ui";
import { recover, signOut } from "../auth-actions";

export default async function Account({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const identity = await workspaceIdentity();
  if (!identity) redirect("/workspace/login");
  const { notice } = await searchParams;
  return <AccessPanel title="Account settings" description="Manage your Bodrock Workspace sign-in.">
    <p className="workspace-account-email">{identity.user.email}</p>
    {notice === "recovery" && <p className="workspace-message" role="status">If this address can receive a reset, look for a password reset email.</p>}
    {identity.access === "none"
      ? <p className="workspace-message">Your email is verified. Bodrock will assign access when a project is ready. <Link href="/support">Contact support</Link> if you’re expecting an invitation.</p>
      : <Link href={workspaceDestination(identity.access)} variant="primary">Open Workspace</Link>}
    <div className="workspace-account-links">
      <form action={recover}><Button type="submit" variant="secondary">Send password reset email</Button></form>
      <form action={signOut}><Button type="submit" variant="secondary">Sign out</Button></form>
    </div>
  </AccessPanel>;
}
