import { invoiceBalance, workspaceData } from "../../../../lib/workspace/data";
import { workspaceIdentity } from "../../../../lib/workspace/session";

function cell(value: string | number) {
  const raw = String(value);
  const protectedValue = /^[\s]*[=+@-]/.test(raw) || /^[\t\r\n]/.test(raw) ? "'" + raw : raw;
  return '"' + protectedValue.replaceAll('"','""') + '"';
}

export async function GET() {
  const identity = await workspaceIdentity();
  if (identity?.access!=="admin") return new Response(null,{status:404});
  const data = await workspaceData(identity.db,true).catch(()=>null);
  if (!data) return new Response(null,{status:503});
  const rows = [["Reference","Project","Environment","Currency","Invoiced (minor units)","Outstanding (minor units)","Due"],
    ...data.invoices.map(row=>[row.reference,data.projects.find(project=>project.id===row.project_id)?.name ?? "",
      row.is_test ? "Test" : "Live",row.currency,row.amount_minor,invoiceBalance(row,data.payments),row.due_on])];
  return new Response(rows.map(row=>row.map(cell).join(",")).join("\r\n"),{headers:{
    "Content-Type":"text/csv; charset=utf-8","Content-Disposition":"attachment; filename=workspace-finance.csv",
    "Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff",
  }});
}
