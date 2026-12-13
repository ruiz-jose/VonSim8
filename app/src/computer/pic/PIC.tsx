import { IOAddress } from "@vonsim/common/address";
import clsx from "clsx";
import { useAtomValue } from "jotai";

import { Register } from "@/computer/shared/Register";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

import { LINE_DEVICES, picJourneyAtom } from "./journey";
import { IMRAtom, IRRAtom, ISRAtom, linesAtoms } from "./state";

/** Líneas que se muestran (las que tienen un dispositivo posible). */
const LINES = [0, 1, 2, 3] as const;

/**
 * PIC: además de los registros (IMR, IRR, ISR e ID de cada línea), muestra
 * una tabla por línea para leer los bits sin pasar a binario: si la línea
 * está habilitada o bloqueada (IMR), si pidió (IRR) y si se está atendiendo
 * (ISR).
 */
export function PIC() {
  const translate = useTranslate();
  const { devices } = useSimulation();
  const IMR = useAtomValue(IMRAtom);
  const IRR = useAtomValue(IRRAtom);
  const ISR = useAtomValue(ISRAtom);
  const journey = useAtomValue(picJourneyAtom);

  if (!devices.pic) return null;

  const connected = [!!devices.timer, !!devices.keyboard, !!devices.handshake, !!devices.dma];
  const activeLine = journey.step !== null && !journey.done ? journey.line : null;

  return (
    <div
      className="absolute left-0 top-[700px] z-10 flex h-[250px] w-[450px] flex-col rounded-lg border border-stone-600 bg-stone-900 [&_*]:z-20"
      data-testid="pic"
    >
      <div className="flex items-center gap-2">
        <span className="block w-min rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-mantis-700 px-2 py-1 text-2xl text-white">
          {translate("computer.pic")}
        </span>
        <span className="text-xs text-stone-400">Controlador de interrupciones</span>
      </div>

      <div className="grid grow grid-cols-[136px_repeat(4,1fr)] items-center gap-x-1 px-2 pb-1.5">
        {/* Encabezado: una columna por línea */}
        <span />
        {LINES.map(line => (
          <div
            key={line}
            className={clsx(
              "flex flex-col items-center rounded-t-md pt-0.5 leading-tight",
              activeLine === line && "bg-fuchsia-950/60",
            )}
          >
            <span className="text-xs font-bold text-stone-200">IRQ{line}</span>
            <span
              className={clsx(
                "text-[10px]",
                connected[line] ? "text-fuchsia-300" : "text-stone-500",
              )}
            >
              {LINE_DEVICES[line] ?? "libre"}
            </span>
          </div>
        ))}

        <RowLabel address={0x21} name="IMR" valueAtom={IMRAtom} hint="máscara" />
        {LINES.map(line =>
          IMR.bit(line) ? (
            <Cell
              key={line}
              active={activeLine === line}
              tone="off"
              icon="lock"
              label="bloqueada"
            />
          ) : (
            <Cell
              key={line}
              active={activeLine === line}
              tone="on"
              icon="lock-open"
              label="habilitada"
            />
          ),
        )}

        <RowLabel address={0x22} name="IRR" valueAtom={IRRAtom} hint="pedidos" />
        {LINES.map(line =>
          IRR.bit(line) ? (
            <Cell
              key={line}
              active={activeLine === line}
              tone="request"
              icon="bell-ring"
              label="pidió"
            />
          ) : (
            <Cell key={line} active={activeLine === line} tone="idle" label="—" />
          ),
        )}

        <RowLabel address={0x23} name="ISR" valueAtom={ISRAtom} hint="servicio" />
        {LINES.map(line =>
          ISR.bit(line) ? (
            <Cell
              key={line}
              active={activeLine === line}
              tone="service"
              icon="cog"
              label="atendiendo"
            />
          ) : (
            <Cell key={line} active={activeLine === line} tone="idle" label="—" />
          ),
        )}

        <span className="pl-1 text-[11px] leading-tight text-stone-400">
          <span className="font-bold text-stone-300">ID</span> de cada línea
          <br />
          (número de interrupción)
        </span>
        {LINES.map(line => (
          <div
            key={line}
            className={clsx(
              "flex h-full items-center justify-center rounded-b-md pt-2",
              activeLine === line && "bg-fuchsia-950/60",
            )}
          >
            <Register
              name={`ID`}
              title={IOAddress.format(0x24 + line)}
              valueAtom={linesAtoms[line]}
              springs={`pic.IRQ${line}` as "pic.IRQ0"}
              className="!px-1.5 !py-0.5 text-sm"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function RowLabel({
  address,
  name,
  valueAtom,
  hint,
}: {
  address: number;
  name: "IMR" | "IRR" | "ISR";
  valueAtom: typeof IMRAtom;
  hint: string;
}) {
  return (
    <div className="flex items-center gap-1 pt-2.5">
      {/* Dirección del puerto como en los demás módulos de E/S: etiqueta
          verde adelante del recuadro del registro. */}
      <Register
        name={name}
        title={IOAddress.format(address)}
        valueAtom={valueAtom}
        springs={`pic.${name}`}
        emphasis
        className="!px-1.5 !py-0.5 !text-sm"
      />
      <span className="whitespace-nowrap text-[10px] leading-tight text-stone-400">{hint}</span>
    </div>
  );
}

const tones = {
  on: "border-mantis-600/60 bg-mantis-950/50 text-mantis-300",
  off: "border-stone-700 bg-stone-800/60 text-stone-500",
  request: "border-amber-400 bg-amber-900/60 text-amber-200",
  service: "border-mantis-400 bg-mantis-800/70 text-mantis-100",
  idle: "border-transparent text-stone-600",
} as const;

function Cell({
  tone,
  icon,
  label,
  active,
}: {
  tone: keyof typeof tones;
  icon?: "lock" | "lock-open" | "bell-ring" | "cog";
  label: string;
  active: boolean;
}) {
  return (
    <div
      className={clsx(
        "flex h-full items-center justify-center py-0.5",
        active && "bg-fuchsia-950/60",
      )}
    >
      <span
        className={clsx(
          "flex items-center gap-0.5 whitespace-nowrap rounded border px-1 py-px text-[9px] leading-none",
          tones[tone],
          tone === "request" && "animate-pulse",
        )}
      >
        {icon === "lock" && <span aria-hidden="true" className="icon-[lucide--lock] size-3" />}
        {icon === "lock-open" && (
          <span aria-hidden="true" className="icon-[lucide--lock-open] size-3" />
        )}
        {icon === "bell-ring" && (
          <span aria-hidden="true" className="icon-[lucide--bell-ring] size-3" />
        )}
        {icon === "cog" && <span aria-hidden="true" className="icon-[lucide--cog] size-3" />}
        {label}
      </span>
    </div>
  );
}
