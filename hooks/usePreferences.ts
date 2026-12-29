"use client";

import { useEffect, useState } from "react";
import type { ThemePreference } from "@/types";

const THEME_KEY = "only-prime-pk-theme";
const MOTION_KEY = "only-prime-pk-reduced-motion";

export function usePreferences() {
  const [theme, setThemeState] = useState<ThemePreference>("dark");
  const [reducedMotion, setReducedMotionState] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(THEME_KEY) as ThemePreference | null;
    const savedMotion = window.localStorage.getItem(MOTION_KEY);

    if (savedTheme === "dark" || savedTheme === "midnight" || savedTheme === "light") {
      setThemeState(savedTheme);
      document.documentElement.dataset.theme = savedTheme;
    }

    if (savedMotion === "true") {
      setReducedMotionState(true);
      document.documentElement.dataset.reducedMotion = "true";
    }
  }, []);

  const setTheme = (next: ThemePreference) => {
    setThemeState(next);
    window.localStorage.setItem(THEME_KEY, next);
    document.documentElement.dataset.theme = next;
  };

  const setReducedMotion = (next: boolean) => {
    setReducedMotionState(next);
    window.localStorage.setItem(MOTION_KEY, String(next));
    document.documentElement.dataset.reducedMotion = String(next);
  };

  return {
    theme,
    reducedMotion,
    setTheme,
    setReducedMotion,
  };
}
