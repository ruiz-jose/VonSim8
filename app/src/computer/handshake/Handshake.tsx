import { IOAddress } from "@vonsim/common/address";
import { displayCharacter } from "@vonsim/common/ascii";
import clsx from "clsx";
import { useAtomValue } from "jotai";

import { Register } from "@/computer/shared/Register";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

import { HANDSHAKE_HEIGHT, HANDSHAKE_LEFT, HANDSHAKE_TOP, HANDSHAKE_WIDTH } from "./layout";
import { DATAAtom, STATEAtom } from "./state";
import { handshakeStatus } from "./status";

/**
 * Handshake en los puertos 40h–41h. DATA lleva el carácter a la impresora y
 * cada bit de STATE se muestra con lo que significa. Los bits strobe y busy
 * quedan a la altura de su cable (ver layout.ts).
 */
export function Handshake() {
  const translate = useTranslate();
  const { devices } = useSimulation();
  const data = useAtomValue(DATAAtom).unsigned;
  const state = useAtomValue(STATEAtom);

  if (!devices.handshake) return null;

  const status = handshakeStatus(state, !!devices.pic);
  const interrupts = state.bit(7);
  const busy = state.bit(0);

  return (
    <div
      className="absolute z-10 rounded-lg border border-stone-600 bg-stone-900 [&_*]:z-20"
      style={{
        left: HANDSHAKE_LEFT,
        top: HANDSHAKE_TOP,
        width: HANDSHAKE_WIDTH,
        height: HANDSHAKE_HEIGHT,
      }}
      data-testid="handshake"
    >
      <div className="flex items-center gap-2 pr-2">
        <span className="block w-min rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-mantis-700 px-2 py-1 text-2xl text-white">
          {translate("computer.handshake.name")}
        </span>
        <span className="text-xs leading-tight text-stone-300">
          {translate("computer.handshake.subtitle")}
        </span>
      </div>

      <div className="absolute inset-x-3 top-[60px] flex items-center gap-2.5">
        <Register
          name="DATA"
          title={IOAddress.format(0x40)}
          valueAtom={DATAAtom}
          springs="handshake.DATA"
        />
        <span className="flex items-center gap-1.5 text-xs text-stone-300">
          {data === 0 ? (
            translate("computer.handshake.no-char")
          ) : (
            <>
              {translate("computer.handshake.char")}
              <b className="rounded bg-mantis-700 px-1.5 py-0.5 font-mono text-sm leading-none text-white">
                {displayCharacter(data)}
              </b>
            </>
          )}
        </span>
      </div>

      <div className="absolute inset-x-3 top-[112px] flex items-center gap-2">
        <Register
          name="STATE"
          title={IOAddress.format(0x41)}
          valueAtom={STATEAtom}
          springs="handshake.STATE"
          className="!px-1.5"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <Bit
            bit={7}
            on={interrupts}
            tone="mantis"
            label={translate(`computer.handshake.bit7-${interrupts ? "on" : "off"}`)}
          />
          <Bit
            bit={1}
            on={state.bit(1)}
            tone="mantis"
            label={translate("computer.handshake.strobe")}
          />
          <Bit
            bit={0}
            on={busy}
            tone="amber"
            label={translate(`computer.handshake.busy-${busy ? "on" : "off"}`)}
          />
        </div>
      </div>

      <div
        className={clsx(
          "absolute inset-x-3 bottom-2 flex items-center gap-1.5 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-xs font-medium",
          status === "ready" && "border-mantis-600/60 bg-mantis-950/50 text-mantis-300",
          status === "busy" && "border-amber-500/70 bg-amber-950/60 text-amber-200",
          status === "interrupt" && "border-fuchsia-500/70 bg-fuchsia-950/60 text-fuchsia-200",
        )}
        data-testid="handshake-status"
      >
        <span
          aria-hidden="true"
          className={clsx(
            "size-3.5 shrink-0",
            status === "ready" && "icon-[lucide--check]",
            status === "busy" && "icon-[lucide--hourglass]",
            status === "interrupt" && "icon-[lucide--bell-ring]",
          )}
        />
        {translate(`computer.handshake.status.${status}`)}
      </div>
    </div>
  );
}

/** Un bit de STATE con su valor y lo que significa. */
function Bit({
  bit,
  on,
  tone,
  label,
}: {
  bit: 0 | 1 | 7;
  on: boolean;
  tone: "mantis" | "amber";
  label: string;
}) {
  return (
    <span
      className={clsx(
        "flex h-[18px] items-center gap-1 whitespace-nowrap rounded border px-1 text-[11px] leading-none",
        !on && "border-stone-700 bg-stone-800/60 text-stone-300",
        on && tone === "mantis" && "border-mantis-500/70 bg-mantis-900/60 text-mantis-200",
        on && tone === "amber" && "border-amber-500/70 bg-amber-950/60 text-amber-200",
      )}
    >
      <span className="font-mono opacity-80">
        b{bit}={on ? 1 : 0}
      </span>
      {label}
    </span>
  );
}
