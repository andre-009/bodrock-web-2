"use client";

import type { ReactNode } from "react";

export function UtilityDisclosure({ label, icon, group, onOpen, children }: {
  label: string;
  icon: ReactNode;
  group?: string;
  onOpen?: () => void;
  children: ReactNode;
}) {
  return <details className="studio-utility" name={group}
    onToggle={event => { if (event.currentTarget.open) onOpen?.(); }}
    onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }}
    onKeyDown={event => {
      if (event.key !== "Escape" || !event.currentTarget.open) return;
      event.preventDefault();
      event.currentTarget.open = false;
      event.currentTarget.querySelector("summary")?.focus();
    }}>
    <summary className="studio-icon-button" aria-label={label} title={label}>{icon}</summary>
    <div className="studio-utility-panel">{children}</div>
  </details>;
}

export function UtilityIcon({ name }: { name: "help" | "globe" | "account" | "light" | "dark" | "system" }) {
  const drawings = {
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7m0 3.3h.01" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a16 16 0 0 1 0 18 16 16 0 0 1 0-18Z" /></>,
    account: <><circle cx="12" cy="8" r="3.5" /><path d="M4.5 20v-1a4.5 4.5 0 0 1 4.5-4.5h6a4.5 4.5 0 0 1 4.5 4.5v1" /></>,
    light: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>,
    dark: <path d="M20.8 14.2A8.5 8.5 0 0 1 9.8 3.3 8.5 8.5 0 1 0 20.8 14.2Z" />,
    system: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M9 21h6m-3-4v4" /></>,
  };
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{drawings[name]}</svg>;
}
