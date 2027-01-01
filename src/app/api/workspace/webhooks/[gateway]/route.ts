import { boundedBody, paymentEvidence, serviceWorkspace, testKey, verifiedEvent } from "../../../../../lib/workspace/payments";

export async function POST(request: Request,{params}:{params:Promise<{gateway:string}>}) {
  const {gateway} = await params;
  if (gateway!=="stripe" && gateway!=="paystack") return new Response(null,{status:404});
  const key = testKey(gateway);
  const secret = gateway==="stripe" ? process.env.WORKSPACE_STRIPE_WEBHOOK_SECRET : key;
  const db = serviceWorkspace();
  if (!key || !secret || !db) return new Response(null,{status:503});
  const signature = request.headers.get(gateway==="stripe" ? "stripe-signature" : "x-paystack-signature") ?? "";
  let raw;
  try { raw = await boundedBody(request); } catch { return new Response(null,{status:413}); }
  if (!verifiedEvent(gateway,raw,signature,secret)) return new Response(null,{status:400});
  try {
    const evidence = await paymentEvidence(gateway,key,JSON.parse(raw));
    if (!evidence) return new Response(null,{status:204});
    const result = await db.rpc("reconcile_workspace_payment",evidence);
    if (result.error) return new Response(null,{status:503});
    if (result.data==="mismatch") return new Response(null,{status:422});
    return new Response(null,{status:204});
  } catch { return new Response(null,{status:503}); }
}
