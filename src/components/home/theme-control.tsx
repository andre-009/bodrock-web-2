"use client";

import { useEffect, useSyncExternalStore } from "react";
import { UtilityDisclosure, UtilityIcon } from "../agency/utility-disclosure";

const themeEvent = "bodrock-theme-change";
const themeKey = "bodrock-theme";
const systemQuery = "(prefers-color-scheme: dark)";
const themes = ["light", "dark", "system"] as const;
type Theme = typeof themes[number];

function preference(): Theme {
  const choice = document.documentElement.dataset.themePreference;
  return choice === "light" || choice === "dark" ? choice : "system";
}

function applyTheme(choice: Theme) {
  document.documentElement.dataset.themePreference = choice;
  document.documentElement.dataset.theme = choice === "system"
    ? (matchMedia(systemQuery).matches ? "dark" : "light")
    : choice;
}

function subscribe(listener: () => void) {
  window.addEventListener(themeEvent, listener);
  return () => window.removeEventListener(themeEvent, listener);
}

export function ThemeControl({ group }: { group?: string }) {
  const choice = useSyncExternalStore(subscribe, preference, () => "system" as Theme);
  useEffect(() => {
    const system = matchMedia(systemQuery);
    function followSystem() { if (preference() === "system") applyTheme("system"); }
    function syncPreference(event: StorageEvent) {
      if (event.key !== themeKey && event.key !== null) return;
      const value = event.newValue;
      applyTheme(value === "light" || value === "dark" ? value : "system");
      window.dispatchEvent(new Event(themeEvent));
    }
    system.addEventListener("change", followSystem);
    window.addEventListener("storage", syncPreference);
    return () => {
      system.removeEventListener("change", followSystem);
      window.removeEventListener("storage", syncPreference);
    };
  }, []);

  return <UtilityDisclosure label="Appearance" icon={<UtilityIcon name={choice} />} group={group}>
    <fieldset className="studio-theme-options">
      <legend>Appearance</legend>
      {themes.map(theme => <label key={theme}>
        <input name="theme" type="radio" checked={theme === choice} onChange={() => {
          applyTheme(theme);
          try { localStorage.setItem(themeKey, theme); } catch { /* Keep the in-page setting. */ }
          window.dispatchEvent(new Event(themeEvent));
        }} />
        <UtilityIcon name={theme} /> {theme === "system" ? "System" : theme === "light" ? "Light" : "Dark"}
      </label>)}
    </fieldset>
  </UtilityDisclosure>;
}
