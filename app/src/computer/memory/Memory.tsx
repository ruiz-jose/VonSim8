import { MemoryAddress } from "@vonsim/common/address";
import type { Byte } from "@vonsim/common/byte";
import clsx from "clsx";
import { useAtomValue } from "jotai";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import {
  hasINT6InstructionAtom,
  hasINT7InstructionAtom,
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

import { InstructionBadges } from "./InstructionBadges";
import {
  describeVectorEntry,
  isVectorAddress,
  systemRoutineKindAt,
  type VectorEntry,
  vectorEntry,
  type VectorRoutineKind,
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
  const hasINT6 = useAtomValue(hasINT6InstructionAtom);
  const hasINT7 = useAtomValue(hasINT7InstructionAtom);
  const mayUsePIC = useAtomValue(mayUsePICAtom);
  const writtenAddresses = useAtomValue(writtenAddressesAtom);
  const stackOrigins = useAtomValue(stackOriginsAtom);
  const vectorLookup = useAtomValue(vectorLookupAtom);

  // Determinar si se debe mostrar el vector de interrupciones
  // Solo mostrar si hay instrucciones INT o si el programa usa PIC
  const showInterruptVector = hasINT || mayUsePIC;

  // Nueva condición: no renderizar celdas si la memoria está vacía
  const isMemoryEmpty = memory.length === 0;

  if (isMemoryEmpty) {
    return null; // No renderizar nada si la memoria está vacía
  }

  const renderMemoryRows = () => {
    const rows = [];
    for (let i = 0; i < 256; i += 16) {
      const row = memory.slice(i, i + 16);
      rows.push(row);
    }
    return rows;
  };

  // Etiqueta del código en una dirección (para saber a qué rutina apunta el vector)
  const codeLabelAt = (address: number) =>
    programAddresses.find(entry => entry.address === address)?.codeLabel ?? null;

  const COLUMNS = 16;
  const ipRow = Math.floor(Number(ip.valueOf()) / COLUMNS);
  const ipCol = Number(ip.valueOf()) % COLUMNS;

  return (
    <div
      className="absolute left-[800px] top-[-160px] z-10 size-auto rounded-2xl border border-stone-700 bg-stone-900 shadow-2xl [&_*]:z-20"
      data-testid="memory-component"
    >
      <div className="flex items-center justify-between gap-4 pr-4">
        <span className="block w-min rounded-br-xl rounded-tl-2xl bg-mantis-700 px-3 py-1 text-3xl text-white shadow">
          {translate("computer.memory.name")}
        </span>
        <KindLegend />
      </div>

      {/* pb-2: lugar para la etiqueta «lectura/escritura» de la última fila */}
      <div className="m-4 overflow-x-auto pb-2">
        <table className="mx-auto w-auto min-w-[600px] border-separate border-spacing-[3px] text-center font-mono text-base">
          <thead>
            <tr>
              <th></th>
              {Array.from({ length: 16 }).map((_, index) => (
                <th
                  key={index}
                  className={clsx(
                    "relative h-7 w-10 p-0 text-sm font-semibold text-stone-400",
                    index % 4 === 0 && index !== 0 && "pl-1.5",
                  )}
                >
                  <span className="inline-flex items-center">
                    {index.toString(16).toUpperCase()}
                    {/* Flecha en columna donde apunta IP */}
                    {index === ipCol && (
                      <span className="ml-0.5 align-middle text-xs text-red-500">↓</span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {renderMemoryRows().map((row, rowIndex) => (
              <tr key={rowIndex}>
                <th
                  className={clsx(
                    "relative size-10 p-0 pr-1 text-sm font-semibold text-stone-400",
                    rowIndex % 4 === 0 && rowIndex !== 0 && "pt-1.5",
                  )}
                >
                  <span className="inline-flex items-center">
                    {rowIndex.toString(16).toUpperCase()}
                    {/* Flecha en fila donde apunta IP */}
                    {rowIndex === ipRow && (
                      <span className="ml-0.5 align-middle text-xs text-red-500">→</span>
                    )}
                  </span>
                </th>
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={clsx(
                      "size-10 p-0 transition-shadow duration-200",
                      // Un pequeño espacio cada 4 columnas y filas para ubicarse más rápido
                      cellIndex % 4 === 0 && cellIndex !== 0 && "pl-1.5",
                      rowIndex % 4 === 0 && rowIndex !== 0 && "pt-1.5",
                    )}
                  >
                    <MemoryCell
                      address={cell.address}
                      value={cell.value}
                      isIP={cell.address.valueOf() === ip.valueOf()}
                      isVectorLookup={vectorLookup?.entry === cell.address.valueOf()}
                      stackSource={stackOrigins[cell.address.valueOf()] ?? null}
                      stackRole={
                        showSP ? stackRoleAt(cell.address.valueOf(), Number(sp.valueOf())) : null
                      }
                      isProgramAddress={
                        !!programAddresses.find(entry => entry.address === cell.address.value)
                      }
                      isDataAddress={
                        !!dataAddresses.find(entry => entry.address === cell.address.value)
                      }
                      isInterruptVector={
                        (showInterruptVector &&
                          cell.address.valueOf() >= 0 &&
                          cell.address.valueOf() <= 7) ||
                        (hasINT6 &&
                          cell.address.valueOf() >= 0xc0 &&
                          cell.address.valueOf() <= 0xcb) ||
                        (hasINT7 &&
                          cell.address.valueOf() >= 0xd0 &&
                          cell.address.valueOf() <= 0xe4)
                      }
                      vector={
                        showInterruptVector && isVectorAddress(cell.address.valueOf())
                          ? vectorEntry(
                              cell.address.valueOf(),
                              Number(cell.value.unsigned),
                              codeLabelAt,
                            )
                          : null
                      }
                      routineKind={systemRoutineKindAt(cell.address.valueOf())}
                      isWritten={writtenAddresses.has(cell.address.valueOf())}
                      label={
                        programAddresses.find(entry => entry.address === cell.address.value)
                          ?.name ||
                        dataAddresses.find(entry => entry.address === cell.address.value)?.label ||
                        null
                      }
                      length={
                        programAddresses.find(entry => entry.address === cell.address.value)
                          ?.length ?? null
                      }
                      mnemonic={
                        programAddresses.find(entry => entry.address === cell.address.value)
                          ?.mnemonic ?? null
                      }
                      codeLabel={
                        programAddresses.find(entry => entry.address === cell.address.value)
                          ?.codeLabel ?? null
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MemoryCell({
  address,
  value,
  isIP,
  stackRole,
  stackSource,
  isVectorLookup,
  isProgramAddress,
  isDataAddress,
  isInterruptVector,
  vector,
  routineKind,
  isWritten,
  label,
  length,
  mnemonic,
  codeLabel,
}: {
  address: MemoryAddress;
  value: Byte<8>;
  isIP: boolean;
  stackRole?: StackRole | null;
  stackSource?: StackSource | null;
  isVectorLookup?: boolean;
  isProgramAddress: boolean;
  isDataAddress: boolean;
  isInterruptVector?: boolean;
  vector?: VectorEntry | null;
  routineKind?: VectorRoutineKind | null;
  isWritten?: boolean;
  label: string | null;
  length: string | null;
  mnemonic: string | null;
  codeLabel: string | null;
}) {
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
  // Las entradas del vector y las rutinas del sistema comparten color: así se ve
  // a qué rutina apunta cada entrada
  const interruptBorder =
    vectorStyle?.border ??
    (routineKind ? vectorRoutineStyles[routineKind].border : kindColors.io.border);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <animated.div
          role="button"
          title={`${title}${vectorText ? ` · ${vectorText}` : ""}${stackText ? ` · ${stackText}` : ""}${changed ? " (cambió en el último paso)" : ""}`}
          aria-label={`${title}: ${value.toString("hex")}${label ? ` (${label})` : ""}${vectorText ? `, vector de interrupciones, ${vectorText}` : ""}${stackText ? `, ${stackText}` : ""}${changed ? ", cambió en el último paso" : ""}`}
          data-changed={changed ? "true" : undefined}
          className={clsx(
            "relative flex size-10 cursor-pointer select-none items-center justify-center rounded-md border border-stone-700 font-mono text-base transition-all duration-200",
            // Colores de fondo y borde según tipo
            isIP
              ? "z-10 shadow-lg shadow-red-500/50 outline outline-2 outline-red-500 ring-2 ring-red-500 ring-offset-2"
              : isSP
                ? "z-10 shadow-lg shadow-yellow-400/50 outline outline-2 outline-yellow-400 ring-2 ring-yellow-400 ring-offset-2"
                : "",
            // Cambiar fondos de colores sólidos por fondo oscuro consistente
            // Celeste (no ámbar) para que no se confunda con el amarillo de la pila
            changed && !isIP && !isSP
              ? "bg-sky-950"
              : vectorStyle && !isSP && !isStackData
                ? vectorStyle.cell
                : "bg-stone-800",
            // Subrayado para celdas escritas recientemente
            isWritten ? "underline decoration-red-400 decoration-2 underline-offset-1" : "",
            isInterruptVector && !isSP && !isStackData ? interruptBorder : "",
            isProgramAddress && !isSP && !isStackData && !isInterruptVector
              ? kindColors.code.border
              : "",
            isDataAddress && !isSP && !isStackData && !isProgramAddress && !isInterruptVector
              ? kindColors.data.border
              : "",
            // Agregar bordes laterales para stack data y SP
            isStackData && !isSP ? kindColors.stack.border : "",
            isSP ? "border-l-4 border-l-yellow-400" : "",
            // Color de texto consistente
            "text-stone-100",
            // Hover y animación de destello
            "hover:z-20 hover:scale-110 hover:shadow-xl",
            // Resaltado persistente de lo que cambió en el último paso
            changed && !isIP && !isSP && "z-10 ring-2 ring-inset ring-sky-300",
            // Entrada del vector que la CPU acaba de leer para atender una interrupción
            isVectorLookup &&
              "z-10 shadow-lg shadow-violet-400/60 outline outline-2 outline-violet-300 ring-2 ring-violet-400 ring-offset-2",
            // Celda seleccionada por la dirección del MAR: queda arriba de las vecinas
            accessed && "!z-30",
          )}
          style={
            address.value === operatingAddress.value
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
          {accessed && <MemoryAccessHighlight kind={accessed.kind} phase={accessed.phase} />}
          {/* Iconos para instrucciones, datos y vector de interrupciones */}
          {vector && vectorStyle && !isProgramAddress && !isSP && !isStackData && (
            // Ícono de la rutina a la que apunta la entrada y número de interrupción
            <span
              className={clsx(
                "pointer-events-none absolute left-0.5 top-0.5 flex items-center gap-px rounded px-0.5 font-sans text-[10px] font-bold shadow",
                vectorStyle.badge,
              )}
              title={vectorText ?? undefined}
              style={{ lineHeight: 1 }}
            >
              <span aria-hidden="true" className={clsx(vectorStyle.icon, "size-2.5")} />
              {vector.int}
            </span>
          )}
          {isProgramAddress && !isSP && !isStackData && (
            // Igual que con las variables: el mnemónico en el primer byte de la
            // instrucción y el operando (ej. "x", "5") en los bytes siguientes
            <InstructionBadges mnemonic={mnemonic} codeLabel={codeLabel} operand={label} />
          )}
          {isDataAddress && !isSP && !isStackData && !isProgramAddress && !isInterruptVector && (
            // Si el dato tiene nombre de variable, mostrarlo para conectar el código con la memoria
            <span
              className={clsx(
                "pointer-events-none absolute left-0.5 top-0.5 max-w-[34px] truncate rounded px-0.5 font-sans text-[10px] font-semibold",
                kindColors.data.badge,
              )}
              title={label ? `Variable ${label}` : "Dato"}
              style={{ lineHeight: 1 }}
            >
              {label ?? "📦"}
            </span>
          )}
          {/* Datos de la pila: qué registro se guardó (AL, IP, FLAGS...) o, si no se
              sabe, capas apiladas */}
          {(isStackData || source) && (
            <span
              className="pointer-events-none absolute left-0.5 top-0.5 flex items-center rounded bg-yellow-500 px-0.5 font-sans text-[9px] font-bold text-stone-900 shadow"
              title={sourceText ?? "Dato de la pila"}
              style={{ lineHeight: 1 }}
            >
              {source ? (
                stackSourceShort(source)
              ) : (
                <span aria-hidden="true" className="icon-[lucide--layers] size-2.5" />
              )}
            </span>
          )}
          {/* SP: el registro que apunta a esta celda */}
          {isSP && (
            <span
              className={clsx(
                "pointer-events-none absolute right-0.5 top-0.5 flex items-center gap-px rounded px-0.5 font-sans text-[9px] font-bold shadow",
                stackRole === "empty"
                  ? "border border-dashed border-yellow-400 bg-stone-900 text-yellow-300"
                  : "bg-yellow-300 text-stone-900 ring-1 ring-stone-900",
              )}
              title={stackRole === "empty" ? "SP (pila vacía)" : "SP (tope de la pila)"}
              style={{ lineHeight: 1 }}
            >
              SP
            </span>
          )}
          {isVectorLookup && (
            <span
              className="pointer-events-none absolute right-0.5 top-0.5 whitespace-nowrap rounded bg-violet-300 px-0.5 font-sans text-[9px] font-bold text-stone-900 shadow"
              title="La CPU leyó esta entrada del vector: su valor pasa a IP"
              style={{ lineHeight: 1 }}
            >
              →IP
            </span>
          )}
          {changed && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0.5 right-0.5 size-2 rounded-full bg-sky-300"
            />
          )}
          {/* Valor de la celda */}
          <span
            data-value-anchor={`memory.${address.value}`}
            className={clsx(
              "z-10 mt-3 block font-mono text-lg font-bold",
              changed && "text-sky-200",
            )}
          >
            {value.toString("hex")}
          </span>
          {isIP && (
            <span
              className="absolute right-0 top-0 text-xs text-red-500"
              title="IP"
              style={{ lineHeight: 1 }}
            >
              ▲
            </span>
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
