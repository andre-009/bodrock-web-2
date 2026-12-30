"use client";

import { useState } from "react";
import { Button } from "../ui";

const steps = [
  { label: "Capture", title: "Every enquiry starts in one place.", description: "A website form captures the enquiry and structures the contact and project details." },
  { label: "Qualify", title: "Give each lead a clear next step.", description: "An AI-assisted workflow classifies the enquiry against your criteria before anything moves forward." },
  { label: "Follow up", title: "Keep the team in the loop.", description: "Qualified enquiries can reach your CRM, create a follow-up draft, or trigger a sales alert." },
];

export function WorkflowSteps() {
  const [index, setIndex] = useState(0);
  const step = steps[index];

  return <div className="home-workflow-copy">
    <div className="home-filters" role="group" aria-label="Workflow steps">
      {steps.map(({ label }, i) => <Button key={label} variant={i === index ? "secondary" : "ghost"}
        aria-pressed={i === index} onClick={() => setIndex(i)}>{label}</Button>)}
    </div>
    <div aria-live="polite" className="home-step">
      <h3>{step.title}</h3>
      <p>{step.description}</p>
    </div>
  </div>;
}
