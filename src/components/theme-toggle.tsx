"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useT } from "./locale";
import { Tip } from "./ui";
import { COOKIE_DOMAIN, THEME_KEY, cookieAttrs } from "@/lib/theme-init";

function saveTheme(theme: "dark" | "light") {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}
  const h = location.hostname;
  const domain = h === COOKIE_DOMAIN || h.endsWith(`.${COOKIE_DOMAIN}`) ? `; domain=.${COOKIE_DOMAIN}` : "";
  document.cookie = `${THEME_KEY}=${theme}; ${cookieAttrs}${domain}`;
}

/** Sets the theme from code (the assistant: "switch to dark mode"); "toggle" flips it. Returns the new theme. */
export function setTheme(mode: "dark" | "light" | "toggle"): "dark" | "light" {
  const root = document.documentElement;
  const next = mode === "toggle" ? (root.dataset.theme === "light" ? "dark" : "light") : mode;
  const apply = () => {
    root.dataset.theme = next;
    saveTheme(next);
  };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !document.startViewTransition) apply();
  else document.startViewTransition(apply);
  return next;
}

// Flips the theme and saves it. Where the browser supports view transitions, the new theme spreads out
// from the click point as a growing circle. Used by the nav toggle and the dock.
export function switchTheme(e: React.MouseEvent) {
  const root = document.documentElement;
  const apply = () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    saveTheme(next);
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !document.startViewTransition) return apply();

  const { clientX: x, clientY: y } = e;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 600, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
    );
  });
}

// Light/dark button. The icon is picked by CSS (light: variant), so it is right on first paint with no
// hydration mismatch.
export function ThemeToggle({ className = "" }: { className?: string }) {
  const t = useT();
  return (
    <Tip label={t("Switch theme")}>
      <button
        type="button"
        onClick={switchTheme}
        aria-label={t("Switch between light and dark theme")}
        className={`grid size-10 shrink-0 place-items-center rounded-full text-secondary transition-colors hover:bg-ink/[0.07] hover:text-fg ${className}`}
      >
        <Sun size={20} weight="bold" className="light:hidden" />
        <Moon size={20} weight="bold" className="hidden light:block" />
      </button>
    </Tip>
  );
}
