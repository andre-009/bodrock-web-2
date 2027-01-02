"use client";

import { Arrow } from "@/components/ui/arrow";
import { useState, type FormEvent } from "react";
import { agencyEmail, services, type ServiceId } from "../../content/agency";
import { FormField, Select, TextArea } from "../patterns";
import { Button, Input, Link, Stack } from "../ui";

export function BriefForm({ initialService }: { initialService?: ServiceId }) {
  const [draft, setDraft] = useState("");
  const [feedback, setFeedback] = useState("");

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const read = (field: string) => String(values.get(field) ?? "").trim();
    const name = read("name");
    const email = read("email");
    const message = read("project");
    const service = services.find(item => item.id === read("service"))?.name ?? "Custom project";
    if (!name || !email || !message) {
      setDraft("");
      setFeedback("Please enter your name, email and a project description.");
      return;
    }
    const body = ["Name: " + name, "Reply email: " + email, "Service: " + service, "", message].join("\r\n");
    setDraft("mailto:" + agencyEmail + "?subject=" + encodeURIComponent("Project brief: " + service) + "&body=" + encodeURIComponent(body));
    setFeedback("Your email draft is ready. Review it in your email app before sending.");
  }

  return <Stack>
    <form className="bdl-stack" onSubmit={prepare} onChange={() => { if (draft || feedback) { setDraft(""); setFeedback(""); } }}>
      <div className="home-brief-fields">
        <FormField id="brief-name" label="Your name"><Input id="brief-name" name="name" autoComplete="name" maxLength={100} required /></FormField>
        <FormField id="brief-email" label="Email"><Input id="brief-email" name="email" type="email" autoComplete="email" maxLength={254} required /></FormField>
      </div>
      <FormField id="brief-service" label="What are you looking for?">
        <Select id="brief-service" name="service" defaultValue={initialService ?? ""}>
          <option value="">Custom project</option>
          {services.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </Select>
      </FormField>
      <FormField id="brief-project" label="Tell us about your project" hint="Include your goals and any timeline you are working toward.">
        <TextArea id="brief-project" name="project" rows={5} maxLength={1600} required aria-describedby="brief-project-hint" />
      </FormField>
      <div className="home-actions"><Button type="submit">Prepare email brief <Arrow direction="external" /></Button>
        {draft && <Link variant="secondary" href={draft}>Open email draft</Link>}
      </div>
    </form>
    <p role="status">{feedback}</p>
  </Stack>;
}
