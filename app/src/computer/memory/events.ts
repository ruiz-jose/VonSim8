import { MemoryAddress } from "@vonsim/common/address";

import { selectMemoryChip } from "@/computer/bus/chip-select";
import { showReadBusAnimationAtom, showWriteBusAnimationAtom } from "@/computer/bus/state";
import { MBRAtom } from "@/computer/cpu/state";
import {
  anim,
  hideReadControlText,
  hideWriteControlText,
  showReadControlText,
  showWriteControlText,
} from "@/computer/shared/animate";
import {
  memoryCellAtMAR,
  pioRegisterAtMAR,
  tagPathSource,
  tagPathTarget,
} from "@/computer/shared/bus-values";
import type { SimulatorEvent } from "@/computer/shared/types";
import { finishSimulation, notifyWarning } from "@/computer/simulation";
import { store } from "@/lib/jotai";
import { getSettings } from "@/lib/settings";
import { colors } from "@/lib/tailwind";

import {
  memoryAccessAtom,
  memoryAddressAnchor,
  memoryAtom,
  operatingAddressAtom,
  writtenAddressesAtom,
} from "./state";

/**
 * Marca la celda que seleccionó la dirección del MAR (lectura o escritura).
 * Solo con animaciones activas: sin ellas el paso es instantáneo.
 */
function markAccessedCell(address: number, kind: "read" | "write", phase: "selecting" | "active") {
  if (!getSettings().animations) return;
  store.set(memoryAccessAtom, { address, kind, phase });
}

function clearAccessedCell() {
  store.set(memoryAccessAtom, null);
}

/**
 * Genera el path SVG para el bus de datos externo (memoria ↔ MBR)
 * similar a como funciona el bus interno del CPU
 */
function generateExternalDataPath(direction: "memory-to-mbr" | "mbr-to-memory"): string {
  // Coordenadas que coinciden exactamente con las líneas grises estáticas en DataLines.tsx

  // Coordenadas exactas que coinciden con las líneas grises estáticas en DataLines.tsx
  const mbrCenterX = 615; // Coordenada x del centro exacto del MBR
  const mbrTopY = 233; // Coordenada y de entrada superior (coincide con línea gris)
  const mbrBottomY = 274; // Coordenada y de la parte inferior del MBR (coincide con línea gris)
  const mbrUpperY = 222; // Coordenada y más arriba para la ruta de entrada (coincide con línea gris)
  const mbrLowerY = 285; // Coordenada y más abajo para la ruta de salida (coincide con línea gris)

  // Coordenadas de la memoria (coinciden con dataPath)
  const memoryX = 800;
  const memoryY = 249; // Misma altura que el centro del MBR

  // Coordenadas intermedias para el path con ángulos de 90 grados (coinciden con línea gris)
  const cpuBoundaryX = 645; // Punto donde la línea llega al área del CPU (coincide con línea gris)

  if (direction === "memory-to-mbr") {
    // Animación desde la memoria hacia el MBR por la parte superior (simétrica a la de salida)
    // Ruta: Memoria → CPU boundary → subir más arriba → centro MBR superior → bajar hacia el centro
    return `M ${memoryX} ${memoryY} L ${cpuBoundaryX} ${memoryY} L ${cpuBoundaryX} ${mbrUpperY} L ${mbrCenterX} ${mbrUpperY} L ${mbrCenterX} ${mbrTopY}`;
  } else {
    // Animación desde el MBR hacia la memoria - RUTA POR LA PARTE INFERIOR
    // Ruta: Parte inferior MBR → bajar más → salir horizontalmente hasta CPU boundary → ir hasta memoria
    return `M ${mbrCenterX} ${mbrBottomY} L ${mbrCenterX} ${mbrLowerY} L ${cpuBoundaryX} ${mbrLowerY} L ${cpuBoundaryX} ${memoryY} L ${memoryX} ${memoryY}`;
  }
}

// Función para animar el bus de datos externo (igual que el interno del CPU)
export const drawExternalDataPath = (
  direction: "memory-to-mbr" | "mbr-to-memory",
  duration?: number,
) => {
  try {
    // Al escribir, sale el valor del MBR; al leer, el valor lo fija memory:read.ok
    const path = generateExternalDataPath(direction);
    if (direction === "mbr-to-memory") tagPathSource(path, "MBR");
    // Al llegar, el valor se apoya sobre la celda (escritura) o sobre el MBR (lectura)
    tagPathTarget(path, direction === "mbr-to-memory" ? memoryCellAtMAR : "cpu.MBR");
    if (!path) {
      console.warn("❌ No se generó path para drawExternalDataPath");
      return Promise.resolve();
    }

    // Usar la configuración de velocidad de animación si no se especifica duración
    const settings = getSettings();
    const eu = 1000 / settings.simulationSpeed;
    const actualDuration = duration ?? (settings.animations ? eu : 1);

    return anim(
      [
        { key: "bus.data.path", from: path },
        { key: "bus.data.opacity", from: 1 },
        { key: "bus.data.strokeDashoffset", from: 1, to: 0 },
      ],
      { duration: actualDuration, easing: "easeInOutSine", forceMs: true },
    );
  } catch (error) {
    console.warn("Error en drawExternalDataPath:", error);
    return Promise.resolve();
  }
};

// Función para resetear el bus de datos externo
const resetExternalDataPath = () =>
  anim({ key: "bus.data.opacity", to: 0 }, { duration: 1, easing: "easeInSine" });

/**
 * Genera el path SVG para el bus de datos desde MBR hacia el PIO (escritura)
 */
function generateDataPathToPIO(): string {
  // Coordenadas del MBR (reutilizando las mismas coordenadas)
  const mbrCenterX = 615;
  const mbrBottomY = 274;
  const mbrLowerY = 285;
  const cpuBoundaryX = 645;

  // Coordenadas intermedias hacia el PIO
  const midY = 790; // Altura donde el bus de datos gira hacia el PIO (coincide con DataLines.tsx)
  const pioX = 900; // Coordenada x del PIO

  // Ruta: MBR inferior → bajar → salir horizontalmente → bajar hasta midY → ir hacia el PIO
  return `M ${mbrCenterX} ${mbrBottomY} L ${mbrCenterX} ${mbrLowerY} L ${cpuBoundaryX} ${mbrLowerY} L ${cpuBoundaryX} 249 L 765 249 L 765 ${midY} L ${pioX} ${midY}`;
}

/**
 * Genera el path SVG para el bus de datos desde PIO hacia el MBR (lectura)
 */
function generateDataPathFromPIO(): string {
  // Coordenadas del MBR
  const mbrCenterX = 615;
  const mbrBottomY = 274;
  const mbrLowerY = 285;
  const cpuBoundaryX = 645;

  // Coordenadas intermedias desde el PIO
  const midY = 790; // Altura donde el bus de datos gira hacia el PIO
  const pioX = 900; // Coordenada x del PIO

  // Ruta INVERSA: PIO → ir hacia la izquierda → subir hasta 249 → entrar al CPU → subir hasta MBR
  return `M ${pioX} ${midY} L 765 ${midY} L 765 249 L ${cpuBoundaryX} 249 L ${cpuBoundaryX} ${mbrLowerY} L ${mbrCenterX} ${mbrLowerY} L ${mbrCenterX} ${mbrBottomY}`;
}

/**
 * Anima el bus de datos desde el MBR hacia el PIO (escritura)
 */
export const drawDataPathToPIO = (duration?: number) => {
  try {
    const path = tagPathTarget(tagPathSource(generateDataPathToPIO(), "MBR"), pioRegisterAtMAR);
    if (!path) {
      console.warn("❌ No se generó path para drawDataPathToPIO");
      return Promise.resolve();
    }

    const settings = getSettings();
    const eu = 1000 / settings.simulationSpeed;
    const actualDuration = duration ?? (settings.animations ? eu : 1);

    return anim(
      [
        { key: "bus.data.path", from: path },
        { key: "bus.data.opacity", from: 1 },
        { key: "bus.data.strokeDashoffset", from: 1, to: 0 },
      ],
      { duration: actualDuration, easing: "easeInOutSine", forceMs: true },
    ).then(() => resetExternalDataPath());
  } catch (error) {
    console.warn("Error en drawDataPathToPIO:", error);
    return Promise.resolve();
  }
};

/**
 * Anima el bus de datos desde el PIO hacia el MBR (lectura)
 */
export const drawDataPathFromPIO = (duration?: number) => {
  try {
    const path = generateDataPathFromPIO();
    if (!path) {
      console.warn("❌ No se generó path para drawDataPathFromPIO");
      return Promise.resolve();
    }

    const settings = getSettings();
    const eu = 1000 / settings.simulationSpeed;
    const actualDuration = duration ?? (settings.animations ? eu : 1);

    console.log("🎯 Animando bus de datos desde PIO → MBR");
    return anim(
      [
        { key: "bus.data.path", from: path },
        { key: "bus.data.opacity", from: 1 },
        { key: "bus.data.strokeDashoffset", from: 1, to: 0 },
      ],
      { duration: actualDuration, easing: "easeInOutSine", forceMs: true },
    ).then(() => resetExternalDataPath());
  } catch (error) {
    console.warn("Error en drawDataPathFromPIO:", error);
    return Promise.resolve();
  }
};

/**
 * Genera el path SVG para el bus de direcciones desde MAR hacia el PIO
 */
function generateAddressPathToPIO(): string {
  // Coordenadas que coinciden con DataLines.tsx: "M 725 349 V 770 H 900"
  // Comienza en x=725 (punto intermedio del bus de direcciones), y=349 (altura del MAR)
  // Baja verticalmente hasta y=770
  // Va horizontalmente hasta x=900 (PIO)
  return "M 725 349 V 770 H 900";
}

/**
 * Anima el bus de direcciones desde el MAR hacia el PIO
 */
export const drawAddressPathToPIO = (duration?: number) => {
  try {
    const path = tagPathTarget(tagPathSource(generateAddressPathToPIO(), "MAR"), null);
    if (!path) {
      console.warn("❌ No se generó path para drawAddressPathToPIO");
      return Promise.resolve();
    }

    const settings = getSettings();
    const eu = 1000 / settings.simulationSpeed;
    const actualDuration = duration ?? (settings.animations ? eu : 1);

    return anim(
      [
        { key: "bus.address.path", from: path },
        { key: "bus.address.opacity", from: 1 },
        { key: "bus.address.strokeDashoffset", from: 1, to: 0 },
      ],
      { duration: actualDuration, easing: "easeInOutSine", forceMs: true },
    ).then(() => resetExternalAddressPath());
  } catch (error) {
    console.warn("Error en drawAddressPathToPIO:", error);
    return Promise.resolve();
  }
};

/**
 * Genera el path SVG para el bus de direcciones (MAR → memoria)
 * usando las mismas coordenadas que el path estático en DataLines.tsx
 * La animación comienza más a la derecha del registro MAR
 */
function generateExternalAddressPath(): string {
  // Comienza más a la derecha del registro MAR (645, 349) y va hacia la memoria
  // Usando el mismo patrón que los buses de control pero desde una posición más a la derecha del MAR
  return "M 635 349 H 800";
}

// Función para animar el bus de direcciones externo (igual que el interno del CPU)
export const drawExternalAddressPath = (duration?: number, address?: number) => {
  try {
    // La dirección no se guarda en ningún lado: si se sabe a qué celda va, viaja
    // hasta el borde de esa celda (para que se vea cuál se selecciona); si no,
    // queda en la punta del bus
    const path = tagPathTarget(
      tagPathSource(generateExternalAddressPath(), "MAR"),
      address === undefined ? null : memoryAddressAnchor(address),
    );
    if (!path) return Promise.resolve();

    // Usar la configuración de velocidad de animación si no se especifica duración
    const settings = getSettings();
    const eu = 1000 / settings.simulationSpeed;
    const actualDuration = duration ?? (settings.animations ? eu : 1);

    return anim(
      [
        { key: "bus.address.path", from: path },
        { key: "bus.address.opacity", from: 1 },
        { key: "bus.address.strokeDashoffset", from: 1, to: 0 },
      ],
      { duration: actualDuration, easing: "easeInOutSine", forceMs: true },
    );
  } catch (error) {
    console.warn("Error en drawExternalAddressPath:", error);
    return Promise.resolve();
  }
};

// Función para resetear el bus de direcciones externo
const resetExternalAddressPath = () =>
  anim({ key: "bus.address.opacity", to: 0 }, { duration: 1, easing: "easeInSine" });

// Función para animar el bus de control RD (CPU -> dispositivos)
const drawRDControlPath = (duration?: number) => {
  try {
    // Path desde CPU hacia memoria y otros dispositivos
    const path = "M 380 420 H 800"; // Path básico CPU -> Memory

    // Usar la configuración de velocidad de animación si no se especifica duración
    const settings = getSettings();
    const eu = 1000 / settings.simulationSpeed;
    const actualDuration = duration ?? (settings.animations ? eu : 1);

    return anim(
      [
        { key: "bus.rd.path", from: path },
        { key: "bus.rd.opacity", from: 1 },
        { key: "bus.rd.strokeDashoffset", from: 1, to: 0 },
      ],
      { duration: actualDuration, easing: "easeInOutSine", forceMs: true },
    );
  } catch (error) {
    console.warn("Error en drawRDControlPath:", error);
    return Promise.resolve();
  }
};

// Función para animar el bus de control WR (CPU -> dispositivos)
const drawWRControlPath = (duration?: number) => {
  try {
    // Path desde CPU hacia memoria y otros dispositivos
    const path = "M 380 440 H 800"; // Path básico CPU -> Memory

    // Usar la configuración de velocidad de animación si no se especifica duración
    const settings = getSettings();
    const eu = 1000 / settings.simulationSpeed;
    const actualDuration = duration ?? (settings.animations ? eu : 1);

    return anim(
      [
        { key: "bus.wr.path", from: path },
        { key: "bus.wr.opacity", from: 1 },
        { key: "bus.wr.strokeDashoffset", from: 1, to: 0 },
      ],
      { duration: actualDuration, easing: "easeInOutSine", forceMs: true },
    );
  } catch (error) {
    console.warn("Error en drawWRControlPath:", error);
    return Promise.resolve();
  }
};

/**
 * Genera el path SVG para el bus de control WR desde CPU hacia el PIO
 */
function generateWRControlPathToPIO(): string {
  // Coordenadas que coinciden con ControlLines.tsx: "M 790 440 V 815 H 900"
  // Comienza en el punto intermedio del bus WR, luego baja hasta y=815 y va al PIO
  return "M 380 440 H 790 V 815 H 900";
}

/**
 * Anima el bus de control WR desde el CPU hacia el PIO
 */
export const drawWRControlPathToPIO = (duration?: number) => {
  try {
    const path = generateWRControlPathToPIO();
    if (!path) {
      console.warn("❌ No se generó path para drawWRControlPathToPIO");
      return Promise.resolve();
    }

    const settings = getSettings();
    const eu = 1000 / settings.simulationSpeed;
    const actualDuration = duration ?? (settings.animations ? eu : 1);

    return anim(
      [
        { key: "bus.wr.path", from: path },
        { key: "bus.wr.opacity", from: 1 },
        { key: "bus.wr.strokeDashoffset", from: 1, to: 0 },
      ],
      { duration: actualDuration, easing: "easeInOutSine", forceMs: true },
    );
  } catch (error) {
    console.warn("Error en drawWRControlPathToPIO:", error);
    return Promise.resolve();
  }
};

/**
 * Genera el path SVG para el bus de control RD desde CPU hacia el PIO
 */
function generateRDControlPathToPIO(): string {
  // Coordenadas que coinciden con ControlLines.tsx: "M 780 420 V 805 H 900"
  // Comienza en el punto intermedio del bus RD, luego baja hasta y=805 y va al PIO
  return "M 380 420 H 780 V 805 H 900";
}

/**
 * Anima el bus de control RD desde el CPU hacia el PIO
 */
export const drawRDControlPathToPIO = (duration?: number) => {
  try {
    const path = generateRDControlPathToPIO();
    if (!path) {
      console.warn("❌ No se generó path para drawRDControlPathToPIO");
      return Promise.resolve();
    }

    const settings = getSettings();
    const eu = 1000 / settings.simulationSpeed;
    const actualDuration = duration ?? (settings.animations ? eu : 1);

    return anim(
      [
        { key: "bus.rd.path", from: path },
        { key: "bus.rd.opacity", from: 1 },
        { key: "bus.rd.strokeDashoffset", from: 1, to: 0 },
      ],
      { duration: actualDuration, easing: "easeInOutSine", forceMs: true },
    );
  } catch (error) {
    console.warn("Error en drawRDControlPathToPIO:", error);
    return Promise.resolve();
  }
};

/**
 * Anima la línea de control desde el chip select hasta el PIO
 * Coordenadas: "M 612 569 V 730 H 900" (desde ControlLines.tsx)
 * Esta línea usa un path estático definido en ControlLines.tsx
 */
export const drawPIOControlLine = (duration?: number) => {
  try {
    const settings = getSettings();
    const eu = 1000 / settings.simulationSpeed;
    const actualDuration = duration ?? (settings.animations ? eu : 1);

    return anim(
      [
        { key: "bus.pio.opacity", from: 1 },
        { key: "bus.pio.strokeDashoffset", from: 1, to: 0 },
      ],
      { duration: actualDuration, easing: "easeInOutSine", forceMs: true },
    ).then(() => anim({ key: "bus.pio.opacity", to: 0 }, { duration: 1, easing: "easeInSine" }));
  } catch (error) {
    console.warn("Error en drawPIOControlLine:", error);
    return Promise.resolve();
  }
};

// Función para resetear el bus de control RD
const resetRDControlPath = () =>
  anim({ key: "bus.rd.opacity", to: 0 }, { duration: 1, easing: "easeInSine" });

// Función para resetear el bus de control WR
const resetWRControlPath = () =>
  anim({ key: "bus.wr.opacity", to: 0 }, { duration: 1, easing: "easeInSine" });

// Declarar la propiedad global para TypeScript
// (esto puede estar ya en otro archivo, pero lo repetimos aquí por seguridad)
declare global {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Window {
    VONSIM_PARALLEL_ANIMATIONS?: boolean;
  }
}

// Eliminar la función y el uso de triggerParallelMemoryReadAnimations y la comprobación de 'cpu:mar.set' en este archivo, ya que no corresponde a eventos de memoria.
// Mantener solo el feedback inmediato y la animación en memory:read como antes, usando window.VONSIM_PARALLEL_ANIMATIONS para decidir si lanzar la animación o no.

export async function handleMemoryEvent(event: SimulatorEvent<"memory:">): Promise<void> {
  // Hook para animaciones paralelas (modo principiante)
  if (typeof window !== "undefined" && window.VONSIM_PARALLEL_ANIMATIONS) {
    window.addEventListener("vonsim:parallel-memory-read-visual", () => {
      // Feedback visual inmediato: destello en el bus de direcciones y bus RD
      store.set(showReadBusAnimationAtom, true);
      anim(
        [
          { key: "bus.address.opacity", to: 0.7 },
          { key: "bus.rd.opacity", to: 0.7 },
        ],
        { duration: 0.15, easing: "easeOutQuad" },
      ).then(() => {
        anim(
          [
            { key: "bus.address.opacity", to: 1 },
            { key: "bus.rd.opacity", to: 1 },
          ],
          { duration: 0.15, easing: "easeInQuad" },
        );
      });
      // Animar el bus de direcciones desde MAR hacia la memoria y el bus de control RD en simultáneo
      Promise.all([
        drawExternalAddressPath(),
        (async () => {
          showReadControlText();
          await drawRDControlPath();
          hideReadControlText();
        })(),
      ]);
    });
  }
  switch (event.type) {
    case "memory:read": {
      if (!window.VONSIM_PARALLEL_ANIMATIONS) {
        // Feedback visual inmediato: destello en el bus de direcciones y bus RD
        store.set(showReadBusAnimationAtom, true);
        anim(
          [
            { key: "bus.address.opacity", to: 0.7 },
            { key: "bus.rd.opacity", to: 0.7 },
          ],
          { duration: 0.15, easing: "easeOutQuad" },
        ).then(() => {
          anim(
            [
              { key: "bus.address.opacity", to: 1 },
              { key: "bus.rd.opacity", to: 1 },
            ],
            { duration: 0.15, easing: "easeInQuad" },
          );
        });
        // Animar el bus de direcciones y el bus de control RD en simultáneo.
        // La dirección viaja hasta la celda que selecciona (marcada como destino)
        markAccessedCell(Number(event.address.valueOf()), "read", "selecting");
        await Promise.all([
          drawExternalAddressPath(undefined, Number(event.address.valueOf())),
          selectMemoryChip(),
          (async () => {
            showReadControlText();
            await drawRDControlPath();
            hideReadControlText();
          })(),
        ]);
        // Al llegar la dirección, la celda seleccionada se ilumina («lectura»)
        markAccessedCell(Number(event.address.valueOf()), "read", "active");
        // Una vez terminadas ambas animaciones, ocultar el bus de direcciones antes de la animación de datos
        await resetExternalAddressPath();
        // Aquí NO se lanza la animación de datos, eso ocurre en memory:read.ok
      }
      return;
    }

    case "memory:read.ok": {
      store.set(operatingAddressAtom, MemoryAddress.from(event.address));

      // Animar la celda de memoria como punto de origen
      await anim(
        { key: "memory.operating-cell.color", to: colors.mantis[400] },
        { duration: 1, easing: "easeOutQuart" },
      );

      // Animar el bus de datos desde la memoria hacia el MBR (igual que bus interno),
      // mostrando el valor leído mientras viaja
      tagPathSource(generateExternalDataPath("memory-to-mbr"), event.value);
      await drawExternalDataPath("memory-to-mbr");

      // Actualizar el valor primero
      store.set(MBRAtom, event.value);

      // (Eliminado) No ejecutar animación individual de MBR aquí
      // const nextTransferIsToIP = window.__nextTransferMBRtoIP === true;
      // if (!nextTransferIsToIP) {
      //   await updateRegisterWithGlow("cpu.MBR");
      // }
      // window.__nextTransferMBRtoIP = false;

      // Resetear animaciones
      await Promise.all([
        anim(
          { key: "memory.operating-cell.color", to: colors.white },
          { duration: 1, easing: "easeOutQuart" },
        ),
        resetExternalDataPath(),
        resetExternalAddressPath(), // Resetear también el bus de direcciones
        resetRDControlPath(), // Resetear bus de control RD
        resetWRControlPath(), // Resetear bus de control WR
      ]);
      clearAccessedCell();
      return;
    }

    case "memory:write": {
      // Activar la animación del texto 'Write' en el bus de control WR
      store.set(showWriteBusAnimationAtom, true);
      // Mostrar texto "Write" al animar el bus de control WR
      showWriteControlText();

      // Escribir es una sola orden a la memoria: la dirección (MAR → memoria), el dato
      // (MBR → memoria) y la señal WR viajan al mismo tiempo
      store.set(operatingAddressAtom, MemoryAddress.from(event.address));
      markAccessedCell(Number(event.address.valueOf()), "write", "selecting");
      await Promise.all([
        drawExternalAddressPath(undefined, Number(event.address.valueOf())),
        drawExternalDataPath("mbr-to-memory"),
        drawWRControlPath(),
        selectMemoryChip(),
      ]);
      // Al llegar la dirección, la celda seleccionada se ilumina («escritura»)
      markAccessedCell(Number(event.address.valueOf()), "write", "active");

      // Ocultar texto "Write" al terminar la animación
      hideWriteControlText();
      // Desactivar la animación del texto 'Write' en el bus de control WR
      store.set(showWriteBusAnimationAtom, false);
      return;
    }

    case "memory:write.ok": {
      store.set(operatingAddressAtom, MemoryAddress.from(event.address));

      // El dato ya viajó del MBR a la memoria junto con la dirección y WR (memory:write)

      // Animar la celda de memoria de destino
      await anim(
        { key: "memory.operating-cell.color", to: colors.mantis[400] },
        { duration: 1, easing: "easeOutQuart" },
      );

      store.set(memoryAtom, arr => [
        ...arr.slice(0, event.address.value),
        event.value,
        ...arr.slice(event.address.value + 1),
      ]);

      // Marcar esta dirección como escrita recientemente
      store.set(writtenAddressesAtom, prev => {
        const newSet = new Set(prev);
        newSet.add(event.address.value);
        return newSet;
      });

      // Programar la eliminación de la marca después de unos segundos
      setTimeout(() => {
        store.set(writtenAddressesAtom, prev => {
          const newSet = new Set(prev);
          newSet.delete(event.address.value);
          return newSet;
        });
      }, 3000); // 3 segundos

      // Resetear animaciones
      await Promise.all([
        anim(
          { key: "memory.operating-cell.color", to: colors.white },
          { duration: 1, easing: "easeOutQuart" },
        ),
        resetExternalDataPath(),
        resetExternalAddressPath(), // Resetear también el bus de direcciones
        resetRDControlPath(), // Resetear bus de control RD
        resetWRControlPath(), // Resetear bus de control WR
      ]);
      clearAccessedCell();
      return;
    }

    case "memory:read.error":
    case "memory:write.error": {
      finishSimulation(event.error);
      return;
    }
    case "memory:write.warning": {
      // Reemplazar el toast por notifyWarning en el warning de memoria
      notifyWarning("Advertencia de Memoria", `${event.warning}`);
      return;
    }

    case "memory:write.screen": {
      // Interceptar escritura en 0xE5 para mostrar el carácter en pantalla
      // El evento screen:send-char será manejado automáticamente por el sistema
      // Este caso simplemente reconoce el evento sin hacer nada adicional
      // ya que el generador en memory.ts ya emite el evento necesario
      return;
    }

    default: {
      const _exhaustiveCheck: never = event;
      return _exhaustiveCheck;
    }
  }
}
