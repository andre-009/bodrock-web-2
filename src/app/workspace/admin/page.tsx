import type { CSSProperties } from "react";
import { Button, Input, Link } from "../../../components/ui";
import { Select, TextArea } from "../../../components/patterns";
import { invoiceBalance, workspaceData, type WorkspaceData } from "../../../lib/workspace/data";
import type { WorkspaceRow } from "../../../lib/workspace/database.types";
import { requireWorkspace } from "../../../lib/workspace/session";
import { WorkspaceSubmit } from "../submit";
import { adminAction } from "../data-actions";
import { Field, Panel, Table, WorkspaceShell, dateLabel, label, money, workspaceSections, type Section } from "../workspace-ui";

type Project = WorkspaceRow<"projects">;
type Flags = { section?:string; project?:string; month?:string; currency?:string; notice?:string };
type Checklist = {agreement:boolean; deposit:boolean; milestones:boolean; acceptance:boolean; final_payment:boolean};
const currencies = ["NGN","USD","GBP","EUR"];
const projectStates = ["planned","active","review","completed","archived"];

function Details({ title, children }: {title:string;children:React.ReactNode}) {
  return <details className="workspace-details"><summary>{title}</summary>{children}</details>;
}

function Form({task,section,project,children,submit}: {
  task:string; section:Section; project?:string; children?:React.ReactNode; submit:string;
}) {
  return <form action={adminAction} className="workspace-form workspace-admin-form">
    <input type="hidden" name="task" value={task} /><input type="hidden" name="section" value={section} />
    {project && <input type="hidden" name="project" value={project} />}
    {children}<WorkspaceSubmit>{submit}</WorkspaceSubmit>
  </form>;
}

function ProjectControl({ project, projects }: {project?:string; projects:Project[]}) {
  if (project) return null;
  return <Field label="Project"><Select name="project" defaultValue="" required>
    <option value="" disabled>Select a project</option>
    {projects.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
  </Select></Field>;
}

function ProjectEdit({ project, data }: {project:Project;data:WorkspaceData}) {
  const milestones = data.milestones.filter(row=>row.project_id===project.id);
  return <>
    <Panel title={project.name}>
      <Form task="update-project" section="projects" project={project.id} submit="Save project">
        <Field label="Project name"><Input name="name" defaultValue={project.name} maxLength={140} required /></Field>
        <Field label="Description"><TextArea name="description" defaultValue={project.description} maxLength={3000} /></Field>
        <Field label="Project status"><Select name="state" defaultValue={project.state}>{projectStates.map(state=><option key={state}>{state}</option>)}</Select></Field>
      </Form>
    </Panel>
    <Panel title="Milestones">
      <Table columns={["Milestone","Due","Update status"]} empty="No milestones added." rows={milestones.map(row=>[
        row.title,dateLabel(row.due_on),
        <Form key={row.id} task="milestone-update" section="projects" project={project.id} submit="Update">
          <input type="hidden" name="id" value={row.id} /><Field label={`Status for ${row.title}`}><Select name="state" defaultValue={row.state}>{["planned","active","ready","complete"].map(state=><option key={state}>{state}</option>)}</Select></Field>
        </Form>,
      ])} />
      <Details title="Add milestone"><Form task="milestone" section="projects" project={project.id} submit="Add milestone">
        <Field label="Milestone title"><Input name="title" maxLength={140} required /></Field>
        <Field label="Due date"><Input name="date" type="date" /></Field>
      </Form></Details>
    </Panel>
    <Panel title="Deliverables and documents">
      <Table columns={["Document","File"]} empty="No documents shared." rows={data.documents.filter(row=>row.project_id===project.id).map(row=>[row.title,<Link key={row.id} href={`/workspace/documents/${row.id}`}>Download {row.title}</Link>])} />
      <Details title="Share a document"><Form task="document" section="projects" project={project.id} submit="Upload document">
        <Field label="Document title"><Input name="title" maxLength={180} required /></Field>
        <Field label="PDF, PNG, JPEG or text file up to 1 MB"><Input name="file" type="file" accept="application/pdf,image/png,image/jpeg,text/plain" required /></Field>
      </Form></Details>
    </Panel>
    <Panel title="Client feedback and changes">
      <Table columns={["Type","Message","Status"]} empty="No feedback or changes received." rows={data.changes.filter(row=>row.project_id===project.id).map(row=>[label(row.kind),row.body,label(row.state)])} />
    </Panel>
  </>;
}

function AdminOverview({ data, flags, project, checks }: {data:WorkspaceData;flags:Flags;project?:Project;checks?:Checklist}) {
  const selectedCurrency = currencies.includes(flags.currency ?? "") ? flags.currency! : "NGN";
  const today = new Date().toISOString().slice(0,10);
  const month = /^20\d{2}-(0[1-9]|1[012])$/.test(flags.month ?? "") ? flags.month! : today.slice(0,7);
  const year = Number(month.slice(0,4)); const monthIndex = Number(month.slice(5))-1;
  const period = Array.from({length:6},(_,index)=>new Date(Date.UTC(year,monthIndex-5+index,1)).toISOString().slice(0,7));
  const payments = data.payments.filter(row=>row.currency===selectedCurrency && row.state==="verified");
  const series = period.map(value=>({ value, amount:payments.reduce((sum,payment)=>sum + (payment.verified_at.startsWith(value) ? payment.amount_minor : 0),0) }));
  const scale = Math.max(1,...series.map(item=>item.amount));
  const currencyInvoices = data.invoices.filter(row=>row.currency===selectedCurrency);
  const outstanding = currencyInvoices.reduce((sum,row)=>sum+invoiceBalance(row,data.payments),0);
  const overdue = currencyInvoices.filter(row=>row.due_on<today && invoiceBalance(row,data.payments)>0).length;
  const approvalCount = data.approvals.filter(row=>row.state==="pending").length;
  const gotRelease = data.releases.some(row=>row.project_id===project?.id && row.state==="authorized");
  const requirements = checks ? [
    ["Signed agreement",checks.agreement],["Cleared deposit",checks.deposit],["Milestone approvals",checks.milestones],
    ["Client acceptance",checks.acceptance],["Final payment",checks.final_payment],
  ] as const : [];
  return <>
    <div className="workspace-heading"><h1>Overview</h1>
      <form className="workspace-filters" action="/workspace/admin" method="get">
        {project && <input type="hidden" name="project" value={project.id} />}
        <Field label="Month"><Input type="month" name="month" defaultValue={month} /></Field>
        <Field label="Currency"><Select name="currency" defaultValue={selectedCurrency}>{currencies.map(item=><option key={item}>{item}</option>)}</Select></Field>
        <Button type="submit" variant="secondary">Apply</Button>
      </form>
    </div>
    <dl className="workspace-metrics">
      <div><dt>Outstanding invoices</dt><dd>{money(outstanding,selectedCurrency)}</dd></div>
      <div><dt>Received in selected month</dt><dd>{money(series.at(-1)?.amount ?? 0,selectedCurrency)}</dd></div>
      <div><dt>Active projects</dt><dd>{data.projects.filter(row=>row.state==="active" || row.state==="review").length}</dd></div>
    </dl>
    <div className="workspace-overview-grid">
      <Panel title="Collections">
        <ul className="workspace-chart" aria-label={`Collections in ${selectedCurrency}`}>
          {series.map(item=><li key={item.value}><span className="workspace-chart-track" aria-hidden="true"><span style={{"--collection-fill": (100 * item.amount / scale) + "%"} as CSSProperties} /></span><span>{item.value}</span><small>{money(item.amount,selectedCurrency)}</small></li>)}
        </ul>
      </Panel>
      <Panel title="Needs attention"><ul className="workspace-attention">
        <li><Link href="/workspace/admin?section=invoices">{overdue} overdue {overdue===1 ? "invoice" : "invoices"}</Link></li>
        <li><Link href="/workspace/admin?section=approvals">{approvalCount} pending {approvalCount===1 ? "approval" : "approvals"}</Link></li>
      </ul></Panel>
    </div>
    <Panel title="Project delivery">
      <Table columns={["Project","Progress","Next milestone","Balance","Status"]} empty="Create a project to start tracking delivery."
        rows={data.projects.map(item=>{
          const milestones = data.milestones.filter(row=>row.project_id===item.id);
          const complete = milestones.filter(row=>row.state==="complete").length;
          const next = milestones.filter(row=>row.state!=="complete").sort((a,b)=>(a.due_on ?? "9999").localeCompare(b.due_on ?? "9999"))[0];
          const balance=data.invoices.filter(row=>row.project_id===item.id).reduce((sum,row)=>sum+invoiceBalance(row,data.payments),0);
          return [<Link key={item.id} href={`/workspace/admin?project=${item.id}&month=${month}&currency=${selectedCurrency}#release`}>{item.name}</Link>,
            milestones.length ? <span key="progress" className="workspace-progress"><progress max={milestones.length} value={complete} aria-label={`${complete} of ${milestones.length} milestones complete`} />{Math.round(complete/milestones.length*100)}%</span> : "No milestones",
            next ? `${next.title} · ${dateLabel(next.due_on)}` : "—",money(balance,item.currency),label(item.state)];
        })} />
    </Panel>
    <div id="release"><Panel title="Release checklist">
      {!project || !checks ? <p className="workspace-empty">Select a project to check release requirements.</p> : <div className="workspace-release">
        <div><strong>{project.name}</strong><p>{project.description}</p></div>
        <ul>{requirements.map(([text,done])=><li key={text}><span aria-hidden="true">{done ? "✓" : "○"}</span> {text}<small>{done ? "Complete" : "Outstanding"}</small></li>)}</ul>
        <div>
          {gotRelease ? <p>Development release authorized.</p>
          : requirements.every(([,done])=>done) && project.is_test
            ? <Form task="release" section="overview" project={project.id} submit="Authorize development release" />
            : <><p>Release requirements outstanding.</p><Button disabled>Authorize release</Button></>}
        </div>
      </div>}
    </Panel></div>
  </>;
}

function AdminSection({ section,data,project,activity }: {section:Section;data:WorkspaceData;project?:Project;activity:WorkspaceRow<"audit_logs">[]}) {
  const projectName = (id:string) => data.projects.find(row=>row.id===id)?.name ?? "Project";
  const clients = data.organizations.map(row=><option key={row.id} value={row.id}>{row.name}</option>);
  if (section==="projects") return <>
    <div className="workspace-heading"><h1>Projects</h1></div>
    <Panel title="Project register"><Table columns={["Project","Client","Status"]} empty="No projects yet." rows={data.projects.map(row=>[
      <Link key={row.id} href={`/workspace/admin?section=projects&project=${row.id}`}>{row.name}</Link>,
      data.organizations.find(org=>org.id===row.organization_id)?.name ?? "—",label(row.state),
    ])} />
    {clients.length ? <Details title="New project"><Form task="create-project" section={section} submit="Create project">
      <Field label="Project name"><Input name="name" maxLength={140} required /></Field>
      <Field label="Client"><Select name="organization" defaultValue="" required><option value="" disabled>Select a client</option>{clients}</Select></Field>
      <Field label="Currency"><Select name="currency">{currencies.map(value=><option key={value}>{value}</option>)}</Select></Field>
      <Field label="Description"><TextArea name="description" maxLength={3000} /></Field>
    </Form></Details> : <Link href="/workspace/admin?section=clients">Create a client first</Link>}</Panel>
    {project && <ProjectEdit project={project} data={data} />}
  </>;
  if (section==="clients") return <><h1>Clients</h1>
    <Panel title="Client organizations">
      {data.organizations.length===0 && <p className="workspace-empty">No client organizations yet.</p>}
      {data.organizations.map(org=><Details key={org.id} title={org.name}>
        <p>{data.members.filter(member=>member.organization_id===org.id).length} invited or active members</p>
        <Form task="update-client" section={section} submit="Save client">
          <input type="hidden" name="id" value={org.id} />
          <Field label="Organization name"><Input name="name" defaultValue={org.name} maxLength={120} required /></Field>
          <Field label="Billing email"><Input name="email" defaultValue={org.billing_email ?? ""} type="email" maxLength={254} required /></Field>
        </Form>
      </Details>)}
      <Details title="New client"><Form task="create-client" section={section} submit="Create client">
        <Field label="Organization name"><Input name="name" maxLength={120} required /></Field>
        <Field label="Billing email"><Input name="email" type="email" maxLength={254} required /></Field>
      </Form></Details>
    </Panel>
    {clients.length>0 && <Panel title="Invite a client"><Form task="invite" section={section} submit="Send invitation">
      <Field label="Client organization"><Select name="organization" defaultValue="" required><option value="" disabled>Select a client</option>{clients}</Select></Field>
      <Field label="Invitee email"><Input name="email" type="email" maxLength={254} required /></Field>
    </Form></Panel>}
  </>;
  if (section==="leads") return <><h1>Leads</h1><Panel title="Lead register">
    <Table columns={["Name","Email","Source","Status"]} empty="No leads recorded." rows={data.leads.map(row=>[row.name,row.email,row.source,
      <Form key={row.id} task="lead-state" section={section} submit="Update"><input type="hidden" name="id" value={row.id} /><Field label={`Status for ${row.name}`}><Select name="state" defaultValue={row.state}>{["new","contacted","qualified","closed"].map(state=><option key={state}>{state}</option>)}</Select></Field></Form>])} />
    <Details title="Add lead"><Form task="lead" section={section} submit="Create lead"><Field label="Name"><Input name="name" required maxLength={120}/></Field><Field label="Email"><Input name="email" type="email" required maxLength={254}/></Field><Field label="Notes"><TextArea name="note" maxLength={3000}/></Field></Form></Details>
  </Panel></>;
  if (section==="agreements") return <><h1>Agreements</h1><Panel title="Agreement register">
    <Table columns={["Agreement","Project","Signed"]} empty="No agreements recorded." rows={data.agreements.map(row=>[row.title,projectName(row.project_id),row.signed_at ? dateLabel(row.signed_at) :
      <Form key={row.id} task="agreement-signed" section={section} submit="Record signed agreement"><input type="hidden" name="id" value={row.id} /></Form>])} />
    {data.projects.length>0 && <Details title="Add agreement"><Form task="agreement" section={section} submit="Add agreement">
      <ProjectControl projects={data.projects} /><Field label="Agreement title"><Input name="title" required maxLength={140}/></Field><Field label="Agreement already signed"><input name="signed" type="checkbox"/></Field>
    </Form></Details>}
  </Panel></>;
  if (section==="invoices") return <><h1>Invoices</h1><Panel title="Invoice register">
    <Table columns={["Reference","Project","Category","Amount","Balance","Due"]} empty="No invoices recorded." rows={data.invoices.map(row=>[row.reference,projectName(row.project_id),label(row.category),money(row.amount_minor,row.currency),money(invoiceBalance(row,data.payments),row.currency),dateLabel(row.due_on)])} />
    {data.projects.length>0 && <Details title="Create invoice"><Form task="invoice" section={section} submit="Create invoice">
      <ProjectControl projects={data.projects} /><Field label="Invoice reference"><Input name="reference" required maxLength={60}/></Field>
      <Field label="Invoice category"><Select name="category"><option value="deposit">Deposit</option><option value="milestone">Milestone</option><option value="final">Final</option></Select></Field>
      <Field label="Amount in project currency"><Input name="amount" inputMode="decimal" required maxLength={15}/></Field><Field label="Due date"><Input name="date" type="date" required /></Field>
    </Form></Details>}
  </Panel></>;
  if (section==="approvals") return <><h1>Approvals</h1><Panel title="Approval register">
    <Table columns={["Request","Project","Type","Status"]} empty="No approvals requested." rows={data.approvals.map(row=>[row.title,projectName(row.project_id),label(row.kind),label(row.state)])} />
    {data.projects.length>0 && <Details title="Request acceptance or milestone approval"><Form task="approval" section={section} submit="Request approval">
      <ProjectControl projects={data.projects} /><Field label="Request title"><Input name="title" required maxLength={140}/></Field>
      <Field label="Approval type"><Select name="kind"><option value="acceptance">Project acceptance</option><option value="milestone">Milestone approval</option></Select></Field>
      <Field label="Milestone for milestone approval"><Select name="milestone" defaultValue=""><option value="">Select a milestone</option>{data.milestones.map(item=><option key={item.id} value={item.id}>{projectName(item.project_id)} · {item.title}</option>)}</Select></Field>
    </Form></Details>}
  </Panel></>;
  if (section==="automations") return <><h1>Automations</h1><Panel title="Integration status"><p className="workspace-empty">No automations are connected to this Workspace.</p></Panel></>;
  return <><h1>Settings</h1><Panel title="Access and environment"><dl className="workspace-status-list"><div><dt>Access</dt><dd>Administrator with MFA</dd></div><div><dt>Payments and releases</dt><dd>Development only</dd></div></dl></Panel><Panel title="Recent audit activity"><Table columns={["Record type","Operation","Date"]} empty="No actions recorded." rows={activity.map(row=>[label(row.table_name),label(row.operation.toLowerCase()),dateLabel(row.created_at)])} /></Panel></>;
}

export default async function Admin({searchParams}:{searchParams:Promise<Flags>}) {
  const {db,user} = await requireWorkspace("admin");
  const flags=await searchParams;
  const section=workspaceSections.find(([key])=>key===flags.section)?.[0] ?? "overview";
  const data=await workspaceData(db,true).catch(()=>null);
  const project=data?.projects.find(item=>item.id===flags.project) ?? (section==="overview" ? data?.projects[0] : undefined);
  const checks = project && section==="overview" ? (await db.rpc("workspace_release_checklist",{project:project.id})).data?.[0] : undefined;
  const activity = section === "settings" ? (await db.from("audit_logs").select("*").order("id",{ascending:false}).limit(15)).data ?? [] : [];
  return <WorkspaceShell role="admin" account={user.email ?? "Administrator"} active={section} notice={flags.notice}>
    {!data ? <p role="alert" className="workspace-message">Could not load Workspace records. Refresh to retry.</p>
      : section==="overview" ? <AdminOverview data={data} flags={flags} project={project} checks={checks} /> : <AdminSection section={section} data={data} project={project} activity={activity} />}
  </WorkspaceShell>;
}
