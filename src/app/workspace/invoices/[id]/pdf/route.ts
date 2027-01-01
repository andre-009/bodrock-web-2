import { invoiceBalance } from "../../../../../lib/workspace/data";
import { uuidPattern } from "../../../../../lib/workspace/payments";
import { pdfDownload, pdfMoney } from "../../../../../lib/workspace/pdf";
import { workspaceIdentity } from "../../../../../lib/workspace/session";

export async function GET(_request: Request,{params}:{params:Promise<{id:string}>}) {
  const {id} = await params;
  const identity = await workspaceIdentity();
  if (!uuidPattern.test(id) || !identity || !["admin","client"].includes(identity.access ?? "")) return new Response(null,{status:404});
  const {db} = identity;
  const [bill,settlements] = await Promise.all([
    db.from("invoices").select("*").eq("id",id).single(),
    db.from("payments").select("*").eq("invoice_id",id),
  ]);
  if (bill.error || !bill.data) return new Response(null,{status:404});
  if (settlements.error) return new Response(null,{status:503});
  const invoice = bill.data;
  const project = await db.from("projects").select("name,organization_id").eq("id",invoice.project_id).single();
  if (project.error) return new Response(null,{status:404});
  const client = await db.from("organizations").select("name").eq("id",project.data.organization_id).single();
  if (client.error) return new Response(null,{status:404});
  return pdfDownload("Bodrock Web Design | Invoice",[
    ...(invoice.is_test ? ["TEST INVOICE - no real payment due",""] : []),
    `Invoice: ${invoice.reference}`,
    `Bill to: ${client.data.name}`,
    `Project: ${project.data.name}`,
    `Issued: ${invoice.created_at.slice(0,10)}     Due: ${invoice.due_on}`,
    `Billing stage: ${invoice.category}`,"",
    `Total: ${pdfMoney(invoice.amount_minor,invoice.currency)}`,
    `Outstanding: ${pdfMoney(invoiceBalance(invoice,settlements.data),invoice.currency)}`,
    "Bodrock Web Design | hello@bodrockwebdesign.com",
  ],invoice.reference);
}
