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
    <span className={`studio-theme-icon studio-theme-icon--${next}`} aria-hidden="true" />
  </Button>;
}
