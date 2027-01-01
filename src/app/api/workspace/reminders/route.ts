import { safeEqual, serviceWorkspace } from "../../../../lib/workspace/payments";

export async function POST(request: Request) {
  const secret = process.env.WORKSPACE_REMINDER_SECRET;
  if (!secret || secret.length<32 || !safeEqual(request.headers.get("Authorization") ?? "",`Bearer ${secret}`)) {
    return new Response(null,{status:401});
  }
  const db = serviceWorkspace();
  if (!db) return new Response(null,{status:503});
  const result = await db.rpc("queue_workspace_reminders");
  return result.error ? new Response(null,{status:503}) : Response.json({queued:result.data});
}
