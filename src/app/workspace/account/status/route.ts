import { workspaceIdentity } from "../../../../lib/workspace/session";

export async function GET() {
  const identity = await workspaceIdentity();
  return Response.json({ signedIn: Boolean(identity) }, { headers: { "Cache-Control": "private, no-store" } });
}
