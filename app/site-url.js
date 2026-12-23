import process from "node:process";

// Dirección pública del simulador, siempre terminada en "/". El sitio se publica
// en más de un lugar: cada despliegue la cambia con la variable VITE_SITE_URL
// (ver .github/workflows/publish-organization.yml). De ella salen las rutas de la
// app y de la documentación.
const DEFAULT_SITE_URL = "https://ruiz-jose.github.io/VonSim8/";

export const siteUrl = new URL(process.env.VITE_SITE_URL || DEFAULT_SITE_URL).href.replace(
  /\/*$/,
  "/",
);

export const basePath = new URL(siteUrl).pathname;
