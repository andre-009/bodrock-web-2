"use client";

import { useSyncExternalStore } from "react";
import { Button } from "../ui";

const themeEvent = "bodrock-theme-change";
const themeKey = "bodrock-theme";
type Theme = "dark" | "light";

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribe(listener: () => void) {
  window.addEventListener(themeEvent, listener);
  return () => window.removeEventListener(themeEvent, listener);
}

export function ThemeControl() {
  const theme = useSyncExternalStore(subscribe, currentTheme, () => "light");
  const next = theme === "dark" ? "light" : "dark";

  function toggle() {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(themeKey, next); } catch { /* The current page can still switch themes. */ }
    window.dispatchEvent(new Event(themeEvent));
  }

  return <Button variant="ghost" className="studio-theme" onClick={toggle} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}>
    <svg className="studio-theme-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {next === "dark" ? <path d="M20.8 14.2A8.5 8.5 0 0 1 9.8 3.3 8.5 8.5 0 1 0 20.8 14.2Z" />
        : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>}
    </svg>
  </Button>;
}
