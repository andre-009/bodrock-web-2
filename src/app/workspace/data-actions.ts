"use server";

import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireWorkspace } from "../../lib/workspace/session";
import { createCheckout, serviceWorkspace, testKey, validCheckout } from "../../lib/workspace/payments";
import { workspaceConfig } from "../../lib/workspace/config";

const destinations = ["overview","leads","projects","clients","agreements","invoices","approvals","automations","settings"];
const formats: Record<string,string> = { "application/pdf":"pdf", "image/png":"png", "image/jpeg":"jpg", "text/plain":"txt" };

function value(form: FormData, field: string, limit: number, required = true) {
  const raw = form.get(field);
  if (typeof raw !== "string") throw new Error("Invalid field.");
  const text = raw.trim();
  if ((required && !text) || text.length > limit) throw new Error("Invalid field.");
  return text;
}
function id(form: FormData, field: string) {
  const text = value(form,field,36);
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(text)) throw new Error("Invalid identifier.");
  return text;
}
function option(form: FormData, field: string, choices: string[]) {
  const text = value(form,field,30);
  if (!choices.includes(text)) throw new Error("Invalid option.");
  return text;
}
function email(form: FormData) {
  const result = value(form,"email",254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result)) throw new Error("Invalid email.");
  return result;
}
function date(form: FormData, required = true, field = "date") {
  const text = value(form,field,10,required);
  if (!text) return null;
  const parsed = new Date(text);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || !Number.isFinite(+parsed) || parsed.toISOString().slice(0,10) !== text) throw new Error("Invalid date.");
  return text;
}
function minor(form: FormData, field: string) {
  const input = value(form,field,15);
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(input)) throw new Error("Invalid amount.");
  const [units,cents = ""] = input.split(".");
  const amount = Number(units)*100 + Number(cents.padEnd(2,"0"));
  if (!amount) throw new Error("Invalid amount.");
  return amount;
}
function outcome(path: string, params: URLSearchParams, message: string) {
  revalidatePath("/workspace", "layout");
  params.set("notice",message);
  redirect(path + "?" + params);
}

export async function adminAction(form: FormData) {
  const { db } = await requireWorkspace("admin");
  const section = String(form.get("section") ?? "");
  const flags = new URLSearchParams({section:destinations.includes(section) ? section : "overview"});
  const task = String(form.get("task") ?? "");
  let message = "saved";
  try {
    let error: { code?: string; message: string } | null = null;
    switch (task) {
      case "create-client":
        ({error} = await db.from("organizations").insert({name:value(form,"name",120),billing_email:email(form)}));
        break;
      case "update-client":
        ({error} = await db.from("organizations").update({name:value(form,"name",120),billing_email:email(form)}).eq("id",id(form,"id")).select("id").single());
        break;
      case "invite": {
        const organization_id = id(form,"organization");
        const address = email(form);
        const config = workspaceConfig();
        const secret = process.env.WORKSPACE_SUPABASE_SECRET_KEY;
        if (!config || !secret) { message = "invitations-offline"; break; }
        const selected = await db.from("organizations").select("id").eq("id",organization_id).single();
        if (selected.error) { error = selected.error; break; }
        const directory = createClient(config.url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
        const invite = await directory.auth.admin.inviteUserByEmail(address,{redirectTo:new URL("/workspace/auth/confirm",config.siteUrl).href});
        if (invite.error || !invite.data.user) { message = "invite-failed"; break; }
        ({error} = await db.from("memberships").insert({organization_id,user_id:invite.data.user.id}));
        if (error) message = "membership-failed";
        else message = "invited";
        break;
      }
      case "create-project":
        ({error} = await db.from("projects").insert({
          name:value(form,"name",140),description:value(form,"description",3000,false),organization_id:id(form,"organization"),currency:option(form,"currency",["NGN","USD","GBP","EUR"]),
        }));
        break;
      case "update-project": {
        const project = id(form,"project"); flags.set("project",project);
        ({error} = await db.from("projects").update({ name:value(form,"name",140),description:value(form,"description",3000,false),state:option(form,"state",["planned","active","review","completed","archived"]),deadline:date(form,false,"deadline"),feedback_due_on:date(form,false,"feedbackDue") }).eq("id",project).select("id").single());
        break;
      }
      case "milestone": {
        const project = id(form,"project"); flags.set("project",project);
        ({error} = await db.from("milestones").insert({project_id:project,title:value(form,"title",140),due_on:date(form,false)}));
        break;
      }
      case "milestone-update": {
        const project = id(form,"project"); flags.set("project",project);
        ({error} = await db.from("milestones").update({state:option(form,"state",["planned","active","ready","complete"]),due_on:date(form,false)}).eq("project_id",project).eq("id",id(form,"id")).select("id").single());
        break;
      }
      case "agreement": {
        const project = id(form,"project"); flags.set("project",project);
        ({error} = await db.from("agreements").insert({project_id:project,title:value(form,"title",140),terms:value(form,"terms",12000)}));
        break;
      }
      case "pause":
      case "resume": {
        const project = id(form,"project"); flags.set("project",project);
        ({error} = await db.rpc("set_workspace_pause",{project,reason:task==="pause" ? value(form,"reason",3000) : null}));
        break;
      }
      case "quote-change": {
        flags.set("project",id(form,"project"));
        ({error} = await db.rpc("quote_workspace_change",{request_id:id(form,"id"),amount:minor(form,"amount"),due:date(form)!}));
        break;
      }
      case "close-change": {
        const project = id(form,"project"); flags.set("project",project);
        ({error} = await db.from("change_requests").update({state:"closed"}).eq("project_id",project)
          .eq("id",id(form,"id")).is("accepted_at",null).select("id").single());
        break;
      }
      case "invoice": {
        const project = id(form,"project"); flags.set("project",project);
        const amount_minor = minor(form,"amount");
        const selected = await db.from("projects").select("currency,is_test").eq("id",project).single();
        if (selected.error || !selected.data) { error = selected.error; break; }
        const category = option(form,"category",["deposit","milestone","final"]);
        const milestone_id = category==="milestone" && form.get("milestone") ? id(form,"milestone") : null;
        ({error} = await db.from("invoices").insert({
          project_id:project,reference:value(form,"reference",60,false) || ("INV-" + randomUUID().toUpperCase()),category,milestone_id,
          due_on:date(form)!,amount_minor,currency:selected.data.currency,is_test:selected.data.is_test,
        }));
        break;
      }
      case "lead":
        ({error} = await db.from("leads").insert({name:value(form,"name",120),email:email(form),note:value(form,"note",3000,false)}));
        break;
      case "lead-state":
        ({error} = await db.from("leads").update({state:option(form,"state",["new","contacted","qualified","closed"])}).eq("id",id(form,"id")).select("id").single());
        break;
      case "approval": {
        const project = id(form,"project"); flags.set("project",project);
        const kind = option(form,"kind",["milestone","acceptance"]);
        ({error} = await db.from("approvals").insert({
          project_id:project,title:value(form,"title",140),kind,milestone_id:kind==="milestone" ? id(form,"milestone") : null,
        }));
        break;
      }
      case "document": {
        const project = id(form,"project"); flags.set("project",project);
        const title = value(form,"title",180);
        const file = form.get("file");
        if (!(file instanceof File) || !formats[file.type] || file.size < 1 || file.size > 1_000_000) throw new Error("Invalid file.");
        const object_name = project + "/" + randomUUID() + "." + formats[file.type];
        const registered = await db.from("documents").insert({project_id:project,title,object_name,handover_only:form.get("handover")==="on"}).select("id").single();
        if (registered.error) { error=registered.error; break; }
        const upload = await db.storage.from("workspace-documents").upload(object_name,file,{contentType:file.type,upsert:false});
        if (upload.error) {
          await db.from("documents").delete().eq("id",registered.data.id);
          message = "upload-failed";
        }
        break;
      }
      case "release": {
        const project = id(form,"project"); flags.set("project",project);
        ({error} = await db.rpc("authorize_workspace_release",{project}));
        if (error) message = "release-blocked";
        else message = "released";
        break;
      }
      default: message = "invalid";
    }
    if (error && message === "saved") message = error.code === "23505" ? "duplicate" : error.code === "23514" ? "requirements" : "failed";
  } catch { message = "invalid"; }
  outcome("/workspace/admin",flags,message);
}

export async function clientAction(form: FormData) {
  const { db } = await requireWorkspace("client");
  const flags = new URLSearchParams();
  let message = "saved";
  try {
    const project = id(form,"project");
    flags.set("project",project);
    const task = form.get("task");
    if (task === "sign-agreement") {
      if (form.get("accept")!=="on") throw new Error("Consent required.");
      const result = await db.rpc("sign_workspace_agreement",{agreement:id(form,"id"),signer:value(form,"signer",140)});
      if (result.error) message = "requirements";
    } else if (task === "accept-change") {
      const raw = value(form,"quotedMinor",12);
      if (!/^\d+$/.test(raw)) throw new Error("Invalid quote.");
      const result = await db.rpc("accept_workspace_change",{request_id:id(form,"id"),expected_quote:Number(raw),expected_due:date(form)!});
      if (result.error) message = "requirements";
    } else if (task === "approve") {
      const approval = id(form,"id");
      const selected = await db.from("approvals").select("id").eq("id",approval).eq("project_id",project).single();
      if (selected.error) message = "failed";
      else {
        const result = await db.rpc("approve_workspace_deliverable",{approval_id:approval});
        if (result.error) message = "approval-blocked";
      }
    } else {
      const kind = option(form,"kind",["feedback","change"]);
      const result = await db.from("change_requests").insert({project_id:project,kind,body:value(form,"body",3000)});
      if (result.error) message = "failed";
    }
  } catch { message = "invalid"; }
  outcome("/workspace/client",flags,message);
}

export async function payWorkspaceInvoice(form: FormData) {
  const {db,user} = await requireWorkspace("client");
  const flags = new URLSearchParams();
  let checkoutUrl: string | undefined;
  try {
    const project = id(form,"project"); flags.set("project",project);
    const invoice = id(form,"id");
    const gateway = form.get("provider");
    const config = workspaceConfig();
    if ((gateway==="stripe" || gateway==="paystack") && config && user.email) {
      const key = testKey(gateway);
      const service = serviceWorkspace();
      if (key && service) {
        const selected = await db.from("invoices").select("id").eq("id",invoice).eq("project_id",project).single();
        if (selected.error) throw new Error("Invoice unavailable.");
        const quote = await db.rpc("begin_workspace_checkout",{invoice,gateway}).single();
        if (quote.error) throw new Error("Checkout is unavailable.");
        if (quote.data.checkout_url) checkoutUrl = validCheckout(gateway,quote.data.checkout_url);
        else {
          const returnTo = new URL("/workspace/client",config.siteUrl);
          returnTo.search = new URLSearchParams({project,notice:"payment-pending"}).toString();
          const url = await createCheckout(gateway,key,{...quote.data,returnTo:returnTo.href,email:user.email});
          const saved = await service.rpc("save_workspace_checkout",{attempt:quote.data.attempt,redirect_url:url});
          if (!saved.error) checkoutUrl = url;
        }
      }
    }
  } catch { /* Never show private provider or database errors. */ }
  if (checkoutUrl) redirect(checkoutUrl);
  outcome("/workspace/client",flags,"payment-unavailable");
}
