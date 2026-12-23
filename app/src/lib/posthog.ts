import posthog from "posthog-js";

const client =
  posthog.init("phc_Iq0zy6d8IRJY2ts0uHNWlSbectCsUgQK77MLj3ypSdM", {
    api_host: "https://us.posthog.com",
    autocapture: false,
    capture_pageview: true,
    persistence: "memory",
    // El programa de un enlace compartido va después del "#": no se manda a las estadísticas
    before_send: event => {
      if (!event) return event;
      for (const properties of [event.properties, event.$set, event.$set_once]) {
        for (const [key, value] of Object.entries(properties ?? {})) {
          if (typeof value === "string" && /^https?:/.test(value)) {
            properties[key] = value.split("#")[0];
          }
        }
      }
      return event;
    },
  }) || posthog;

export { client as posthog };
