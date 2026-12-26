import { IOAddress } from "@vonsim/common/address";
import clsx from "clsx";
import { useAtomValue } from "jotai";

import { Register } from "@/computer/shared/Register";
import { useSimulation } from "@/computer/simulation";
import { switchesAtom } from "@/computer/switches/state";
import { useTranslate } from "@/lib/i18n";

import { PIO_HEIGHT, PIO_LEFT, PIO_TOP, PIO_WIDTH, PORT_TOPS } from "./layout";
import { bitPasses, portStatus } from "./port-status";
import { CAAtom, CBAtom, PAAtom, PBAtom } from "./state";

const PORTS = {
  A: {
    device: "input",
    data: { name: "PA", address: 0x30, atom: PAAtom, springs: "pio.PA" },
    config: { name: "CA", address: 0x32, atom: CAAtom, springs: "pio.CA" },
  },
  B: {
    device: "output",
    data: { name: "PB", address: 0x31, atom: PBAtom, springs: "pio.PB" },
    config: { name: "CB", address: 0x33, atom: CBAtom, springs: "pio.CB" },
  },
} as const;

const BITS = [7, 6, 5, 4, 3, 2, 1, 0];

/**
 * PIO en los puertos 30h–33h. Al lado de cada registro de datos se ven sus 8
 * bits y, al lado del de configuración, una flecha por bit: hacia dónde va.
 */
export function PIO() {
  const translate = useTranslate();
  const { devices } = useSimulation();

  if (!devices.pio) return null;

  return (
    <div
      className="absolute z-10 rounded-lg border border-stone-600 bg-stone-900 [&_*]:z-20"
      style={{ left: PIO_LEFT, top: PIO_TOP, width: PIO_WIDTH, height: PIO_HEIGHT }}
      data-testid="pio"
    >
      <div className="flex items-center gap-2 pr-2">
        <span className="block w-min rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-mantis-700 px-2 py-1 text-2xl text-white">
          {translate("computer.pio.name")}
        </span>
        <span className="text-xs leading-tight text-stone-300">
          {translate("computer.pio.subtitle")}
        </span>
      </div>

      <Port port="A" />
      <hr className="absolute inset-x-0 border-stone-700" style={{ top: PORT_TOPS.B - 4 }} />
      <Port port="B" />
    </div>
  );
}

function Port({ port }: { port: "A" | "B" }) {
  const translate = useTranslate();
  const { device, data, config } = PORTS[port];
  const dataValue = useAtomValue(data.atom);
  const configValue = useAtomValue(config.atom);
  const switches = useAtomValue(switchesAtom);
  const signal = port === "A" ? switches : dataValue;
  const { connected, blocked } = portStatus(configValue, signal, device);

  return (
    <div className="absolute inset-x-3 h-[88px]" style={{ top: PORT_TOPS[port] }}>
      <div className="absolute left-0 top-3">
        <Register
          name={data.name}
          title={IOAddress.format(data.address)}
          valueAtom={data.atom}
          springs={data.springs}
          className="!py-0.5"
        />
      </div>
      <div className="absolute left-0 top-14">
        <Register
          name={config.name}
          title={IOAddress.format(config.address)}
          valueAtom={config.atom}
          springs={config.springs}
          className="!py-0.5"
        />
      </div>

      <div className="absolute right-0 top-0 flex gap-0.5">
        {BITS.map(bit => {
          const on = dataValue.bit(bit);
          const input = configValue.bit(bit);
          const passes = bitPasses(configValue, bit, device);
          const lost = !passes && signal.bit(bit);
          return (
            <div
              key={bit}
              className={clsx("flex w-5 flex-col items-center", bit === 3 && "ml-1.5")}
              title={translate(`computer.pio.bit-${input ? "input" : "output"}`, bit)}
            >
              <span className="h-3 text-[10px] leading-3 text-stone-400">{bit}</span>
              <span
                className={clsx(
                  "flex h-6 w-full items-center justify-center rounded border font-mono text-sm leading-none",
                  on
                    ? "border-mantis-500 bg-mantis-700 font-bold text-white"
                    : "border-stone-700 bg-stone-800/60 text-stone-300",
                )}
                data-testid={`pio-${data.name}-${bit}`}
              >
                {on ? 1 : 0}
              </span>
              <span
                className={clsx(
                  "mt-3 flex h-5 w-full items-center justify-center rounded",
                  passes && "bg-mantis-950/60 text-mantis-300",
                  !passes && !lost && "bg-stone-800/60 text-stone-400",
                  lost && "bg-amber-950/60 text-amber-300",
                )}
                data-testid={`pio-${config.name}-${bit}`}
                data-direction={input ? "input" : "output"}
              >
                <span
                  aria-hidden="true"
                  className={clsx(
                    "size-4",
                    input ? "icon-[lucide--arrow-left]" : "icon-[lucide--arrow-right]",
                  )}
                />
              </span>
            </div>
          );
        })}
      </div>

      <span
        className={clsx(
          "absolute right-0 top-[73px] flex w-[182px] items-center gap-1 whitespace-nowrap text-[11px] leading-[14px]",
          blocked ? "font-semibold text-amber-300" : "text-stone-300",
        )}
        data-testid={`pio-status-${port}`}
      >
        {blocked && (
          <span
            aria-hidden="true"
            className="icon-[lucide--triangle-alert] size-3 shrink-0 text-amber-300"
          />
        )}
        {translate(`computer.pio.status-${port}`, connected)}
      </span>
    </div>
  );
}
