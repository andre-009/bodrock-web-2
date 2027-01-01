import { Link } from "../../../components/ui";
import { Select, TextArea } from "../../../components/patterns";
import { invoiceBalance, workspaceData } from "../../../lib/workspace/data";
import { requireWorkspace } from "../../../lib/workspace/session";
import { WorkspaceSubmit } from "../submit";
import { clientAction } from "../data-actions";
import { Field, Panel, Table, WorkspaceShell, dateLabel, label, money } from "../workspace-ui";

export default async function ClientWorkspace({searchParams}:{searchParams:Promise<{project?:string;notice?:string}>}) {
  const {db,user}=await requireWorkspace("client");
  const flags=await searchParams;
  const data=await workspaceData(db,false).catch(()=>null);
  const project=data?.projects.find(row=>row.id===flags.project) ?? (flags.project ? undefined : data?.projects[0]);
  const scoped = <T extends {project_id:string}>(rows:T[]) => rows.filter(row=>row.project_id===project?.id);
  return <WorkspaceShell role="client" account={user.email ?? "Client"} active="overview" notice={flags.notice}>
    <div className="workspace-heading"><h1>Your projects</h1></div>
    {!data ? <p className="workspace-message" role="alert">Could not load your projects. Refresh to retry.</p> : <>
      {data.projects.length>0 && <nav aria-label="Your projects"><ul className="workspace-project-nav">
        {data.projects.map(row=><li key={row.id}><Link variant={row.id===project?.id ? "primary" : "secondary"} aria-current={row.id===project?.id ? "page" : undefined} href={`/workspace/client?project=${row.id}`}>{row.name}</Link></li>)}
      </ul></nav>}
      {!project ? <Panel title="Project access"><p>{flags.project ? "This project is unavailable." : "Your assigned projects will appear here."}</p></Panel> : <>
        <Panel title={project.name}><p>{project.description}</p><p>Status: {label(project.state)}</p>
          <p>Release: {data.releases.some(row=>row.project_id===project.id && row.state==="authorized") ? "Authorized for development" : "Awaiting authorization"}</p>
        </Panel>
        <Panel title="Timeline"><Table columns={["Milestone","Due","Status"]} empty="No milestones have been scheduled." rows={scoped(data.milestones).map(row=>[row.title,dateLabel(row.due_on),label(row.state)])} /></Panel>
        <div className="workspace-overview-grid">
          <Panel title="Agreements"><Table columns={["Agreement","Signing status"]} empty="No agreements available." rows={scoped(data.agreements).map(row=>[row.title,row.signed_at ? dateLabel(row.signed_at) : "Awaiting signing"])} /></Panel>
          <Panel title="Documents"><ul className="workspace-attention">{scoped(data.documents).map(row=><li key={row.id}><Link href={`/workspace/documents/${row.id}`}>Download {row.title}</Link></li>)}</ul>
            {!scoped(data.documents).length && <p className="workspace-empty">No deliverable files shared yet.</p>}
          </Panel>
        </div>
        <Panel title="Invoices and payments"><Table columns={["Invoice","Due","Total","Balance","Payment status"]} empty="No invoices issued."
          rows={scoped(data.invoices).map(row=>{const balance=invoiceBalance(row,data.payments); return [row.reference,dateLabel(row.due_on),money(row.amount_minor,row.currency),money(balance,row.currency),balance===0 ? "Paid" : balance<row.amount_minor ? "Partially paid" : "Awaiting payment"];})} /></Panel>
        <Panel title="Deliverable approvals"><Table columns={["Deliverable","Status","Action"]} empty="No approvals requested." rows={scoped(data.approvals).map(row=>[row.title,label(row.state),
          row.state==="pending" ? <form key={row.id} action={clientAction}><input type="hidden" name="task" value="approve"/><input type="hidden" name="id" value={row.id}/><input type="hidden" name="project" value={project.id}/><WorkspaceSubmit variant="secondary">Approve {row.title}</WorkspaceSubmit></form> : dateLabel(row.decided_at),
        ])} /></Panel>
        <Panel title="Feedback and change requests">
          <Table columns={["Type","Message","Status"]} empty="No feedback or change requests." rows={scoped(data.changes).map(row=>[label(row.kind),row.body,label(row.state)])} />
          <form className="workspace-form workspace-admin-form" action={clientAction}>
            <input type="hidden" name="project" value={project.id} />
            <Field label="Request type"><Select name="kind"><option value="feedback">Feedback</option><option value="change">Change request</option></Select></Field>
            <Field label="Message"><TextArea name="body" maxLength={3000} required /></Field>
            <WorkspaceSubmit>Send to Bodrock</WorkspaceSubmit>
          </form>
        </Panel>
      </>}
      <Panel title="Notifications"><Table columns={["Notification","Date"]} empty="You have no notifications." rows={data.notifications.map(row=>[row.title,dateLabel(row.created_at)])} /></Panel>
    </>}
  </WorkspaceShell>;
}
