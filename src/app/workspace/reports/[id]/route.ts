import { invoiceBalance, workspaceData } from "../../../../lib/workspace/data";
import { uuidPattern } from "../../../../lib/workspace/payments";
import { pdfDownload, pdfMoney } from "../../../../lib/workspace/pdf";
import { workspaceIdentity } from "../../../../lib/workspace/session";

export async function GET(_request: Request,{params}:{params:Promise<{id:string}>}) {
  const {id} = await params;
  const identity = await workspaceIdentity();
  if (!uuidPattern.test(id) || !identity || !["admin","client"].includes(identity.access ?? "")) return new Response(null,{status:404});
  const accessible = await identity.db.from("projects").select("id").eq("id",id).single();
  if (accessible.error) return new Response(null,{status:404});
  const [snapshot,checklist] = await Promise.all([
    workspaceData(identity.db,false).catch(()=>null),
    identity.db.rpc("workspace_release_checklist",{project:id}).single(),
  ]);
  const project = snapshot?.projects.find(row=>row.id===id);
  if (!snapshot || !project || checklist.error) return new Response(null,{status:503});
  const approvals = snapshot.approvals.filter(row=>row.project_id===id);
  const release = snapshot.releases.find(row=>row.project_id===id);
  const open = snapshot.invoices.filter(row=>row.project_id===id)
    .reduce((sum,row)=>sum+invoiceBalance(row,snapshot.payments),0);
  const checks = checklist.data;
  return pdfDownload("Bodrock | Project closeout",[
    ...(project.is_test ? ["TEST WORKSPACE RECORD",""] : []),
    `Project: ${project.name}`,`Generated: ${new Date().toISOString().slice(0,10)}`,
    `Project status: ${project.state}     Deadline: ${project.deadline ?? "Unscheduled"}`,
    `Outstanding balance: ${pdfMoney(open,project.currency)}`,
    `Recorded handover authorization: ${release?.authorized_at ?? "Pending"}`,
    `Current handover clearance: ${release?.state==="authorized" && checks.agreement && checks.deposit &&
      checks.milestones && checks.acceptance && checks.final_payment ? "Cleared" : "Blocked"}`,
    ...[["Agreement",checks.agreement],["Deposit",checks.deposit],["Milestones",checks.milestones],
      ["Client acceptance",checks.acceptance],["Final payment",checks.final_payment]].map(([label,passed])=>`${label}: ${passed?"Complete":"Outstanding"}`),
    "","Acceptance and approvals",...approvals.map(row=>`${row.title} - ${row.state}${row.decided_at ? " | " + row.decided_at : ""}`),
    "","Project pauses",...snapshot.pauses.filter(row=>row.project_id===id)
      .map(row=>`${row.started_at} to ${row.ended_at ?? "present"}: ${row.reason}`),
  ],"closeout-"+id);
}
