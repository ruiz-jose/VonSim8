// @ts-check

import { localSearch } from "../shared.js";

/** @type {import("vitepress").LocaleSpecificConfig<import("vitepress").DefaultTheme.Config>} */
export const es = {
  lang: "es",
  description:
    "Un simulador de ensamblador 8088 con múltiples dispositivos y funcionalidades. Funciona en escritorio y móvil.",
  themeConfig: {
    darkModeSwitchLabel: "Apariencia",
    darkModeSwitchTitle: "Cambiar a modo oscuro",
    docFooter: { prev: "Anterior", next: "Siguiente" },
    editLink: {
      pattern: "https://github.com/ruiz-jose/VonSim8/edit/main/docs/:path",
      text: "Editar esta página",
    },
    footer: {
      message: `Esta obra está bajo la licencia <a target="_blank" rel="license noopener noreferrer" href="http://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.`,
    },
    langMenuLabel: "Idioma",
    lastUpdated: { text: "Última actualización" },
    notFound: {
      code: "404",
      title: "PÁGINA NO ENCONTRADA",
      quote: "Página no está en caché. Ni en memoria. Ni en ninguna parte, realmente.",
      linkLabel: "ir a la página principal",
      linkText: "JMP inicio",
    },
    outline: { label: "En esta página" },
    returnToTopLabel: "Volver arriba",
    search: localSearch({
      button: {
        buttonText: "Buscar",
        buttonAriaLabel: "Buscar",
      },
      modal: {
        backButtonTitle: "Cerrar búsqueda",
        displayDetails: "Mostrar lista detallada",
        footer: {
          closeKeyAriaLabel: "escape",
          closeText: "para cerrar",
          navigateDownKeyAriaLabel: "flecha abajo",
          navigateText: "para navegar",
          navigateUpKeyAriaLabel: "flecha arriba",
          selectKeyAriaLabel: "enter",
          selectText: "para seleccionar",
        },
        noResultsText: "No se encontraron resultados para",
        resetButtonTitle: "Limpiar búsqueda",
      },
    }),
    sidebarMenuLabel: "Menú",
  },
};
