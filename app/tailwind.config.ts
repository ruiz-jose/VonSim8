import { addDynamicIconSelectors } from "@iconify/tailwind";
import type { Config } from "tailwindcss";
import twColors from "tailwindcss/colors";
import defaultTheme from "tailwindcss/defaultTheme";
import plugin from "tailwindcss/plugin";
import tailwindcssAnimate from "tailwindcss-animate";

/* ===== TEMA CLARO / OSCURO =====
 * Cada color de Tailwind apunta a una variable CSS (--c-<color>-<tono>).
 * En modo oscuro (por defecto) las variables tienen los valores de siempre.
 * Con la clase `light` en <html> se invierte la escala de cada color
 * (50↔950, 100↔900, ... 400↔600): bg-stone-900 pasa a ser un fondo claro,
 * text-stone-300 un texto oscuro y text-amber-300 un ámbar más intenso que
 * se lee bien sobre blanco. Así todos los componentes existentes funcionan
 * en los dos modos sin duplicar clases. */
const mantis = {
  "50": "#f6faf3",
  "100": "#e9f5e3",
  "200": "#d3eac8",
  "300": "#afd89d",
  "400": "#82bd69",
  "500": "#61a146",
  "600": "#4c8435",
  "700": "#3d692c",
  "800": "#345427",
  "900": "#2b4522",
  "950": "#13250e",
};

const SHADES = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
const PALETTES = [
  "slate",
  "gray",
  "zinc",
  "neutral",
  "stone",
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
] as const;

function paletteHex(): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = { mantis };
  for (const name of PALETTES) out[name] = twColors[name] as Record<string, string>;
  return out;
}

function channels(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

function themedColors() {
  const out: Record<string, string | Record<string, string>> = {
    white: "rgb(var(--c-white) / <alpha-value>)",
    black: "rgb(var(--c-black) / <alpha-value>)",
  };
  for (const name of Object.keys(paletteHex())) {
    out[name] = Object.fromEntries(
      SHADES.map(s => [s, `rgb(var(--c-${name}-${s}) / <alpha-value>)`]),
    );
  }
  return out;
}

function themeVariables() {
  const dark: Record<string, string> = { "--c-white": "255 255 255", "--c-black": "0 0 0" };
  // En claro, "blanco" es el texto principal (casi negro) y "negro" el fondo (casi blanco).
  const light: Record<string, string> = { "--c-white": "28 25 23", "--c-black": "250 250 249" };
  for (const [name, scale] of Object.entries(paletteHex())) {
    SHADES.forEach((s, i) => {
      dark[`--c-${name}-${s}`] = channels(scale[s]);
      light[`--c-${name}-${s}`] = channels(scale[SHADES[SHADES.length - 1 - i]]);
    });
  }
  return { ":root": dark, ":root.light": { ...light, colorScheme: "light" } };
}

const config = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Chivo", ...defaultTheme.fontFamily.sans],
        mono: ['"JetBrains Mono"', ...defaultTheme.fontFamily.mono],
      },

      colors: themedColors(),

      strokeWidth: {
        bus: "10px",
      },

      transitionTimingFunction: {
        realistic: "cubic-bezier(0.3, 0.7, 0.4, 1)",
        "realistic-bounce": "cubic-bezier(0.3, 0.7, 0.4, 1.5)",
      },
    },
  },
  plugins: [
    addDynamicIconSelectors(),
    tailwindcssAnimate,
    plugin(({ addBase }) => addBase(themeVariables())),
    plugin(({ matchUtilities, theme }) => {
      matchUtilities(
        {
          scrollbar: value => ({
            "&::-webkit-scrollbar": {
              backgroundColor: "transparent",
            },
            "&::-webkit-scrollbar-thumb, &::-webkit-scrollbar-corner": {
              borderRadius: "9999px",
              borderStyle: "solid",
              borderWidth: "4px",
              borderColor: "transparent",
              backgroundColor: value,
              backgroundClip: "content-box",
              padding: "1px",
            },
          }),
        },
        {
          type: "color",
          values: flattenColorPalette(theme("colors")),
        },
      );
    }),
  ],
} satisfies Config;

export default config;

// From https://github.com/tailwindlabs/tailwindcss/blob/master/src/util/flattenColorPalette.js
function flattenColorPalette(colors: Record<string, any>) {
  return Object.assign(
    {},
    ...Object.entries(colors ?? {}).flatMap(([color, values]) =>
      typeof values == "object"
        ? Object.entries(flattenColorPalette(values)).map(([number, hex]) => ({
            [color + (number === "DEFAULT" ? "" : `-${number}`)]: hex,
          }))
        : [{ [`${color}`]: values }],
    ),
  );
}
