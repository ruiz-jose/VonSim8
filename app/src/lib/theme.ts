/**
 * Tema claro / oscuro.
 *
 * El tema se guarda en localStorage ("vonsim8-theme"). Si nunca se eligió,
 * se usa el del sistema operativo. `index.html` aplica la clase `light` en
 * <html> antes de cargar la app para que no haya un parpadeo oscuro.
 */

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "vonsim8-theme";

export function getStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

export function isLightTheme(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("light");
}

/**
 * Cambia el tema. Las animaciones del simulador toman sus colores al cargar,
 * así que se recarga la página (el programa del editor queda guardado).
 */
export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Sin localStorage (modo privado): igual se aplica hasta recargar.
  }
  document.documentElement.classList.toggle("light", theme === "light");
  window.location.reload();
}
