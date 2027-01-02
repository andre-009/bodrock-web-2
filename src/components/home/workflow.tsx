"use client";

import { Arrow } from "@/components/ui/arrow";
import { useEffect, useState } from "react";
import { Button } from "../ui";
import { Select } from "../patterns";

const scenarios = {
  enquiry: { label: "Sales enquiry", input: "We need an online store and want to know where to start.", recommendation: "Commerce enquiry", action: "Stage a project brief and a reply for the sales team." },
  support: { label: "Support request", input: "Our storefront isn’t showing the new product collection.", recommendation: "Storefront support", action: "Stage a technical support ticket and an acknowledgement." },
};

type Scenario = keyof typeof scenarios;
type Phase = "ready" | "analysing" | "review" | "staged";

export function WorkflowLab() {
  const [scenario, setScenario] = useState<Scenario>("enquiry");
  const [phase, setPhase] = useState<Phase>("ready");
  const current = scenarios[scenario];
  const classified = phase === "review" || phase === "staged";
  const running = phase === "analysing";
  const action = {
    ready: "Run sample",
    analysing: "Running sample",
    review: "Approve sample handoff",
    staged: "Reset sample",
  }[phase];
  const status = {
    ready: "Ready to run",
    analysing: "Classifying sample",
    review: "Waiting for your review",
    staged: "Sample handoff staged",
  }[phase];

  useEffect(() => {
    if (phase !== "analysing") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--duration-story"));
    const timer = window.setTimeout(() => setPhase("review"), reduced ? 0 : duration || 0);
    return () => window.clearTimeout(timer);
  }, [phase]);

  function select(value: string) {
    if (value !== "enquiry" && value !== "support") return;
    setScenario(value);
    setPhase("ready");
  }

  function advance() {
    if (running) return;
    setPhase(phase === "ready" ? "analysing" : phase === "review" ? "staged" : "ready");
  }

  const steps = [
    { label: "Intake", state: phase === "ready" ? "current" : "done", icon: "M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4" },
    { label: "AI analysis", state: running ? "current" : classified ? "done" : "waiting", icon: "M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10z" },
    { label: "Human review", state: phase === "review" ? "current" : phase === "staged" ? "done" : "waiting", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M5 21v-2a7 5 0 0 1 14 0v2z" },
    { label: "Handoff", state: phase === "staged" ? "done" : "waiting", icon: "m3 7 9-4 9 4-9 4z M3 12l9 4 9-4 M3 17l9 4 9-4" },
  ];

  return <div className="studio-lab-panel">
    <div className="studio-lab-head">
      <div>
        <p className="studio-eyebrow">Workflow Lab</p>
        <h2 id="lab-title">See intelligence in action.</h2>
      </div>
      <div className="studio-lab-controls">
        <Select aria-label="Sample enquiry" value={scenario} onChange={event => select(event.currentTarget.value)}>
          {Object.entries(scenarios).map(([value, sample]) => <option key={value} value={value}>{sample.label}</option>)}
        </Select>
        <Button variant={phase === "staged" ? "secondary" : "primary"} onClick={advance} aria-disabled={running || undefined}>
          {running && <span className="bdl-spinner" aria-hidden="true" />}
          {action}
          {(phase === "ready" || phase === "review") && <> <Arrow /></>}
        </Button>
      </div>
    </div>
    <p className="studio-lab-note">Simulated AI workflow. No messages or records are created.</p>
    <ol className="studio-lab-steps" aria-label="Workflow stages">
      {steps.map(({label, state, icon}) => <li key={label} data-state={state} aria-current={state === "current" ? "step" : undefined}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>
        <strong>{label}</strong>
        <span className="studio-step-marker" aria-hidden="true">{state === "done" ? "✓" : ""}</span>
        {state !== "current" && <span className="sr-only">{state === "done" ? "Complete" : "Waiting"}</span>}
      </li>)}
    </ol>
    <div className="studio-lab-outcome" role="status">
      <strong>{status}</strong>
      <p>{classified ? `${current.recommendation}. ${current.action}` : current.input}</p>
    </div>
  </div>;
}
