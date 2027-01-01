"use client";

import { useEffect, useState } from "react";
import { Button } from "../ui";

const scenarios = {
  enquiry: { label: "Sales enquiry", source: "Website contact form", input: "We need an online store and want to know where to start.", recommendation: "Commerce enquiry", action: "Stage a project brief and a reply for the sales team." },
  support: { label: "Support request", source: "Shared inbox", input: "Our storefront isn’t showing the new product collection.", recommendation: "Storefront support", action: "Stage a technical support ticket and an acknowledgement." },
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

  function select(value: Scenario) {
    setScenario(value);
    setPhase("ready");
  }

  function advance() {
    if (running) return;
    setPhase(phase === "ready" ? "analysing" : phase === "review" ? "staged" : "ready");
  }

  return <div className="agency-console" data-phase={phase}>
    <div className="agency-console-bar">
      <span className="agency-console-mark" aria-hidden="true"><i /><i /><i /></span>
      <strong>Enquiry routing</strong>
      <span className="agency-console-state" role="status">{status}</span>
    </div>
    <div className="agency-console-body">
      <div className="agency-console-input">
        <div className="agency-scenario" role="group" aria-label="Sample enquiry">
          {(Object.keys(scenarios) as Scenario[]).map(value => <Button key={value} variant="ghost"
            aria-pressed={scenario === value} onClick={() => select(value)}>{scenarios[value].label}</Button>)}
        </div>
        <p className="home-meta">{current.source}</p>
        <blockquote>{current.input}</blockquote>
        <p className="agency-console-note">Simulated AI workflow. No messages or records are created.</p>
      </div>
      <ol className="agency-console-pipeline" aria-label="Workflow stages">
        <li data-state={phase === "ready" ? "current" : "done"}><span>Intake</span><small>Capture the request</small></li>
        <li data-state={phase === "analysing" ? "current" : classified ? "done" : "waiting"}><span>AI classification</span><small>{classified ? current.recommendation : "Identify the intent"}</small></li>
        <li data-state={phase === "review" ? "current" : phase === "staged" ? "done" : "waiting"}><span>Human review</span><small>{phase === "staged" ? "Approved in sample" : "Confirm the recommendation"}</small></li>
        <li data-state={phase === "staged" ? "done" : "waiting"}><span>Handoff</span><small>{phase === "staged" ? "Draft staged" : "Prepare the next step"}</small></li>
      </ol>
    </div>
    <div className="agency-console-footer">
      <p>{classified ? current.action : "Run a sample to see how an enquiry moves through the workflow."}</p>
      <Button variant={phase === "staged" ? "secondary" : "primary"} onClick={advance} aria-disabled={running || undefined}>
        {running && <span className="bdl-spinner" aria-hidden="true" />}
        {action}
        {(phase === "ready" || phase === "review") && <> <span aria-hidden="true">↗</span></>}
      </Button>
    </div>
  </div>;
}
