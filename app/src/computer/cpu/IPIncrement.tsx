import clsx from "clsx";
import { useEffect, useState } from "react";

import { isReplaying } from "@/lib/replay-mode";
import { getSettings } from "@/lib/settings";

/**
 * Animación de "IP ← IP + 1".
 *
 * Arriba a la derecha del registro IP aparece una cuenta corta con el valor
 * actual: «05h + 1 = 06h». Primero se ve el valor de IP con el «+ 1», después
 * el resultado, y el resultado viaja hasta el número del IP. Recién cuando
 * llega, el registro muestra el nuevo valor (igual que el valor que viaja por
 * los buses, que termina sobre el número del destino).
 */

type Stage = "sum" | "result" | "fly" | "landed";

type Run = {
  id: number;
  from: string;
  to: string;
  stage: Stage;
  /** Duración total en ms */
  duration: number;
};

type Request = {
  from: string;
  to: string;
  onLand: () => void;
  done: () => void;
};

let listener: ((request: Request) => void) | null = null;

/**
 * Muestra la cuenta del incremento de IP. `onLand` se llama cuando el
 * resultado llega al registro (ahí hay que actualizar el valor); la promesa
 * termina cuando la animación terminó. Sin animaciones, o si el diagrama no
 * está montado, llama a `onLand` enseguida.
 */
export function playIPIncrement(from: string, to: string, onLand: () => void): Promise<void> {
  const settings = getSettings();
  if (!settings.animations || isReplaying() || !listener) {
    onLand();
    return Promise.resolve();
  }
  const show = listener;
  return new Promise<void>(resolve => {
    let landed = false;
    show({
      from,
      to,
      onLand: () => {
        if (landed) return;
        landed = true;
        onLand();
      },
      done: () => {
        if (!landed) {
          landed = true;
          onLand();
        }
        resolve();
      },
    });
  });
}

/** Duración total en ms: lo mismo que el destello del MBR, que va en paralelo. */
export function ipIncrementDuration() {
  const executionUnitMs = 1000 / getSettings().simulationSpeed;
  return Math.min(4 * executionUnitMs + 1000, 3000);
}

// Geometría en coordenadas del diagrama de la CPU (650 × 500).
// El registro IP está en left 450 / top 332 y mide 40 × 40.
const CARD = { left: 476, top: 290 };
/** Centro del número del IP (el número tiene mt-4 dentro de la caja). */
const IP_VALUE = { x: 470, y: 357 };

export function IPIncrementAnimation() {
  const [run, setRun] = useState<Run | null>(null);

  useEffect(() => {
    let nextId = 1;
    let timers: number[] = [];
    let pending: Request | null = null;

    const finish = () => {
      timers.forEach(t => window.clearTimeout(t));
      timers = [];
      pending?.done();
      pending = null;
    };

    listener = request => {
      finish(); // si había otra en curso, la cierra
      pending = request;
      const id = nextId++;
      const duration = ipIncrementDuration();
      const at = (fraction: number, fn: () => void) =>
        timers.push(window.setTimeout(fn, duration * fraction));

      setRun({ id, from: request.from, to: request.to, stage: "sum", duration });
      at(0.25, () => setRun(r => (r?.id === id ? { ...r, stage: "result" } : r)));
      at(0.5, () => setRun(r => (r?.id === id ? { ...r, stage: "fly" } : r)));
      at(0.75, () => {
        request.onLand();
        setRun(r => (r?.id === id ? { ...r, stage: "landed" } : r));
      });
      at(1, () => {
        setRun(r => (r?.id === id ? null : r));
        finish();
      });
    };

    return () => {
      listener = null;
      finish();
    };
  }, []);

  if (!run) return null;

  const { stage, duration } = run;
  const showResult = stage !== "sum";
  const flying = stage === "fly" || stage === "landed";
  const step = Math.round(duration * 0.2);

  return (
    <div
      className="pointer-events-none absolute inset-0 z-40"
      role="status"
      aria-label={`IP ← IP + 1: ${run.from}h + 1 = ${run.to}h`}
    >
      {/* La cuenta, con un hilo que la une al IP */}
      <div
        className={clsx(
          "absolute flex flex-col items-start gap-0.5 rounded-xl border-2 border-red-500 bg-stone-900/95 px-2 py-1 shadow-lg shadow-red-950/40",
          "transition-opacity ease-out",
          stage === "landed" ? "opacity-0" : "opacity-100",
          "animate-[ip-card-in_250ms_ease-out]",
        )}
        style={{ left: CARD.left, top: CARD.top, transitionDuration: `${step}ms` }}
      >
        <span className="text-[8px] font-bold uppercase leading-none tracking-widest text-red-300/80">
          IP + 1
        </span>
        <span className="flex items-baseline gap-1 whitespace-nowrap font-mono text-sm font-bold leading-none">
          <span className="text-red-300">{run.from}h</span>
          <span className="text-amber-300">+ 1</span>
          <span
            className={clsx(
              "text-stone-300 transition-opacity",
              showResult ? "opacity-100" : "opacity-0",
            )}
            style={{ transitionDuration: `${step}ms` }}
          >
            =
          </span>
          {/* Lugar del resultado: queda vacío cuando el valor sale volando */}
          <span
            className={clsx(
              "rounded-md px-1 text-red-200 transition-opacity",
              showResult && !flying ? "bg-red-800 opacity-100" : "opacity-0",
            )}
            style={{ transitionDuration: `${step}ms` }}
          >
            {run.to}h
          </span>
        </span>
      </div>

      {/* El resultado viaja hasta el número del IP */}
      {flying && (
        <span
          className={clsx(
            "absolute rounded-md border border-red-400 bg-red-800 px-1 font-mono text-sm font-bold leading-tight text-red-100 shadow-md",
            stage === "landed" && "opacity-0",
          )}
          style={{
            left: IP_VALUE.x,
            top: IP_VALUE.y,
            transform: "translate(-50%, -50%)",
            transition: `opacity ${step}ms ease-in ${Math.round(step / 2)}ms`,
            animation: `ip-result-fly ${Math.round(duration * 0.25)}ms ease-in-out both`,
          }}
        >
          {run.to}h
        </span>
      )}

      <style>{`
        @keyframes ip-card-in {
          from { opacity: 0; transform: translateY(6px) scale(0.92); }
          to { opacity: 1; transform: none; }
        }
        @keyframes ip-result-fly {
          from { left: ${CARD.left + 94}px; top: ${CARD.top + 22}px; }
          to { left: ${IP_VALUE.x}px; top: ${IP_VALUE.y}px; }
        }
      `}</style>
    </div>
  );
}
