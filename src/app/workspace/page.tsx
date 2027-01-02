import { redirect } from "next/navigation";
import { workspaceDestination, workspaceIdentity } from "../../lib/workspace/session";

export default async function WorkspaceEntry() {
  const identity = await workspaceIdentity();
  redirect(identity?.access === "none" ? "/workspace/account" : workspaceDestination(identity?.access));
}
