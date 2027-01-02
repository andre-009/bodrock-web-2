import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { workspaceConfig } from "./config";
import type { Database } from "./database.types";

export type Gateway = "stripe" | "paystack";
type RecordValue = Record<string, unknown>;
export const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export function serviceWorkspace() {
  const config = workspaceConfig();
  const key = process.env.WORKSPACE_SUPABASE_SECRET_KEY;
  return config && key ? createClient<Database>(config.url,key,{auth:{persistSession:false,autoRefreshToken:false}}) : null;
}
export function testKey(gateway: Gateway) {
  const key = gateway === "stripe" ? process.env.WORKSPACE_STRIPE_TEST_KEY : process.env.WORKSPACE_PAYSTACK_TEST_KEY;
  return key?.startsWith("sk_test_") ? key : undefined;
}
export async function boundedBody(request: Request, limit = 256_000) {
  const reader = request.body?.getReader();
  if (!reader) return "";
  let bytes = 0;
  let body = "";
  const decoder = new TextDecoder("utf-8",{fatal:true});
  while (true) {
    const {done,value} = await reader.read();
    if (done) return body + decoder.decode();
    bytes += value.byteLength;
    if (bytes > limit) { await reader.cancel(); throw new Error("Request too large."); }
    body += decoder.decode(value,{stream:true});
  }
}
export function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a,b);
}

function record(value: unknown): RecordValue {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid payment data.");
  return value as RecordValue;
}
function token(value: unknown, pattern: RegExp) {
  if (typeof value !== "string" || !pattern.test(value)) throw new Error("Invalid provider identifier.");
  return value;
}
const identifier = /^[a-zA-Z0-9_-]{1,180}$/;
function positive(value: unknown) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) throw new Error("Invalid payment amount.");
  return value;
}
async function provider(gateway: Gateway, path: string, key: string, options?: RequestInit) {
  const base = gateway === "stripe" ? "https://api.stripe.com/v1" : "https://api.paystack.co";
  const response = await fetch(base + path,{...options,headers:{Authorization:`Bearer ${key}`,...options?.headers},
    redirect:"error",cache:"no-store",signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw new Error("Payment provider unavailable.");
  return record(await response.json());
}

export function validCheckout(gateway: Gateway, value: unknown) {
  if (typeof value !== "string") throw new Error("Invalid checkout URL.");
  const url = new URL(value);
  const hostname = gateway === "stripe" ? "checkout.stripe.com" : "checkout.paystack.com";
  if (url.protocol!=="https:" || url.hostname!==hostname || url.port || url.username || url.password) {
    throw new Error("Invalid checkout origin.");
  }
  return url.href;
}

export async function createCheckout(gateway: Gateway,key: string,
  {attempt,total,unit,expires_at,returnTo,email}: {attempt:string;total:number;unit:string;expires_at:number;returnTo:string;email:string}) {
  if (gateway==="stripe") {
    const body = new URLSearchParams({
      mode:"payment",
      success_url:returnTo,
      cancel_url:returnTo,
      customer_email:email,
      expires_at:String(expires_at),
      "payment_intent_data[metadata][workspace_attempt]":attempt,
      "line_items[0][quantity]":"1",
      "line_items[0][price_data][currency]":unit.toLowerCase(),
      "line_items[0][price_data][unit_amount]":String(total),
      "line_items[0][price_data][product_data][name]":"Bodrock Workspace test invoice",
    });
    const result = await provider(gateway,"/checkout/sessions",key,{method:"POST",body,
      headers:{"Content-Type":"application/x-www-form-urlencoded","Idempotency-Key":attempt}});
    return validCheckout(gateway,result.url);
  }
  const result = await provider(gateway,"/transaction/initialize",key,{method:"POST",
    headers:{"Content-Type":"application/json"},body:JSON.stringify({email,amount:total,currency:unit,reference:attempt,
      callback_url:returnTo})});
  return validCheckout(gateway,record(result.data).authorization_url);
}

export function verifiedEvent(gateway: Gateway, raw: string, signature: string, secret: string) {
  if (gateway==="paystack") {
    const expected = createHmac("sha512",secret).update(raw).digest("hex");
    return /^[a-f0-9]{128}$/.test(signature) && safeEqual(signature,expected);
  }
  const parts = signature.split(",");
  const timestamp = parts.find(part=>part.startsWith("t="))?.slice(2) ?? "";
  if (!/^\d{1,12}$/.test(timestamp) || Math.abs(Date.now()/1000-Number(timestamp))>300) return false;
  const expected = createHmac("sha256",secret).update(timestamp + "." + raw).digest("hex");
  return parts.some(part=>/^v1=[a-f0-9]{64}$/.test(part) && safeEqual(part.slice(3),expected));
}

export async function paymentEvidence(gateway: Gateway, key: string, body: unknown) {
  const event = record(body);
  if (gateway==="stripe") {
    if (event.livemode!==false) return null;
    const kind = event.type;
    if (kind!=="payment_intent.succeeded" && kind!=="charge.refunded") return null;
    const subject = record(record(event.data).object);
    const id = token(kind==="charge.refunded" ? subject.payment_intent : subject.id,/^pi_[a-zA-Z0-9]+$/);
    const intent = await provider(gateway,`/payment_intents/${id}?expand[]=latest_charge`,key);
    if (intent.livemode!==false || intent.status!=="succeeded") return null;
    const metadata = record(intent.metadata);
    if (typeof metadata.workspace_attempt!=="string") return null;
    const charge = record(intent.latest_charge);
    const amount = positive(intent.amount_received);
    const refund = charge.amount_refunded;
    if (charge.livemode!==false || charge.paid!==true || typeof refund!=="number" ||
      !Number.isSafeInteger(refund) || refund<0 || refund>amount) throw new Error("Invalid Stripe settlement.");
    return {gateway,event_key:token(event.id,identifier),kind,attempt:token(metadata.workspace_attempt,uuidPattern),
      transaction_id:id,amount,unit:token(intent.currency,/^[a-z]{3}$/).toUpperCase(),refunded:refund,
      settled_at:new Date(positive(charge.created)*1000).toISOString()};
  }
  if (event.event!=="charge.success") return null;
  const data = record(event.data);
  if (typeof data.reference!=="string" || !uuidPattern.test(data.reference)) return null;
  const verified = record((await provider(gateway,`/transaction/verify/${data.reference}`,key)).data);
  if (verified.domain!=="test" || verified.status!=="success" || verified.reference!==data.reference) return null;
  const id = String(positive(verified.id));
  return {gateway,event_key:`charge-${id}`,kind:"charge.success",attempt:data.reference,transaction_id:id,
    amount:positive(verified.amount),unit:token(verified.currency,/^[A-Z]{3}$/),refunded:0,
    settled_at:new Date(token(verified.paid_at,/^[0-9TZ:._+-]{10,40}$/)).toISOString()};
}
