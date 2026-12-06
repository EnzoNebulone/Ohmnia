"use client";

import { useEffect, useState } from "react";

type Theme = "dark" | "light";
const KEY = "ohmnia-theme";

/** Script exécuté avant l'affichage : sombre par défaut, sans flash. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem('${KEY}');document.documentElement.dataset.theme=t==='light'?'light':'dark'}catch(e){document.documentElement.dataset.theme='dark'}`;

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);
  const pick = (t: Theme) => {
    setTheme(t);
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem(KEY, t);
    } catch {
      /* préférence non mémorisée */
    }
  };
  return (
    <div className="theme" role="radiogroup" aria-label="Thème">
      <button role="radio" aria-checked={theme === "dark"} onClick={() => pick("dark")}>Sombre</button>
      <button role="radio" aria-checked={theme === "light"} onClick={() => pick("light")}>Clair</button>
    </div>
  );
}
