// ═══════════════════════════════════════════════════════════════
// useTheme — Hook que controla el tema (light/dark) de la app.
//
// Se aplica vía `data-theme` en <html>, lo que activa los tokens
// CSS del bloque `[data-theme="dark"]` en tokens.css.
//
// Persiste la preferencia en localStorage para que la próxima
// sesión arranque con el mismo tema. Si el usuario nunca tocó el
// toggle, respeta `prefers-color-scheme` del sistema.
// ═══════════════════════════════════════════════════════════════

import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "cotizador-dgh-theme";
/** Clave anterior: se sigue leyendo para no perder la preferencia guardada. */
const LEGACY_KEY = "cotizador-mt-theme";

function readInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  try {
    const stored =
      window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    /* localStorage bloqueado: ignorar */
  }
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

export function useTheme(): {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
} {
  const [theme, setThemeState] = useState<Theme>(readInitialTheme);

  // Aplicar el atributo en <html> y persistir.
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = theme;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* cuota llena u otro: ignorar, no bloqueamos UI por esto */
    }
  }, [theme]);

  const setTheme = useCallback((t: Theme) => setThemeState(t), []);
  const toggleTheme = useCallback(
    () => setThemeState((t) => (t === "light" ? "dark" : "light")),
    []
  );

  return { theme, setTheme, toggleTheme };
}
