"use server";

import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireWorkspace } from "../../lib/workspace/session";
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
function date(form: FormData, required = true) {
  const text = value(form,"date",10,required);
  if (!text) return null;
  const parsed = new Date(text);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || !Number.isFinite(+parsed) || parsed.toISOString().slice(0,10) !== text) throw new Error("Invalid date.");
  return text;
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
        ({error} = await db.from("projects").update({ name:value(form,"name",140),description:value(form,"description",3000,false),state:option(form,"state",["planned","active","review","completed","archived"]) }).eq("id",project).select("id").single());
        break;
      }
      case "milestone": {
        const project = id(form,"project"); flags.set("project",project);
        ({error} = await db.from("milestones").insert({project_id:project,title:value(form,"title",140),due_on:date(form,false)}));
        break;
      }
      case "milestone-update": {
        const project = id(form,"project"); flags.set("project",project);
        ({error} = await db.from("milestones").update({state:option(form,"state",["planned","active","ready","complete"])}).eq("project_id",project).eq("id",id(form,"id")).select("id").single());
        break;
      }
      case "agreement": {
        const project = id(form,"project"); flags.set("project",project);
        ({error} = await db.from("agreements").insert({project_id:project,title:value(form,"title",140),signed_at:form.get("signed")==="on" ? new Date().toISOString() : null}));
        break;
      }
      case "agreement-signed":
        ({error} = await db.from("agreements").update({signed_at:new Date().toISOString()}).eq("id",id(form,"id")).select("id").single());
        break;
      case "invoice": {
        const project = id(form,"project"); flags.set("project",project);
        const amount = value(form,"amount",15);
        if (!/^\d{1,9}(\.\d{1,2})?$/.test(amount)) throw new Error("Invalid amount.");
        const [units,cents = ""] = amount.split(".");
        const amount_minor = Number(units)*100 + Number(cents.padEnd(2,"0"));
        const selected = await db.from("projects").select("currency,is_test").eq("id",project).single();
        if (selected.error || !selected.data) { error = selected.error; break; }
        ({error} = await db.from("invoices").insert({
          project_id:project,reference:value(form,"reference",60),category:option(form,"category",["deposit","milestone","final"]),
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
        const registered = await db.from("documents").insert({project_id:project,title,object_name}).select("id").single();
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
    if (form.get("task") === "approve") {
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
