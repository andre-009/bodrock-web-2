"use client";
import { Button } from "../../components/ui";

export default function WorkspaceError({ reset }: {reset:()=>void}) {
  return <main className="workspace-access"><section className="workspace-access-panel">
    <h1>Workspace unavailable</h1><p role="alert">The request could not be completed.</p><Button onClick={reset}>Try again</Button>
  </section></main>;
}
