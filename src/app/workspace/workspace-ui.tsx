import Image from "next/image";
import { cloneElement, useId, type ReactElement } from "react";
import { Button, Link } from "../../components/ui";
import { ThemeControl } from "../../components/home/theme-control";
import { signOut } from "./auth-actions";

export const workspaceSections = [
  ["overview","Overview"], ["leads","Leads"], ["projects","Projects"], ["clients","Clients"],
  ["agreements","Agreements"], ["invoices","Invoices"], ["approvals","Approvals"],
  ["automations","Automations"], ["settings","Settings"],
] as const;
export type Section = (typeof workspaceSections)[number][0];

const notices: Record<string,string> = {
  "payment-pending": "Payment is confirmed only after verification by the provider. Refresh to check your balance.",
  "payment-unavailable": "Test checkout is unavailable or another checkout is already open. Check the invoice balance before retrying.",
  saved:"Changes saved.", invited:"Invitation sent.", released:"Development release authorized.",
  duplicate:"A record with this reference already exists.", invalid:"Check the information you entered and try again.",
  failed:"The change could not be saved. Refresh and try again.", requirements:"Check the earlier delivery requirements before changing this record.",
  "invitations-offline":"Invitations are unavailable until the development email service is configured.",
  "invite-failed":"The invitation could not be sent. Verify the email and check whether it already has an invitation.",
  "membership-failed":"The user was invited, but access could not be assigned. Review the membership before asking them to sign in.",
  "release-blocked":"Release is blocked. Complete all agreement, payment and approval requirements first.",
  "approval-blocked":"This approval is unavailable. Check the earlier delivery stages.",
  "upload-failed":"The upload failed. Try again with a supported file under 1 MB.",
};

export function WorkspaceShell({ role, active, account, children, notice }: {
  role:"admin"|"client"; active:Section; account:string; children:React.ReactNode; notice?:string;
}) {
  return <div className="workspace-shell" id="workspace-top">
    <a className="home-skip" href="#workspace-main">Skip to content</a>
    <aside className="workspace-sidebar">
      <Link href={`/workspace/${role}`} className="workspace-brand">
        <Image src="/images/bodrock-symbol.png" alt="" width={36} height={36} />
        <span>Bodrock Workspace<small>{role === "admin" ? "Project operations" : "Client dashboard"}</small></span>
      </Link>
      {role === "admin" && <nav aria-label="Workspace navigation">
        <ul>{workspaceSections.map(([key,label]) => <li key={key}>
          <Link href={`/workspace/admin?section=${key}`} aria-current={active === key ? "page" : undefined}>{label}</Link>
        </li>)}</ul>
      </nav>}
      <div className="workspace-account">
        <span>{account}</span>
        <form action={signOut}><Button type="submit" variant="ghost">Sign out</Button></form>
      </div>
    </aside>
    <main id="workspace-main" className="workspace-content">
      <header className="workspace-toolbar"><span>{role === "admin" ? "Workspace administration" : "Client Workspace"}</span><ThemeControl /></header>
      {notice && notices[notice] && <p className="workspace-message" role="status">{notices[notice]}</p>}
      {children}
    </main>
  </div>;
}

export function Panel({ title, children }: { title:string; children:React.ReactNode }) {
  return <section className="workspace-panel"><h2>{title}</h2>{children}</section>;
}

export function Field({ label, children }: { label:string; children:ReactElement<{ id?: string }> }) {
  const inputId = useId();
  return <div className="workspace-field">
    <label htmlFor={inputId}>{label}</label>
    {cloneElement(children, {id:inputId})}
  </div>;
}

export function Table({ columns, rows, empty }: {columns:string[];rows:React.ReactNode[][];empty:string}) {
  if (!rows.length) return <p className="workspace-empty">{empty}</p>;
  return <div className="workspace-table-wrap" tabIndex={0} role="region" aria-label={columns.join(", ")}>
    <table className="workspace-table" role="table">
      <thead role="rowgroup"><tr role="row">{columns.map(column => <th key={column} scope="col" role="columnheader">{column}</th>)}</tr></thead>
      <tbody role="rowgroup">{rows.map((row,i) => <tr key={i} role="row">{row.map((cell,j) => <td key={j} role="cell">
        <span className="workspace-cell-label" aria-hidden="true">{columns[j]}</span><div className="workspace-cell-content">{cell}</div>
      </td>)}</tr>)}</tbody>
    </table>
  </div>;
}

export function money(minor: number, currency:string) {
  return new Intl.NumberFormat("en",{style:"currency",currency,maximumFractionDigits:2}).format(minor / 100);
}

export function dateLabel(date: string | null) {
  return date ? new Intl.DateTimeFormat("en",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(date)) : "No date";
}

export function label(value: string) { return value.replaceAll("_"," ").replace(/^./, first => first.toUpperCase()); }
