/**
 * Modo de reproducción silenciosa, usado por "Retroceder un paso".
 *
 * Para volver un paso atrás, la simulación se reinicia y se vuelve a ejecutar
 * sin animaciones hasta el paso anterior. Mientras tanto, las animaciones,
 * esperas y avisos se omiten. Además, para que sea rápido, la interfaz no se
 * vuelve a dibujar durante la mayor parte de la reproducción (ver `deferRendering`).
 */
let replaying = false;
let renderingDeferred = false;
const onRenderResume = new Set<() => void>();

export const isReplaying = () => replaying;

export function setReplaying(value: boolean) {
  replaying = value;
  if (!value) deferRendering(false);
  // La interfaz no se redibuja mientras tanto: al menos, mostrar que está trabajando
  if (typeof document !== "undefined") {
    document.documentElement.style.cursor = value ? "progress" : "";
  }
}

export const isRenderingDeferred = () => renderingDeferred;

/**
 * Deja de actualizar los componentes (`true`) o los actualiza con lo que cambió
 * mientras tanto y vuelve a hacerlo normalmente (`false`).
 */
export function deferRendering(value: boolean) {
  const wasDeferred = renderingDeferred;
  renderingDeferred = value;
  if (wasDeferred && !value) onRenderResume.forEach(callback => callback());
}

/** Llama a `callback` cada vez que se vuelven a actualizar los componentes. */
export function onRenderingResumed(callback: () => void) {
  onRenderResume.add(callback);
}
