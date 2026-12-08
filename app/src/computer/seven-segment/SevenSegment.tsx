import { IOAddress } from "@vonsim/common/address";
import { useAtomValue } from "jotai";

import { Register } from "@/computer/shared/Register";
import { outputLayout } from "@/computer/simple-outputs/layout";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

import { sevenSegmentAtom } from "./state";

// Colores fijos: el display se ve igual en modo claro y oscuro (como la pantalla)
const ON = "#ef4444";
const OFF = "#3b1414";

/** Segmentos: bit 0 = a … bit 6 = g (rectángulos en un viewBox de 120×170). */
const SEGMENTS = [
  { bit: 0, name: "a", x: 22, y: 4, w: 56, h: 12 },
  { bit: 1, name: "b", x: 82, y: 18, w: 12, h: 60 },
  { bit: 2, name: "c", x: 82, y: 92, w: 12, h: 60 },
  { bit: 3, name: "d", x: 22, y: 154, w: 56, h: 12 },
  { bit: 4, name: "e", x: 6, y: 92, w: 12, h: 60 },
  { bit: 5, name: "f", x: 6, y: 18, w: 12, h: 60 },
  { bit: 6, name: "g", x: 22, y: 79, w: 56, h: 12 },
] as const;

/**
 * Display de 7 segmentos en el puerto 51h. Cada bit prende un segmento
 * (bit 0 = a … bit 6 = g, bit 7 = punto). No necesita configuración.
 */
export function SevenSegment() {
  const translate = useTranslate();
  const { devices } = useSimulation();
  const value = useAtomValue(sevenSegmentAtom);

  if (!devices.sevenSegment) return null;

  const { left, top } = outputLayout("sevenSegment", devices);
  const dp = value.bit(7);

  return (
    <div
      className="absolute z-10 h-[295px] w-[240px] rounded-lg border border-stone-600 bg-stone-900 [&_*]:z-20"
      style={{ left, top }}
      data-testid="seven-segment"
    >
      <span className="block size-min whitespace-nowrap rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-mantis-700 px-2 py-1 text-2xl text-white">
        {translate("computer.seven-segment.name")}
      </span>

      <div className="flex justify-end px-4 pb-4 pt-3">
        {/* El registro queda abajo, donde llegan los buses */}
        <div className="absolute bottom-5 left-4">
          <Register
            name="PORT"
            title={IOAddress.format(0x51)}
            valueAtom={sevenSegmentAtom}
            springs="sevenSegment.PORT"
          />
        </div>

        <div className="rounded-xl p-2.5" style={{ background: "#1c1917" }}>
          <svg viewBox="0 0 120 170" className="h-[150px] w-[106px]" aria-label="display">
            {SEGMENTS.map(segment => {
              const on = value.bit(segment.bit);
              return (
                <g key={segment.name} data-testid={`segment-${segment.name}`} data-on={on}>
                  <title>{`bit ${segment.bit}: ${segment.name}`}</title>
                  <rect
                    x={segment.x}
                    y={segment.y}
                    width={segment.w}
                    height={segment.h}
                    rx={6}
                    style={{
                      fill: on ? ON : OFF,
                      filter: on ? `drop-shadow(0 0 5px ${ON})` : undefined,
                      transition: "fill 150ms",
                    }}
                  />
                  <text
                    x={segment.x + segment.w / 2}
                    y={segment.y + segment.h / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    style={{
                      fill: on ? "#450a0a" : "#a8a29e",
                      fontSize: 10,
                      fontFamily: "monospace",
                    }}
                  >
                    {segment.name}
                  </text>
                </g>
              );
            })}
            <g data-testid="segment-dp" data-on={dp}>
              <title>bit 7: punto</title>
              <circle
                cx={110}
                cy={160}
                r={6}
                style={{
                  fill: dp ? ON : OFF,
                  filter: dp ? `drop-shadow(0 0 5px ${ON})` : undefined,
                }}
              />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
