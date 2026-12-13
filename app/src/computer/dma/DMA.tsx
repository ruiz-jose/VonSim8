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
  const ORIG = useAtomValue(ORIGAtom);
  const DEST = useAtomValue(DESTAtom);
  const CONT = useAtomValue(CONTAtom);
  const CTRL = useAtomValue(CTRLAtom);
  const phase = useAtomValue(dmaPhaseAtom);
  const access = useAtomValue(dmaAccessAtom);
  const busMaster = useAtomValue(busMasterAtom);

  if (!devices.dma) return null;

  const running = CTRL.bit(0);
  const burst = CTRL.bit(1);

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

        <div className="grid grid-cols-5 items-start gap-x-2 px-3 pt-4">
          <RegisterWithHint name="ORIG" port={0x60} hint="origen" atom={ORIGAtom} />
          <RegisterWithHint name="DEST" port={0x61} hint="destino" atom={DESTAtom} />
          <RegisterWithHint name="CONT" port={0x62} hint="faltan" atom={CONTAtom} />
          <RegisterWithHint name="CTRL" port={0x63} atom={CTRLAtom} />
          <div className="flex flex-col items-center gap-1 border-l border-dashed border-stone-600 pl-2">
            <Register
              name="Dato"
              valueAtom={DATAAtom}
              springs="dma.DATA"
              className="!px-1.5 !py-0.5 !text-sm"
            />
            <span className="text-center text-[10px] leading-tight text-stone-400">
              byte que copia
            </span>
          </div>
        </div>

        {/* Bits de CTRL, sin pasar a binario */}
        <div className="flex items-center gap-1.5 px-3 pt-1.5 text-[10px]">
          <span className="text-stone-400">CTRL:</span>
          <Bit on={running} label={running ? "bit 0 = 1: copiando" : "bit 0 = 0: detenido"} />
          <Bit on={burst} label={burst ? "bit 1 = 1: ráfaga" : "bit 1 = 0: robo de ciclo"} />
          <span className="ml-auto font-mono text-stone-400">
            {CONT.unsigned > 0 && running ? `${hex(ORIG.unsigned)} → ${hex(DEST.unsigned)}` : ""}
          </span>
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
  name: "ORIG" | "DEST" | "CONT" | "CTRL";
  port: number;
  hint?: string;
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
      {hint && <span className="text-[10px] leading-tight text-stone-400">{hint}</span>}
    </div>
  );
}

function Bit({ on, label }: { on: boolean; label: string }) {
  return (
    <span
      className={clsx(
        "whitespace-nowrap rounded border px-1 py-px leading-none",
        on
          ? "border-mantis-500/70 bg-mantis-900/60 text-mantis-200"
          : "border-stone-700 bg-stone-800/60 text-stone-400",
      )}
    >
      {label}
    </span>
  );
}
