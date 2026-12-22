import type { Byte } from "@vonsim/common/byte";
import clsx from "clsx";

import { ByteValue } from "@/computer/shared/ByteValue";
import { kindColors } from "@/computer/shared/kind-colors";

import type { CellLayout } from "./cell-kind";
import { describeVectorEntry, type VectorEntry, vectorRoutineStyles } from "./interrupt-vector";

const toHex = (value: number) => value.toString(16).toUpperCase().padStart(2, "0");

/** Contenido de la ventana que se abre al hacer clic en una celda de memoria. */
export function CellDetails({
  address,
  title,
  value,
  layout,
  owner,
  isIP,
  isSP,
  vector,
  stackText,
}: {
  address: number;
  title: string;
  value: Byte<8>;
  layout: CellLayout;
  owner: CellLayout;
  isIP: boolean;
  isSP: boolean;
  vector: VectorEntry | null;
  stackText: string | null;
}) {
  const { kind } = layout;
  const vectorStyle = vector && kind === "io" ? vectorRoutineStyles[vector.kind] : null;
  const colors = vectorStyle ?? (kind ? kindColors[kind] : null);

  return (
    <>
      <header
        className={clsx("border-b px-4 py-2.5", colors?.cell ?? "border-stone-700 bg-stone-800/60")}
      >
        <div className="flex items-center gap-2">
          <h3 className="mr-auto text-lg font-bold text-white">{title}</h3>
          {isIP && (
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
              IP
            </span>
          )}
          {isSP && (
            <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-stone-950">
              SP
            </span>
          )}
          <span
            className={clsx(
              "flex items-center gap-1.5 text-sm font-semibold",
              colors?.label ?? "text-stone-400",
            )}
          >
            {kind && (
              <span
                aria-hidden="true"
                className={clsx("size-2.5 rounded-full", kindColors[kind].dot)}
              />
            )}
            {kind ? kindColors[kind].name : "Sin usar"}
          </span>
        </div>
        <p className="text-xs text-stone-300">
          Fila {toHex(address & 0xf0)} + columna {(address & 0x0f).toString(16).toUpperCase()}
        </p>
      </header>

      <div className="space-y-3 px-4 py-3">
        <CellContent
          address={address}
          layout={layout}
          owner={owner}
          vector={vector}
          stackText={stackText}
        />
        <ByteValue value={value} />
      </div>
    </>
  );
}

/** Qué guarda la celda, en una o dos líneas. Nada si el programa no la usa. */
function CellContent({
  address,
  layout,
  owner,
  vector,
  stackText,
}: {
  address: number;
  layout: CellLayout;
  owner: CellLayout;
  vector: VectorEntry | null;
  stackText: string | null;
}) {
  const { kind, program } = layout;
  const position =
    layout.size > 1 ? `byte ${address - layout.start + 1} de ${layout.size}` : "1 byte";

  if (kind === "stack") return <p className="text-sm text-stone-200">{stackText}</p>;

  if (program) {
    const instruction = owner.program?.name ?? program.name;
    return (
      <div className="text-sm text-stone-300">
        <p className="break-words font-mono text-base font-bold text-white">
          {owner.program?.codeLabel && (
            <span className="text-violet-300">{owner.program.codeLabel}: </span>
          )}
          {instruction}
        </p>
        <p>
          {program.mnemonic ? (
            "Código de operación"
          ) : (
            <>
              Operando <b className="font-mono text-white">{program.name}</b>
            </>
          )}
          {" · "}
          <span className="whitespace-nowrap">{position}</span>
        </p>
        {vector && <p className="mt-1">Vector de interrupciones · {describeVectorEntry(vector)}</p>}
      </div>
    );
  }

  if (vector) {
    const style = vectorRoutineStyles[vector.kind];
    return (
      <div className="flex items-start gap-2 text-sm text-stone-300">
        <span
          className={clsx(
            "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md",
            style.badge,
          )}
        >
          <span aria-hidden="true" className={clsx(style.icon, "size-4")} />
        </span>
        <p>
          <b className="font-semibold text-white">Vector de interrupciones</b>
          <br />
          {describeVectorEntry(vector)}
        </p>
      </div>
    );
  }

  if (kind === "data") {
    return (
      <div className="text-sm text-stone-300">
        <p className="break-words font-mono text-base font-bold text-white">
          {owner.dataLabel ?? "Dato sin nombre"}
          {layout.dataOffset > 0 && ` + ${layout.dataOffset}`}
        </p>
        <p>Variable · {position}</p>
      </div>
    );
  }

  return null;
}
