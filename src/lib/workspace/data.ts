import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, WorkspaceRow } from "./database.types";

type Result<T> = { data: T[] | null; error: unknown };
async function allRows<T>(page: (start: number,end: number) => PromiseLike<Result<T>>) {
  const rows:T[] = [];
  for (let start=0; ; start+=500) {
    const result=await page(start,start+499);
    if (result.error || !result.data) throw new Error("Workspace data unavailable.");
    rows.push(...result.data);
    if (result.data.length<500) return rows;
  }
}

export async function workspaceData(db: SupabaseClient<Database>, admin: boolean) {
  const [projects,organizations,milestones,agreements,pauses,invoices,payments,approvals,documents,changes,releases,notifications,leads,members] = await Promise.all([
    allRows<WorkspaceRow<"projects">>((a,b)=>db.from("projects").select("*").order("id").range(a,b)),
    allRows<WorkspaceRow<"organizations">>((a,b)=>db.from("organizations").select("*").order("id").range(a,b)),
    allRows<WorkspaceRow<"milestones">>((a,b)=>db.from("milestones").select("*").order("id").range(a,b)),
    allRows<WorkspaceRow<"agreements">>((a,b)=>db.from("agreements").select("*").order("id").range(a,b)),
    allRows<WorkspaceRow<"project_pauses">>((a,b)=>db.from("project_pauses").select("*").order("started_at").order("id").range(a,b)),
    allRows<WorkspaceRow<"invoices">>((a,b)=>db.from("invoices").select("*").order("id").range(a,b)),
    allRows<WorkspaceRow<"payments">>((a,b)=>db.from("payments").select("*").order("id").range(a,b)),
    allRows<WorkspaceRow<"approvals">>((a,b)=>db.from("approvals").select("*").order("id").range(a,b)),
    allRows<WorkspaceRow<"documents">>((a,b)=>db.from("documents").select("*").order("id").range(a,b)),
    allRows<WorkspaceRow<"change_requests">>((a,b)=>db.from("change_requests").select("*").order("id").range(a,b)),
    allRows<WorkspaceRow<"release_requests">>((a,b)=>db.from("release_requests").select("*").order("id").range(a,b)),
    allRows<WorkspaceRow<"notifications">>((a,b)=>db.from("notifications").select("*").order("created_at",{ascending:false}).order("id").range(a,b)),
    admin ? allRows<WorkspaceRow<"leads">>((a,b)=>db.from("leads").select("*").order("id").range(a,b)) : Promise.resolve([]),
    admin ? allRows<WorkspaceRow<"memberships">>((a,b)=>db.from("memberships").select("*").order("organization_id").order("user_id").range(a,b)) : Promise.resolve([]),
  ]);
  return { projects,organizations,milestones,agreements,pauses,invoices,payments,approvals,documents,changes,releases,notifications,leads,members };
}

export type WorkspaceData = Awaited<ReturnType<typeof workspaceData>>;
export function invoiceBalance(invoice: WorkspaceRow<"invoices">, payments: WorkspaceRow<"payments">[]) {
  return Math.max(0,invoice.amount_minor - payments.reduce((total, row) =>
    total + (row.invoice_id === invoice.id && row.state === "verified" ? row.amount_minor-row.refunded_minor : 0),0));
}
