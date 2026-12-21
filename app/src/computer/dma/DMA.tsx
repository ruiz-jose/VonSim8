import { IOAddress, MemoryAddress } from "@vonsim/common/address";
import clsx from "clsx";
import { useAtomValue } from "jotai";

import { busMasterAtom } from "@/computer/bus/state";
import { Register } from "@/computer/shared/Register";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

import { DMA_HEIGHT, DMA_LEFT, DMA_WIDTH, dmaTop } from "./layout";
import {
  CONTAtom,
  CTRLAtom,
  DATAAtom,
  DESTAtom,
  dmaAccessAtom,
  dmaPhaseAtom,
  ORIGAtom,
} from "./state";

const hex = (n: number) => MemoryAddress.format(n);

/**
 * DMA (acceso directo a memoria) en los puertos 60h–63h. Muestra sus
 * registros, qué significa cada bit de CTRL y, en una línea, lo que está
 * haciendo: esperando, pidiendo el bus, copiando o terminado.
 */
export function DMA() {
  const translate = useTranslate();
  const { devices } = useSimulation();
  const CONT = useAtomValue(CONTAtom);
  const CTRL = useAtomValue(CTRLAtom);
  const phase = useAtomValue(dmaPhaseAtom);
  const access = useAtomValue(dmaAccessAtom);
  const busMaster = useAtomValue(busMasterAtom);

  if (!devices.dma) return null;

  const running = CTRL.bit(0);
  const burst = CTRL.bit(1);
  const reading = phase === "bus" && access?.kind === "read";
  const writing = phase === "bus" && access?.kind === "write";

  const status = (() => {
    if (phase === "hold") return { tone: "hold", text: "HOLD: le pide el bus a la CPU" } as const;
    if (phase === "bus") {
      const text = access
        ? access.kind === "read"
          ? `Usa el bus: lee ${hex(access.address)} de la memoria`
          : `Usa el bus: escribe en ${hex(access.address)}`
        : "Tiene el bus (HLDA): copia sin la CPU";
      return { tone: "bus", text } as const;
    }
    if (phase === "done") {
      return {
        tone: "done",
        text: devices.pic ? "Terminó: avisa al PIC por IRQ3" : "Terminó: CTRL bit 0 volvió a 0",
      } as const;
    }
    if (running) {
      return {
        tone: "ready",
        text: burst
          ? "Listo: al terminar la instrucción pide el bus y copia todo junto"
          : "Listo: al final de cada instrucción pide el bus y copia un byte",
      } as const;
    }
    return { tone: "idle", text: "Espera que la CPU lo programe (OUT)" } as const;
  })();

  return (
    <>
      <div
        className="absolute z-10 flex flex-col rounded-lg border border-stone-600 bg-stone-900 [&_*]:z-20"
        style={{ left: DMA_LEFT, top: dmaTop(!!devices.pic), width: DMA_WIDTH, height: DMA_HEIGHT }}
        data-testid="dma"
      >
        <div className="flex items-center gap-2">
          <span className="block w-min rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-mantis-700 px-2 py-1 text-2xl text-white">
            {translate("computer.dma.name")}
          </span>
          <span className="text-xs text-stone-400">{translate("computer.dma.subtitle")}</span>
        </div>

        {/* Recorrido de cada byte: ORIG → Dato → DEST */}
        <div className="flex items-start px-3 pt-4">
          <RegisterWithHint name="ORIG" port={0x60} hint="lee de" atom={ORIGAtom} />
          <FlowArrow active={reading} />
          <div className="flex flex-col items-center gap-1">
            <Register
              name="Dato"
              valueAtom={DATAAtom}
              springs="dma.DATA"
              className="!border-dashed"
            />
            <span className="text-[10px] leading-tight text-stone-400">byte que copia</span>
          </div>
          <FlowArrow active={writing} />
          <RegisterWithHint name="DEST" port={0x61} hint="escribe en" atom={DESTAtom} />
        </div>

        {/* Cuántos faltan y cómo copia */}
        <div className="mx-3 mt-2.5 flex items-center gap-3 border-t border-dashed border-stone-700 pt-4">
          <div className="flex items-center gap-1.5">
            <Register
              name="CONT"
              title={IOAddress.format(0x62)}
              valueAtom={CONTAtom}
              springs="dma.CONT"
            />
            <span className="text-[10px] leading-tight text-stone-400">
              {CONT.unsigned === 1 ? "falta 1 byte" : `faltan ${CONT.unsigned} bytes`}
            </span>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <Register
              name="CTRL"
              title={IOAddress.format(0x63)}
              valueAtom={CTRLAtom}
              springs="dma.CTRL"
            />
            <div className="flex w-[112px] flex-col gap-0.5">
              <Bit
                bit={0}
                on={running}
                icon={running ? "play" : "square"}
                label={running ? "copiando" : "detenido"}
              />
              <Bit
                bit={1}
                on={burst}
                icon={burst ? "fast-forward" : "step-forward"}
                label={burst ? "ráfaga" : "robo de ciclo"}
              />
            </div>
          </div>
        </div>

        <div
          className={clsx(
            "mx-3 mb-2 mt-auto flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium",
            status.tone === "idle" && "border-stone-700 text-stone-400",
            status.tone === "ready" && "border-mantis-600/60 bg-mantis-950/50 text-mantis-300",
            status.tone === "hold" && "animate-pulse border-red-400 bg-red-950/60 text-red-200",
            status.tone === "bus" && "border-red-400 bg-red-900/50 text-red-100",
            status.tone === "done" && "border-fuchsia-500/70 bg-fuchsia-950/60 text-fuchsia-200",
          )}
          data-testid="dma-status"
        >
          <span
            aria-hidden="true"
            className={clsx(
              "size-3.5 shrink-0",
              status.tone === "done"
                ? "icon-[lucide--bell-ring]"
                : status.tone === "hold" || status.tone === "bus"
                  ? "icon-[lucide--arrow-left-right]"
                  : "icon-[lucide--hourglass]",
            )}
          />
          {status.text}
        </div>
      </div>

      {/* Mientras el DMA tiene el bus, la CPU espera */}
      {busMaster === "dma" && (
        <div
          className="absolute left-[200px] top-[540px] z-30 flex items-center gap-1.5 rounded-md border border-red-400 bg-red-950/90 px-2 py-1 text-xs font-semibold text-red-100 shadow-lg"
          data-testid="cpu-waits-dma"
        >
          <span aria-hidden="true" className="icon-[lucide--pause] size-3.5" />
          CPU en espera: el bus lo usa el DMA
        </div>
      )}
    </>
  );
}

function RegisterWithHint({
  name,
  port,
  hint,
  atom,
}: {
  name: "ORIG" | "DEST";
  port: number;
  hint: string;
  atom: typeof ORIGAtom;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <Register
        name={name}
        title={IOAddress.format(port)}
        valueAtom={atom}
        springs={`dma.${name}`}
      />
      <span className="text-[10px] leading-tight text-stone-400">{hint}</span>
    </div>
  );
}

/** Flecha del recorrido del byte; se enciende (color del bus de datos) al usarla. */
function FlowArrow({ active }: { active: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        "mx-1 mt-[13px] flex flex-1 items-center transition-colors duration-200",
        active ? "text-mantis-400" : "text-stone-600",
      )}
    >
      <span className={clsx("h-0.5 flex-1 rounded-full bg-current", active && "animate-pulse")} />
      <span className="icon-[lucide--chevron-right] -ml-1.5 size-4" />
    </div>
  );
}

const BIT_ICONS = {
  play: "icon-[lucide--play]",
  square: "icon-[lucide--square]",
  "fast-forward": "icon-[lucide--fast-forward]",
  "step-forward": "icon-[lucide--step-forward]",
} as const;

function Bit({
  bit,
  on,
  icon,
  label,
}: {
  bit: 0 | 1;
  on: boolean;
  icon: keyof typeof BIT_ICONS;
  label: string;
}) {
  return (
    <span
      title={`Bit ${bit} de CTRL = ${on ? 1 : 0}`}
      className={clsx(
        "flex items-center gap-1 whitespace-nowrap rounded border px-1 py-px text-[10px] leading-none",
        on
          ? "border-mantis-500/70 bg-mantis-900/60 text-mantis-200"
          : "border-stone-700 bg-stone-800/60 text-stone-400",
      )}
    >
      <span className="font-mono text-stone-500">
        b{bit}={on ? 1 : 0}
      </span>
      <span aria-hidden="true" className={clsx(BIT_ICONS[icon], "size-2.5")} />
      {label}
    </span>
  );
}
