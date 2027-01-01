import { agencyEmail } from "../../content/agency";
import { Link } from "../ui";

export function WorkspaceIntro() {
  return <section id="workspace" className="studio-workspace" aria-labelledby="workspace-title">
    <div className="studio-workspace-copy">
      <h2 id="workspace-title">Your project.<br />Always in view.</h2>
      <p>Bodrock Workspace will bring milestones, deliverable approvals and invoices together in one secure place.</p>
      <Link href={`mailto:${agencyEmail}?subject=Bodrock%20Workspace`} variant="secondary">Ask about Workspace</Link>
    </div>
    <figure className="studio-workspace-figure">
      <figcaption>Workspace concept</figcaption>
      <div className="studio-window" aria-hidden="true">
        <div className="studio-window-bar"><span /><span /><span /></div>
        <div className="studio-window-body">
          <div className="studio-window-sidebar">
            {/* The decorative concept uses CSS for the same approved symbol. */}
            <span className="studio-window-logo" />
            <strong>Overview</strong><span>Projects</span><span>Agreements</span><span>Invoices</span>
          </div>
          <div className="studio-window-content">
            <strong>Project overview</strong>
            <div className="studio-window-grid">
              <div className="studio-window-panel">
                <strong>Milestones</strong>
                <span><i /> Discovery & planning</span>
                <span><i /> Design & prototype</span>
                <span>Build & integration</span>
                <span>Acceptance & launch</span>
              </div>
              <div className="studio-window-panel">
                <strong>Release checklist</strong>
                <span>Agreement</span>
                <span>Acceptance</span>
                <span>Final payment</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  </section>;
}
