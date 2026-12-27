import type { TraceStep } from "@/trace/build-trace";
import { hex } from "@/trace/progress";

const FLIGHT = 800;

type Flight = { from: string; to: string; value: number; delay?: number };

/** De dónde a dónde viaja el valor en cada paso. */
export function flightsOf({ action, before, after }: TraceStep): Flight[] {
  const old = before.registers;
  if (action.startsWith("MBR ← read")) {
    return [{ from: `cell-${old.MAR}`, to: "MBR", value: after.registers.MBR }];
  }
  if (/^AL ← AL /.test(action)) {
    return [
      { from: "AL", to: "ALU", value: old.AL },
      { from: "MBR", to: "ALU", value: old.MBR },
      { from: "ALU", to: "AL", value: after.registers.AL, delay: FLIGHT },
    ];
  }
  const copy = /^(\w+) ← (\w+)$/.exec(action);
  if (!copy) return [];
  return [{ from: copy[2], to: copy[1], value: (old as Record<string, number>)[copy[2]] }];
}

/**
 * Muestra el paso: el valor sale de una parte y llega a la otra. Las partes se
 * buscan por `data-part`, y su valor (`data-value`) aparece cuando llega.
 * Devuelve la función que corta la animación.
 */
export function playStep(root: HTMLElement, step: TraceStep): (() => void) | undefined {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduced || typeof root.animate !== "function") return undefined;

  const running: Animation[] = [];
  const ghosts: HTMLElement[] = [];
  const base = root.getBoundingClientRect();
  const part = (name: string) => root.querySelector<HTMLElement>(`[data-part="${name}"]`);
  const center = (element: HTMLElement) => {
    const box = (element.querySelector("[data-value]") ?? element).getBoundingClientRect();
    return [box.left + box.width / 2 - base.left, box.top + box.height / 2 - base.top];
  };

  for (const { from, to, value, delay = 0 } of flightsOf(step)) {
    const [source, target] = [part(from), part(to)];
    if (!source || !target) continue;
    const ghost = document.createElement("span");
    ghost.textContent = hex(value);
    ghost.setAttribute("aria-hidden", "true");
    ghost.className =
      "pointer-events-none absolute left-0 top-0 z-10 rounded-lg bg-[#fcd34d] px-1.5 font-mono text-lg font-bold text-[#1c1917] opacity-0 shadow-lg";
    root.appendChild(ghost);
    ghosts.push(ghost);
    const at = ([x, y]: number[]) => `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    const [start, end] = [at(center(source)), at(center(target))];
    running.push(
      ghost.animate(
        [
          { transform: start, opacity: 1 },
          { transform: start, opacity: 1, offset: 0.15 },
          { transform: end, opacity: 1 },
        ],
        { duration: FLIGHT, delay, easing: "ease-in-out" },
      ),
    );
    const arrived = target.querySelector<HTMLElement>("[data-value]");
    if (arrived) {
      const duration = FLIGHT + delay;
      const frames = [{ opacity: 0 }, { opacity: 0, offset: 0.95 }, { opacity: 1 }];
      running.push(arrived.animate(frames, { duration }));
    }
  }

  return () => {
    running.forEach(animation => animation.cancel());
    ghosts.forEach(ghost => ghost.remove());
  };
}
