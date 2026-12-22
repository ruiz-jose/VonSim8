/**
 * @fileoverview
 *
 * Exports theme varibles used by Tailwind CSS.
 *
 * `tailwind.config.ts` isn't used because it would increase the bundle size
 * by a lot. `babel-plugin-preval` could be used, but we are using SWC instead
 * of Babel. Until some `swc-plugin-preval` is created, this is the best solution.
 *
 * Las animaciones (react-spring) necesitan colores hex, no variables CSS, así
 * que acá se elige el valor según el tema activo al cargar la página. En modo
 * claro la escala de grises se invierte igual que en `tailwind.config.ts`.
 */

import { isLightTheme } from "./theme";

const light = isLightTheme();

export const colors = {
  blue: {
    500: "#3b82f6",
  },
  indigo: {
    500: "#6366f1",
  },
  mantis: {
    400: light ? "#4c8435" : "#82bd69",
    600: light ? "#82bd69" : "#4c8435",
  },
  red: {
    500: "#ef4444",
  },
  stone: {
    600: light ? "#a8a29e" : "#57534e",
    700: light ? "#d6d3d1" : "#44403c",
    750: light ? "#e2dfdc" : "#36312e",
    800: light ? "#e7e5e4" : "#292524",
  },
  white: light ? "#1c1917" : "#ffffff",
};
