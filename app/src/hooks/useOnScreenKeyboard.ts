import { useEffect, useState } from "react";

/** Lo mínimo que ocupa el teclado del teléfono (menos que esto es la barra del navegador). */
const KEYBOARD_MIN_HEIGHT = 150;

/**
 * Detecta el teclado del teléfono mientras se escribe en el editor. Devuelve
 * null si está cerrado; si está abierto, la parte de la pantalla que queda
 * visible, porque en iPhone el teclado tapa la página en lugar de achicarla.
 */
export function useOnScreenKeyboard(enabled: boolean) {
  const [visible, setVisible] = useState<{ top: number; height: number } | null>(null);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!enabled || !viewport) {
      setVisible(null);
      return;
    }

    // Alto sin teclado: el mayor que se vio con este ancho (cambia al girar)
    let width = window.innerWidth;
    let fullHeight = window.innerHeight;

    const update = () => {
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        fullHeight = window.innerHeight;
      }
      fullHeight = Math.max(fullHeight, window.innerHeight);
      const typing = document.activeElement?.closest(".cm-editor");
      // Con zoom de dos dedos también se achica la parte visible: no es el teclado
      const open =
        typing && viewport.scale < 1.1 && fullHeight - viewport.height > KEYBOARD_MIN_HEIGHT;
      setVisible(current => {
        if (!open) return null;
        const next = { top: viewport.offsetTop, height: viewport.height };
        return current?.top === next.top && current.height === next.height ? current : next;
      });
    };

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
    };
  }, [enabled]);

  return visible;
}
