import process from "node:process";

// Dirección pública del simulador, siempre terminada en "/". Para publicarlo
// en otro lugar se cambia con la variable VITE_SITE_URL (la usa
// .github/workflows/publish-organization.yml). De ella salen las rutas de la
// app y de la documentación.
const DEFAULT_SITE_URL = "https://vonsim8.github.io/";

export const siteUrl = new URL(process.env.VITE_SITE_URL || DEFAULT_SITE_URL).href.replace(
  /\/*$/,
  "/",
);

export const basePath = new URL(siteUrl).pathname;
