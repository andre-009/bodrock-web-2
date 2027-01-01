import { Input, Link } from "../../../components/ui";
import { Select, TextArea } from "../../../components/patterns";
import { invoiceBalance, workspaceData } from "../../../lib/workspace/data";
import { requireWorkspace } from "../../../lib/workspace/session";
import { WorkspaceSubmit } from "../submit";
import { testKey } from "../../../lib/workspace/payments";
import { clientAction, payWorkspaceInvoice } from "../data-actions";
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
          <p>Project deadline: {dateLabel(project.deadline)} · Feedback deadline: {dateLabel(project.feedback_due_on)}</p>
          <p><Link href={`/workspace/reports/${project.id}`}>Download project closeout report</Link></p>
          <p>Release: {data.releases.some(row=>row.project_id===project.id && row.state==="authorized") ? "Authorized for development" : "Awaiting authorization"}</p>
        </Panel>
        <Panel title="Timeline">
          {scoped(data.pauses).map(row=><p key={row.id}>Paused {dateLabel(row.started_at)}{row.ended_at ? ` · Resumed ${dateLabel(row.ended_at)}` : ""}. {row.reason}</p>)}
          <Table columns={["Milestone","Due","Status"]} empty="No milestones have been scheduled." rows={scoped(data.milestones).map(row=>[row.title,dateLabel(row.due_on),label(row.state)])} /></Panel>
        <div className="workspace-overview-grid">
          <Panel title="Agreements">
            {!scoped(data.agreements).length && <p>No agreements available.</p>}
            {scoped(data.agreements).map(row=><details key={row.id} className="workspace-details">
              <summary>{row.title}</summary>
              {row.terms?.split(/\r?\n/).filter(Boolean).map((paragraph,index)=><p key={index}>{paragraph}</p>)}
              {row.signed_at ? <p>Accepted by {row.signer_name ?? "client"} on {dateLabel(row.signed_at)}.</p>
                : row.terms ? <form className="workspace-form" action={clientAction}>
                  <input type="hidden" name="task" value="sign-agreement" />
                  <input type="hidden" name="project" value={project.id} /><input type="hidden" name="id" value={row.id} />
                  <Field label="Your full name"><Input name="signer" maxLength={140} autoComplete="name" required /></Field>
                  <Field label="I have read and accept these terms"><input name="accept" type="checkbox" required /></Field>
                  <WorkspaceSubmit>Accept agreement</WorkspaceSubmit>
                </form> : <p>Ask Bodrock to provide the agreement terms.</p>}
            </details>)}
          </Panel>
          <Panel title="Documents"><ul className="workspace-attention">{scoped(data.documents).map(row=><li key={row.id}><Link href={`/workspace/documents/${row.id}`}>Download {row.title}</Link></li>)}</ul>
            {!scoped(data.documents).length && <p className="workspace-empty">No deliverable files shared yet.</p>}
          </Panel>
        </div>
        <Panel title="Invoices and payments"><Table columns={["Invoice","Milestone","Due","Total","Balance","Payment"]} empty="No invoices issued."
          rows={scoped(data.invoices).map(row=>{
            const balance=invoiceBalance(row,data.payments);
            const gateways=(["stripe","paystack"] as const).filter(gateway=>
              row.is_test && testKey(gateway) && (gateway==="stripe" || row.currency==="NGN"));
            return [<Link key={row.id} href={`/workspace/invoices/${row.id}/pdf`}>{row.reference} PDF</Link>,
              data.milestones.find(m=>m.id===row.milestone_id)?.title ?? label(row.category),
              dateLabel(row.due_on),money(row.amount_minor,row.currency),money(balance,row.currency),
              balance===0 ? "Paid" : gateways.length ? <form key={row.id} action={payWorkspaceInvoice} className="workspace-form">
                <input type="hidden" name="id" value={row.id}/><input type="hidden" name="project" value={project.id}/>
                <Field label="Test payment provider"><Select name="provider">{gateways.map(gateway=><option key={gateway} value={gateway}>{label(gateway)}</option>)}</Select></Field>
                <WorkspaceSubmit variant="secondary">Open test checkout</WorkspaceSubmit>
              </form> : "Awaiting payment"];
          })} /></Panel>
        <Panel title="Deliverable approvals"><Table columns={["Deliverable","Status","Action"]} empty="No approvals requested." rows={scoped(data.approvals).map(row=>[row.title,label(row.state),
          row.state==="pending" ? <form key={row.id} action={clientAction}><input type="hidden" name="task" value="approve"/><input type="hidden" name="id" value={row.id}/><input type="hidden" name="project" value={project.id}/><WorkspaceSubmit variant="secondary">Approve {row.title}</WorkspaceSubmit></form> : dateLabel(row.decided_at),
        ])} /></Panel>
        <Panel title="Feedback and change requests">
          <Table columns={["Type","Message","Status or quote"]} empty="No feedback or change requests." rows={scoped(data.changes).map(row=>[label(row.kind),row.body,
            row.accepted_at ? "Accepted and invoiced" : row.quote_minor && row.quote_due_on && row.state==="reviewed"
              ? <form key={row.id} action={clientAction} className="workspace-form">
                <p>{money(row.quote_minor,project.currency)} · Due {dateLabel(row.quote_due_on)}</p>
                <input type="hidden" name="task" value="accept-change"/><input type="hidden" name="project" value={project.id}/>
                <input type="hidden" name="id" value={row.id}/><input type="hidden" name="quotedMinor" value={row.quote_minor}/>
                <input type="hidden" name="date" value={row.quote_due_on}/><WorkspaceSubmit variant="secondary">Accept additional charge</WorkspaceSubmit>
              </form> : label(row.state)])} />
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
