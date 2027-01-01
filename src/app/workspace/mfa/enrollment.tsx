"use client";

import { useActionState } from "react";
import { Button, Input, Label } from "../../../components/ui";
import { enrollFactor, verifyFactor } from "../auth-actions";

export function FactorForm({ factor }: { factor: string }) {
  return <form className="workspace-form" action={verifyFactor}>
    <input type="hidden" name="factor" value={factor} />
    <Label htmlFor="factor-code">Six-digit code</Label>
    <Input id="factor-code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
    <Button type="submit">Verify code</Button>
  </form>;
}

export function Enrollment() {
  const [state, action, pending] = useActionState(enrollFactor, {});
  if (state.factor && state.secret) return <>
    <p>Add a time-based account to your authenticator using this setup key.</p>
    <code className="workspace-key">{state.secret}</code>
    <FactorForm factor={state.factor} />
  </>;
  return <form action={action} className="workspace-form">
    {state.error && <p role="alert">{state.error}</p>}
    <Button type="submit" loading={pending}>Set up authenticator</Button>
  </form>;
}
