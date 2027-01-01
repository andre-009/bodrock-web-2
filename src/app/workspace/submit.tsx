"use client";
import { useFormStatus } from "react-dom";
import { Button } from "../../components/ui";

export function WorkspaceSubmit({ children, variant = "primary" }: {children: React.ReactNode; variant?: "primary"|"secondary"}) {
  const { pending } = useFormStatus();
  return <Button type="submit" variant={variant} loading={pending}>{pending ? "Working…" : children}</Button>;
}
