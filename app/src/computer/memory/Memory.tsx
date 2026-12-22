import { MemoryAddress } from "@vonsim/common/address";
import type { Byte } from "@vonsim/common/byte";
import clsx from "clsx";
import { useAtomValue, useSetAtom } from "jotai";
import { useMemo } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import {
  hasINTInstructionAtom,
  mayUsePICAtom,
  registerAtoms,
  showSPAtom,
} from "@/computer/cpu/state";
import { dataAddressesAtom, programAddressesAtom } from "@/computer/memory/state";
import { kindColors } from "@/computer/shared/kind-colors";
import { KindLegend } from "@/computer/shared/KindLegend";
import { animated, getSpring } from "@/computer/shared/springs";
import { useChangeHighlight } from "@/hooks/useChangeHighlight";
import { useTranslate } from "@/lib/i18n";

import { type CellLayout, hasBridge, layoutCells } from "./cell-kind";
import { CellLabel } from "./CellLabel";
import { InstructionBadges } from "./InstructionBadges";
import {
  describeVectorEntry,
  isVectorAddress,
  type VectorEntry,
  vectorEntry,
  vectorRoutineStyles,
} from "./interrupt-vector";
import { describeStackRole, type StackRole, stackRoleAt } from "./stack";
import {
  describeStackSource,
  stackOriginsAtom,
  type StackSource,
  stackSourceShort,
} from "./stack-origin";
import {
  hoveredCellAtom,
  memoryAccessAtom,
  memoryAddressAnchor,
  memoryShownAtom,
  operatingAddressAtom,
  writtenAddressesAtom,
} from "./state";
import { vectorLookupAtom } from "./vector-lookup";

export function Memory() {
  const translate = useTranslate();

  const memory = useAtomValue(memoryShownAtom);
  const ip = useAtomValue(registerAtoms.IP);
  const programAddresses = useAtomValue(programAddressesAtom);
  const dataAddresses = useAtomValue(dataAddressesAtom);
  const sp = useAtomValue(registerAtoms.SP);
  const showSP = useAtomValue(showSPAtom);
  const hasINT = useAtomValue(hasINTInstructionAtom);
  const mayUsePIC = useAtomValue(mayUsePICAtom);
  const writtenAddresses = useAtomValue(writtenAddressesAtom);
  const stackOrigins = useAtomValue(stackOriginsAtom);
  const vectorLookup = useAtomValue(vectorLookupAtom);

  // El vector de interrupciones se muestra si hay instrucciones INT o si se usa el PIC
  const showInterruptVector = hasINT || mayUsePIC;
  const spValue = showSP ? Number(sp.valueOf()) : null;

  // Qué guarda cada celda y cuáles van unidas (misma instrucción o variable)
  const layout = useMemo(
    () => layoutCells({ programAddresses, dataAddresses, showInterruptVector, sp: spValue }),
    [programAddresses, dataAddresses, showInterruptVector, spValue],
  );

  if (memory.length === 0) return null;

  const rows = Array.from({ length: memory.length / COLUMNS }, (_, row) =>
    memory.slice(row * COLUMNS, (row + 1) * COLUMNS),
  );

  // Etiqueta del código en una dirección (para saber a qué rutina apunta el vector)
  const codeLabelAt = (address: number) => layout[address]?.program?.codeLabel ?? null;

  const ipAddress = Number(ip.valueOf());

  return (
    <div
      className="absolute left-[800px] top-[-160px] z-10 size-auto rounded-2xl border border-stone-700 bg-stone-900 shadow-2xl [&_*]:z-20"
      data-testid="memory-component"
    >
      <div className="flex items-center justify-between gap-3 pr-3">
        <span className="block w-min rounded-br-xl rounded-tl-2xl bg-mantis-700 px-3 py-1 text-3xl text-white shadow">
          {translate("computer.memory.name")}
        </span>
        <HoveredCellReadout layout={layout} />
        <KindLegend />
      </div>

      <div className="mx-2.5 mb-2.5 mt-1">
        <table className="mx-auto w-auto border-separate border-spacing-[3px] text-center font-mono text-base">
          <thead>
            <tr>
              <th></th>
              {Array.from({ length: COLUMNS }).map((_, column) => (
                <th key={column} className={clsx("h-5 p-0", hasGap(column) && "pl-1.5")}>
                  <AxisLabel axis="column" index={column} ipIndex={ipAddress % COLUMNS} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                <th className={clsx("w-9 p-0", hasGap(rowIndex) && "pt-1.5")}>
                  <AxisLabel
                    axis="row"
                    index={rowIndex}
                    ipIndex={Math.floor(ipAddress / COLUMNS)}
                  />
                </th>
                {row.map((cell, column) => {
                  const address = Number(cell.address.valueOf());
                  return (
                    <td
                      key={column}
                      className={clsx(
                        "p-0",
                        // Un pequeño espacio cada 4 columnas y filas para ubicarse más rápido
                        hasGap(column) && "pl-1.5",
                        hasGap(rowIndex) && "pt-1.5",
                      )}
                    >
                      <MemoryCell
                        address={cell.address}
                        value={cell.value}
                        layout={layout[address]}
                        isIP={address === ipAddress}
                        isVectorLookup={vectorLookup?.entry === address}
                        stackSource={stackOrigins[address] ?? null}
                        stackRole={spValue === null ? null : stackRoleAt(address, spValue)}
                        vector={
                          showInterruptVector && isVectorAddress(address)
                            ? vectorEntry(address, Number(cell.value.unsigned), codeLabelAt)
                            : null
                        }
                        isWritten={writtenAddresses.has(address)}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const COLUMNS = 16;

/** Separación extra cada 4 filas o columnas. */
const hasGap = (index: number) => index % 4 === 0 && index !== 0;

const toHex = (value: number) => value.toString(16).toUpperCase().padStart(2, "0");

/**
 * Número de fila (00, 10, 20...) o de columna (0 a F). Fila + columna = dirección.
 * En rojo, la fila y la columna de IP; en claro, las de la celda bajo el puntero.
 */
function AxisLabel({
  axis,
  index,
  ipIndex,
}: {
  axis: "row" | "column";
  index: number;
  ipIndex: number;
}) {
  const hovered = useAtomValue(hoveredCellAtom);
  const hoveredIndex =
    hovered === null ? null : axis === "row" ? Math.floor(hovered / COLUMNS) : hovered % COLUMNS;
  return (
    <span
      className={clsx(
        "inline-flex h-5 min-w-6 items-center justify-center rounded-md px-1 text-sm font-semibold transition-colors",
        index === hoveredIndex
          ? "bg-stone-200 text-stone-900"
          : index === ipIndex
            ? "bg-red-950 text-red-300"
            : "text-stone-400",
      )}
    >
      {axis === "row" ? toHex(index * COLUMNS) : index.toString(16).toUpperCase()}
    </span>
  );
}

/** Dirección y contenido de la celda bajo el puntero, junto al título. */
function HoveredCellReadout({ layout }: { layout: CellLayout[] }) {
  const hovered = useAtomValue(hoveredCellAtom);
  if (hovered === null) return null;
  const { kind, program, dataLabel, dataOffset } = layout[hovered];
  const variable = dataOffset > 0 ? layout[hovered - dataOffset].dataLabel : dataLabel;
  const content =
    kind === "stack"
      ? "pila"
      : program
        ? program.name
        : kind === "data"
          ? `${variable ?? "dato"}${dataOffset > 0 ? ` + ${dataOffset}` : ""}`
          : kind === "io"
            ? `vector INT ${hovered}`
            : "sin usar";
  return (
    // aria-hidden: cada celda ya anuncia su dirección y su contenido
    <span
      aria-hidden="true"
      className="flex min-w-0 flex-1 items-center gap-2 whitespace-nowrap text-sm text-stone-300"
    >
      <b className="font-mono text-base text-white">{toHex(hovered)}h</b>
      <span className="truncate">{content}</span>
    </span>
  );
}

function MemoryCell({
  address,
  value,
  layout,
  isIP,
  stackRole,
  stackSource,
  isVectorLookup,
  vector,
  isWritten,
}: {
  address: MemoryAddress;
  value: Byte<8>;
  layout: CellLayout;
  isIP: boolean;
  stackRole: StackRole | null;
  stackSource: StackSource | null;
  isVectorLookup: boolean;
  vector: VectorEntry | null;
  isWritten: boolean;
}) {
  const { kind, program, dataLabel, dataOffset, joinedBefore, joinedAfter } = layout;
  const label = program?.name || dataLabel;
  const length = program?.length ?? null;
  const codeLabel = program?.codeLabel ?? null;
  const setHovered = useSetAtom(hoveredCellAtom);
  const translate = useTranslate();
  const operatingAddress = useAtomValue(operatingAddressAtom);
  // La memoria está accediendo a esta celda (llegó la dirección del MAR)
  const access = useAtomValue(memoryAccessAtom);
  const accessed = access?.address === address.value ? access : null;
  // SP apunta a esta celda (tope, o fondo si la pila está vacía)
  const isSP = stackRole === "top" || stackRole === "empty";
  const isStackData = stackRole === "data";
  // Qué registro se guardó en este byte (solo si todavía es parte de la pila)
  const source = stackRole === "top" || stackRole === "data" ? (stackSource ?? null) : null;
  const sourceText = source ? describeStackSource(source, Number(value.unsigned)) : null;
  const stackText = stackRole
    ? `${describeStackRole(stackRole)}${sourceText ? ` ${sourceText}` : ""}`
    : null;

  // Resaltar la celda si su valor cambió en el último paso
  const changed = useChangeHighlight(Number(value));

  const title = translate("computer.memory.cell", address);
  const vectorStyle = vector ? vectorRoutineStyles[vector.kind] : null;
  const vectorText = vector ? describeVectorEntry(vector) : null;
  // Celda sin usar: queda apagada para que se destaque lo que sí tiene algo
  const isUnused = !kind && Number(value.unsigned) === 0 && !changed && !accessed && !isIP;
  const colors = kind === "io" && vectorStyle ? vectorStyle : kind ? kindColors[kind] : null;
  // Entrada del vector sin rutina asignada: también apagada
  const isFreeEntry = kind === "io" && vector?.kind === "empty";
  const isPointed = isIP || isSP || isVectorLookup;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <animated.div
          role="button"
          title={`${title}${vectorText ? ` · ${vectorText}` : ""}${stackText ? ` · ${stackText}` : ""}${changed ? " (cambió en el último paso)" : ""}`}
          aria-label={`${title}: ${value.toString("hex")}${label ? ` (${label})` : ""}${vectorText ? `, vector de interrupciones, ${vectorText}` : ""}${stackText ? `, ${stackText}` : ""}${changed ? ", cambió en el último paso" : ""}`}
          data-changed={changed ? "true" : undefined}
          data-kind={kind ?? undefined}
          onPointerEnter={() => setHovered(address.value)}
          onPointerLeave={() => setHovered(null)}
          className={clsx(
            "relative flex h-[42px] w-[41px] cursor-pointer select-none items-center justify-center border font-mono transition-all duration-200",
            // Los bytes de una misma instrucción o variable forman un solo bloque
            joinedBefore ? "border-l-0" : "rounded-l-lg",
            joinedAfter ? "border-r-0" : "rounded-r-lg",
            stackRole === "empty"
              ? "border-dashed border-yellow-500"
              : (colors?.cell ??
                  (isUnused
                    ? "border-transparent bg-stone-800/50"
                    : "border-stone-600 bg-stone-800")),
            isUnused || isFreeEntry ? "text-stone-400/80" : "text-stone-100",
            isWritten && "underline decoration-sky-400 decoration-2 underline-offset-2",
            // Arriba de las vecinas, para que no tapen el marco
            isPointed && "!z-[25]",
            // Lo que cambió en el último paso. Celeste (no ámbar) para que no se
            // confunda con el amarillo de la pila
            changed && !isPointed && "z-10 ring-2 ring-inset ring-sky-300",
            isUnused ? "hover:bg-stone-700" : "hover:brightness-125",
            // Celda seleccionada por la dirección del MAR: queda arriba de las vecinas
            accessed && "!z-30",
          )}
          style={
            address.value === operatingAddress.value && !isUnused
              ? getSpring("memory.operating-cell")
              : undefined
          }
        >
          {/* Borde superior: hasta acá viaja la dirección que sale del MAR */}
          <span
            aria-hidden="true"
            data-value-anchor={memoryAddressAnchor(address.value)}
            className="pointer-events-none absolute left-1/2 top-0 size-px"
          />
          {hasBridge(address.value, layout) && colors && (
            // Une la celda con la siguiente
            <span
              aria-hidden="true"
              className={clsx(
                "pointer-events-none absolute -inset-y-px left-full border-y",
                hasGap((address.value % COLUMNS) + 1) ? "w-[9px]" : "w-[3px]",
                colors.cell,
              )}
            />
          )}
          {accessed && <MemoryAccessHighlight kind={accessed.kind} phase={accessed.phase} />}

          {/* Rótulo: qué hay en la celda */}
          {kind === "io" && vector && vectorStyle && (
            // Ícono de la rutina a la que apunta la entrada y número de interrupción
            <CellLabel className={vectorStyle.label} title={vectorText ?? undefined}>
              <span aria-hidden="true" className={clsx(vectorStyle.icon, "mr-0.5 size-3")} />
              {vector.int}
            </CellLabel>
          )}
          {program && kind !== "stack" && (
            <InstructionBadges
              mnemonic={program.mnemonic ?? null}
              codeLabel={codeLabel}
              operand={program.name}
              className={kindColors[kind === "io" ? "io" : "code"].label}
            />
          )}
          {kind === "data" && (
            <CellLabel
              className={kindColors.data.label}
              title={dataLabel ? `Variable ${dataLabel}` : "Dato"}
            >
              {dataLabel ?? (dataOffset > 0 ? `+${dataOffset}` : "dato")}
            </CellLabel>
          )}
          {/* Datos de la pila: qué registro se guardó (AL, IP, FLAGS...) o, si no se
              sabe, capas apiladas */}
          {(isStackData || source) && (
            <CellLabel className={kindColors.stack.label} title={sourceText ?? "Dato de la pila"}>
              {source ? (
                stackSourceShort(source)
              ) : (
                <span aria-hidden="true" className="icon-[lucide--layers] size-3" />
              )}
            </CellLabel>
          )}

          {/* Valor de la celda */}
          <span
            data-value-anchor={`memory.${address.value}`}
            className={clsx(
              "z-10 block text-lg leading-none",
              isUnused || isFreeEntry ? "font-normal" : "font-bold",
              // Lugar para el rótulo de arriba
              (kind || isSP) && stackRole !== "empty" && "mt-3",
              changed && "text-sky-200",
            )}
          >
            {value.toString("hex")}
          </span>
          {changed && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-1 top-1 size-2 rounded-full bg-sky-300"
            />
          )}

          {/* Marco de la celda a la que apunta un registro: IP (rojo), SP (amarillo) */}
          {isPointed && (
            <span
              aria-hidden="true"
              className={clsx(
                "pointer-events-none absolute inset-[-3px] rounded-[10px] border-[3px] shadow-lg",
                isIP
                  ? "border-red-500 shadow-red-500/40"
                  : isVectorLookup
                    ? "border-violet-400 shadow-violet-400/60"
                    : "border-yellow-400 shadow-yellow-400/40",
              )}
            />
          )}
          {/* Registro que apunta a la celda, colgado del borde de abajo */}
          {isIP && accessed?.phase !== "active" && (
            <PointerTag className="bg-red-600 text-white" title="IP apunta a esta celda">
              IP
            </PointerTag>
          )}
          {isSP && !isIP && accessed?.phase !== "active" && (
            <PointerTag
              className="bg-yellow-400 text-stone-950"
              title={stackRole === "empty" ? "SP (pila vacía)" : "SP (tope de la pila)"}
            >
              SP
            </PointerTag>
          )}
          {isVectorLookup && !isIP && accessed?.phase !== "active" && (
            <PointerTag
              className="bg-violet-300 text-stone-900"
              title="La CPU leyó esta entrada del vector: su valor pasa a IP"
            >
              →IP
            </PointerTag>
          )}
        </animated.div>
      </PopoverTrigger>

      <PopoverContent className="w-60">
        <p className="px-4 py-2 font-medium text-white">
          {title} {codeLabel && <span className="font-bold text-violet-300">{codeLabel}: </span>}
          {label ? (
            <span className="font-bold text-mantis-400">
              ({label})
              {length !== null && length !== "" && (
                <span className="text-xs font-normal text-white"> Bytes: {length}</span>
              )}
            </span>
          ) : (
            ""
          )}
        </p>
        {vector && vectorStyle && (
          <>
            <hr className="border-stone-600" />
            <div className="flex items-start gap-2 px-4 py-2 text-sm text-stone-200">
              <span
                className={clsx(
                  "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded",
                  vectorStyle.badge,
                )}
              >
                <span aria-hidden="true" className={clsx(vectorStyle.icon, "size-4")} />
              </span>
              <span>
                <b className="font-medium text-white">Vector de interrupciones</b>
                <br />
                {vectorText}
              </span>
            </div>
          </>
        )}
        {stackRole && (
          <>
            <hr className="border-stone-600" />
            <div className="flex items-start gap-2 px-4 py-2 text-sm text-stone-200">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded bg-yellow-400 text-stone-900">
                <span
                  aria-hidden="true"
                  className={clsx(
                    stackRole === "data" ? "icon-[lucide--layers]" : "icon-[lucide--arrow-right]",
                    "size-4",
                  )}
                />
              </span>
              <span>
                <b className="font-medium text-white">Pila</b>
                <br />
                {stackText}
              </span>
            </div>
          </>
        )}
        <hr className="border-stone-600" />
        <ul className="px-4 py-2 text-sm">
          {(["hex", "bin", "uint", "int", "safe-ascii"] as const).map(rep => (
            <li key={rep}>
              <b className="font-medium">{translate(`generics.byte-representation.${rep}`)}</b>:{" "}
              <span className="font-mono text-mantis-400">{value.toString(rep)}</span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/** Nombre del registro que apunta a una celda (IP, SP). */
function PointerTag({
  className,
  title,
  children,
}: {
  className: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={clsx(
        "pointer-events-none absolute left-1/2 top-full -translate-x-1/2 translate-y-[-5px] whitespace-nowrap rounded-full px-1.5 py-px font-sans text-[10px] font-bold leading-none no-underline shadow",
        className,
      )}
      title={title}
    >
      {children}
    </span>
  );
}

/**
 * Resaltado de la celda que seleccionó la dirección del MAR. Mientras la
 * dirección viaja, un marco azul punteado marca el destino; al llegar, el
 * marco se vuelve sólido, late y aparece una etiqueta que dice si la memoria
 * lee o escribe esa celda.
 */
function MemoryAccessHighlight({
  kind,
  phase,
}: {
  kind: "read" | "write";
  phase: "selecting" | "active";
}) {
  const read = kind === "read";
  if (phase === "selecting") {
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1 animate-pulse rounded-lg border-2 border-dashed border-blue-400"
      />
    );
  }
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1 rounded-lg border-[3px] border-blue-400 bg-blue-500/25 shadow-[0_0_18px_4px] shadow-blue-400/80"
      />
      <span
        aria-hidden="true"
        className="memory-access-ripple pointer-events-none absolute -inset-1 rounded-lg border-2 border-blue-400"
      />
      <span
        role="status"
        title={
          read
            ? "La memoria lee esta celda: su valor sale hacia el MBR"
            : "La memoria escribe en esta celda el valor que llega del MBR"
        }
        className={clsx(
          "memory-access-badge pointer-events-none absolute left-1/2 top-full flex items-center gap-0.5 whitespace-nowrap rounded-full px-1.5 py-0.5 font-sans text-[11px] font-bold shadow-md ring-1 ring-stone-900",
          read ? "bg-emerald-400 text-stone-950" : "bg-orange-400 text-stone-950",
        )}
        style={{ lineHeight: 1.2 }}
      >
        <span
          aria-hidden="true"
          className={clsx(read ? "icon-[lucide--eye]" : "icon-[lucide--pencil]", "size-3")}
        />
        {read ? "lectura" : "escritura"}
      </span>
    </>
  );
}
