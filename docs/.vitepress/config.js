// @ts-check

import { createMarkdownRenderer, defineConfig } from "vitepress";

import { basePath, siteUrl } from "../../app/site-url.js";
import { generateOpenGraphs } from "./opengraph.js";
import { es } from "./locales/es.js";
import { sidebarInstructions } from "./shared.js";
import vonsimLang from "./vonsim.tmLanguage.json";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  base: `${basePath}docs/`,
  title: "VonSim8",
  titleTemplate: ":title | VonSim8",
  lang: es.lang,
  description: es.description,
  lastUpdated: true,
  themeConfig: {
    ...es.themeConfig,
    externalLinkIcon: true,
    logo: "/logo.svg",
    nav: [{ text: "Simulador", link: siteUrl }],
    socialLinks: [{ icon: "github", link: "https://github.com/ruiz-jose/VonSim8" }],
    sidebar: [
      {
        text: "El simulador",
        items: [
          { text: "Usar el simulador", link: "/simulator/" },
          { text: "En el celular", link: "/simulator/mobile" },
          { text: "Compartir programas", link: "/simulator/share" },
          { text: "Misiones y tutoriales", link: "/simulator/missions" },
        ],
      },
      {
        text: "Computadora",
        items: [
          { text: "CPU", link: "/computer/cpu" },
          { text: "Memoria de control", link: "/computer/cpu/control-memory" },
          { text: "Memoria principal", link: "/computer/memory" },
          { text: "Lenguaje ensamblador", link: "/computer/assembly" },
          { text: "Sintaxis MASM y NASM", link: "/computer/masm-nasm" },
          {
            text: "Instrucciones",
            link: "/computer/instructions/",
            collapsed: true,
            items: sidebarInstructions(),
          },
        ],
      },
      {
        text: "Formato instrucciones",
        items: [
          { text: "Introducción", link: "/encoding/" },
          { text: "Formato Completo", link: "/encoding/encoding" },
        ],
      },
      {
        text: "Ciclo de Instrucción",
        items: [
          { text: "Introducción", link: "/instructioncycle/" },
          { text: "Ciclo completo", link: "/instructioncycle/instructioncycle" },
        ],
      },
      {
        text: "Entrada/Salida",
        items: [
          { text: "Conceptos generales", link: "/io/" },
          {
            text: "Módulos E/S",
            link: "/io/modules/",
            collapsed: false,
            items: [
              { text: "DMA", link: "/io/modules/dma" },
              { text: "Handshake", link: "/io/modules/handshake" },
              { text: "PIC", link: "/io/modules/pic" },
              { text: "PIO", link: "/io/modules/pio" },
              { text: "Timer", link: "/io/modules/timer" },
            ],
          },
          {
            text: "Dispositivos",
            link: "/io/devices/",
            collapsed: false,
            items: [
              { text: "Reloj", link: "/io/devices/clock" },
              { text: "Teclado", link: "/io/devices/keyboard" },
              { text: "Impresora", link: "/io/devices/printer" },
              { text: "Pantalla", link: "/io/devices/screen" },
              { text: "Llaves y luces", link: "/io/devices/switches-and-leds" },
              { text: "Semáforo", link: "/io/devices/traffic-light" },
              { text: "Display de 7 segmentos", link: "/io/devices/seven-segment" },
              { text: "Pantalla de píxeles", link: "/io/devices/pixel-display" },
            ],
          },
        ],
      },
      {
        text: "Referencia",
        items: [
          { text: "Tabla ASCII", link: "/reference/ascii" },
          { text: "Notas de versión", link: "/changelog" },
        ],
      },
    ],
  },
  markdown: {
    // @ts-ignore
    languages: [vonsimLang],
    // En las páginas, %SITE_URL% es la dirección donde está publicado el simulador
    config: md => {
      md.core.ruler.before("normalize", "site-url", state => {
        state.src = state.src.replaceAll("%SITE_URL%", siteUrl);
      });
    },
  },
  head: [
    ["link", { rel: "icon", href: `${basePath}docs/logo.svg` }],
    // Scripts de analytics eliminados
  ],

  assetsDir: "assets/docs",
  ignoreDeadLinks: true, // Until english is fully translated

  vite: {
    build: {
      rollupOptions: {
        // manualChunks eliminado para evitar errores con módulos externos
      },
      chunkSizeWarningLimit: 1000 // Opcional: sube el límite de advertencia a 1MB
    }
  },

  async transformHead({ pageData, siteConfig }) {
    const titleTemplate = pageData.titleTemplate ?? siteConfig.userConfig.titleTemplate;
    if (
      pageData.isNotFound ||
      !pageData.filePath.endsWith(".md") ||
      typeof titleTemplate !== "string"
    ) {
      return;
    }

    const fullTitle = titleTemplate.replace(":title", pageData.title);
    const canonicalUrl = `${siteUrl}docs/${pageData.relativePath}`
      .replace(/index\.md$/, "")
      .replace(/\.md$/, ".html");
    const ogPath = pageData.filePath.replace(/\.md$/, ".png");

    return [
      ["link", { rel: "canonical", href: canonicalUrl }],
      ["meta", { property: "og:type", content: "website" }],
      ["meta", { property: "og:url", content: canonicalUrl }],
      ["meta", { property: "og:title", content: fullTitle }],
      ["meta", { property: "og:image", content: `${siteUrl}docs/${ogPath}` }],
    ];
  },

  async buildEnd(siteConfig) {
    const md = await createMarkdownRenderer(
      siteConfig.srcDir,
      siteConfig.markdown,
      siteConfig.site.base,
      siteConfig.logger,
    );
    await generateOpenGraphs(md, new URL(`file://${siteConfig.outDir}/`));
  },
});
