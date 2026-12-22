import type { Byte } from "@vonsim/common/byte";
import clsx from "clsx";
import { useAtomValue } from "jotai";
import { useCallback, useEffect, useState } from "react";

import { animated, getSpring } from "@/computer/shared/springs";
import { programUsesInterruptsAtom } from "@/computer/simple-view";
import { store } from "@/lib/jotai";
import { useSettings } from "@/lib/settings";

import { AluResultCard, FLAG_HINTS } from "./AluResultCard";
import { ALU_SHAPE, CpuComponentsMask } from "./component-mask";
import { type DataRegister, generateDataPath } from "./DataBus";
import { aluOperationAtom, cycleAtom, registerAtoms } from "./state";

/** Un flag: su letra y su valor. Se enciende cuando vale 1. */
function Flag({ name, on, id }: { name: keyof typeof FLAG_HINTS; on: boolean; id?: string }) {
  return (
    <span
      id={id}
      title={`${FLAG_HINTS[name]}. Ahora vale ${on ? 1 : 0}`}
      className={clsx(
        "flex h-6 w-[18px] flex-col items-center justify-center gap-px rounded-md font-bold transition-colors duration-200",
        on ? "bg-amber-400 text-stone-950" : "bg-stone-700 text-stone-300",
      )}
    >
      <span className="text-[8px]">{name}</span>
      <span className="text-xs">{on ? 1 : 0}</span>
    </span>
  );
}

/**
 * ALU component, to be used inside <CPU />
 */
export function ALU({ active = false, dimmed = false }: { active?: boolean; dimmed?: boolean }) {
  const FLAGS = useAtomValue(registerAtoms.FLAGS);
  const result = useAtomValue(registerAtoms.result);
  const left = useAtomValue(registerAtoms.left);
  const right = useAtomValue(registerAtoms.right);
  const operation = useAtomValue(aluOperationAtom);
  const cycle = useAtomValue(cycleAtom);
  const [showOperation, setShowOperation] = useState(false);
  const [leftPath, setLeftPath] = useState("");
  const [rightPath, setRightPath] = useState("");
  const [resultPath, setResultPath] = useState("");
  const [leftSource, setLeftSource] = useState("");
  const [rightSource, setRightSource] = useState("");
  const [resultDestination, setResultDestination] = useState("");

  const [settings] = useSettings();
  // El flag I se muestra si el programa usa interrupciones
  const showInterruptFlag = useAtomValue(programUsesInterruptsAtom);

  // Obtener la instrucción completa desde el ciclo actual. Se lee del store al
  // recibir el evento: el valor del último render puede estar atrasado (por
  // ejemplo, al retroceder un paso no se redibujan los pasos intermedios).
  const getCurrentInstruction = useCallback(() => {
    const current = store.get(cycleAtom);
    if (current && "metadata" in current && current.metadata) {
      const instruction = `${current.metadata.name}${current.metadata.operands.length ? " " + current.metadata.operands.join(", ") : ""}`;
      return instruction;
    }
    return "";
  }, []);

  // Función para determinar si una instrucción involucra la ALU
  const involvesALU = (instruction: string): boolean => {
    const aluInstructions = ["ADD", "SUB", "CMP", "AND", "OR", "XOR"];
    return aluInstructions.some(aluInst => instruction.startsWith(aluInst));
  };

  // Función para detectar los registros origen y destino basándose en la instrucción
  const detectRegisters = (
    instruction: string,
  ): { left: string; right: string; destination: string } => {
    // Por defecto, asumimos AL y BL para la mayoría de operaciones
    let leftReg = "AL";
    let rightReg = "BL";
    let destReg = "AL"; // Por defecto, el resultado va al primer operando

    // Detectar patrones específicos en la instrucción
    // Patrón general para instrucciones de dos operandos: INSTRUCCIÓN REG1, REG2
    const patterns = [
      /ADD\s+([[\]A-Z0-9]+),\s*([[\]A-Z0-9]+)/,
      /SUB\s+([[\]A-Z0-9]+),\s*([[\]A-Z0-9]+)/,
      /CMP\s+([[\]A-Z0-9]+),\s*([[\]A-Z0-9]+)/,
      /AND\s+([[\]A-Z0-9]+),\s*([[\]A-Z0-9]+)/,
      /OR\s+([[\]A-Z0-9]+),\s*([[\]A-Z0-9]+)/,
      /XOR\s+([[\]A-Z0-9]+),\s*([[\]A-Z0-9]+)/,
    ];

    // Detectar instrucciones aritméticas con destino en memoria (directo o indirecto) y fuente inmediato (decimal o hexadecimal)
    // Ejemplo: ADD [1000], 5   | ADD [BX], 02h   | ADD 1000h, 5   | ADD [BX], 0x02
    const aluMemImmediatePattern =
      /^(ADD|SUB|CMP|AND|OR|XOR)\s+(\[[^\]]+\]|[0-9A-F]+h?)\s*,\s*([0-9A-F]+h?|0x[0-9A-F]+)$/i;
    const matchMemImmediate = instruction.match(aluMemImmediatePattern);
    if (matchMemImmediate) {
      return { left: "mbr", right: "id", destination: "mbr" };
    }
    for (const pattern of patterns) {
      const match = instruction.match(pattern);
      if (match) {
        leftReg = match[1]; // Primer operando va a left
        rightReg = match[2]; // Segundo operando va a right
        // Si el primer operando contiene corchetes, usar MBR como fuente
        if (/\[.*\]/.test(leftReg)) {
          leftReg = "MBR";
        }
        // Si el segundo operando contiene corchetes, usar MBR como fuente
        if (/\[.*\]/.test(rightReg)) {
          rightReg = "MBR";
        }
        destReg = match[1]; // El resultado va al primer operando (destino)
        break;
      }
    }

    // Validar que los registros son válidos (AL, BL, CL, DL, MBR)
    const validRegisters = ["AL", "BL", "CL", "DL", "MBR"];
    if (!validRegisters.includes(leftReg)) {
      leftReg = "AL";
    }
    if (!validRegisters.includes(rightReg)) {
      // Dato inmediato (ej. ADD AL, 5): llega desde la memoria y sale del MBR
      rightReg = "MBR";
    }
    if (!validRegisters.includes(destReg)) {
      destReg = "AL";
    }

    return { left: leftReg, right: rightReg, destination: destReg };
  };

  useEffect(() => {
    const handleInstruction = (instruction: string) => {
      console.log("🎯 handleInstruction llamado con:", instruction);
      // Usar la instrucción completa del ciclo actual para detectar registros
      const fullInstruction = getCurrentInstruction();
      const instructionToUse = fullInstruction || instruction;
      console.log("🎯 Instrucción completa a usar:", instructionToUse);
      if (instruction) {
        // Verificar si la instrucción involucra la ALU
        const isALUInstruction = involvesALU(instructionToUse);

        if (isALUInstruction) {
          setShowOperation(true);
          // Detectar dinámicamente ambos registros origen y destino usando la función parametrizada
          const {
            left: leftReg,
            right: rightReg,
            destination: destReg,
          } = detectRegisters(instructionToUse);
          console.log("🎯 Registros detectados:", {
            left: leftReg,
            right: rightReg,
            destination: destReg,
          });
          setLeftSource(leftReg);
          setRightSource(rightReg);
          setResultDestination(destReg);

          // Generar paths dinámicos para los buses de entrada
          let leftPathSVG, rightPathSVG;
          if (leftReg === "MBR" && rightReg !== "MBR") {
            leftPathSVG = generateDataPath(
              leftReg as DataRegister,
              "left",
              instruction,
              undefined,
              { separateMBRPaths: true, direction: "left" },
            );
            rightPathSVG = generateDataPath(rightReg as DataRegister, "right", instruction);
          } else if (rightReg === "MBR" && leftReg !== "MBR") {
            leftPathSVG = generateDataPath(leftReg as DataRegister, "left", instruction);
            rightPathSVG = generateDataPath(
              rightReg as DataRegister,
              "right",
              instruction,
              undefined,
              { separateMBRPaths: true, direction: "right" },
            );
          } else {
            leftPathSVG = generateDataPath(leftReg as DataRegister, "left", instruction);
            rightPathSVG = generateDataPath(rightReg as DataRegister, "right", instruction);
          }

          // Generar path de resultado desde la ALU al registro destino
          const resultPathSVG = generateDataPath(
            "result start" as DataRegister,
            destReg as DataRegister,
            instruction,
          );
          setLeftPath(leftPathSVG);
          setRightPath(rightPathSVG);
          setResultPath(resultPathSVG);
        } else {
          // Si no es una instrucción de ALU, ocultar todo
          setShowOperation(false);
          setLeftPath("");
          setRightPath("");
          setResultPath("");
          setLeftSource("");
          setRightSource("");
          setResultDestination("");
        }
      } else {
        // Si no hay instrucción, ocultar todo
        setShowOperation(false);
        setLeftPath("");
        setRightPath("");
        setResultPath("");
        setLeftSource("");
        setRightSource("");
        setResultDestination("");
      }
    };

    const eventListener = (event: Event) => {
      const customEvent = event as CustomEvent;
      // Usar la instrucción completa del ciclo actual en lugar de solo la instrucción del evento
      const fullInstruction = getCurrentInstruction();
      handleInstruction(fullInstruction || customEvent.detail.instruction);
    };

    // Listener para cuando se ejecuta la ALU (mantener por compatibilidad)
    const aluEventListener = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail && customEvent.detail.instruction) {
        // Usar la instrucción completa del ciclo actual en lugar de solo la instrucción del evento
        const fullInstruction = getCurrentInstruction();
        handleInstruction(fullInstruction || customEvent.detail.instruction);
      }
    };

    window.addEventListener("instructionChange", eventListener as EventListener);
    window.addEventListener("cpu:alu.execute", aluEventListener as EventListener);

    return () => {
      window.removeEventListener("instructionChange", eventListener);
      window.removeEventListener("cpu:alu.execute", aluEventListener);
    };
  }, [cycle, getCurrentInstruction]); // Agregar getCurrentInstruction como dependencia

  // https://vonsim.github.io/docs/cpu/#flags
  const CF = (FLAGS as Byte<16>).bit(1);
  const ZF = (FLAGS as Byte<16>).bit(0);
  const SF = (FLAGS as Byte<16>).bit(3);
  const IF = (FLAGS as Byte<16>).bit(4);
  const OF = (FLAGS as Byte<16>).bit(2);

  const showSignFlags = settings.flagsVisibility.includes("SF_OF");

  return (
    <>
      <svg viewBox="0 0 650 500" className="pointer-events-none absolute inset-0">
        <CpuComponentsMask id="cpu-alu-bus-mask" />
        <g mask="url(#cpu-alu-bus-mask)">
          {/* Buses de entrada parametrizados usando paths dinámicos */}
          {/* Bus izquierdo (AL) - Verde más brillante */}
          {leftPath && (
            <animated.path
              className="fill-none stroke-green-400 stroke-[3px] drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]"
              strokeLinejoin="round"
              d={leftPath}
              pathLength={1}
              strokeDasharray={1}
              style={getSpring("cpu.alu.operands")}
            />
          )}
          {/* Bus derecho (BL) - Verde azulado: es un dato, no una dirección */}
          {rightPath && (
            <animated.path
              className="fill-none stroke-teal-400 stroke-[3px] drop-shadow-[0_0_8px_rgba(45,212,191,0.6)]"
              strokeLinejoin="round"
              d={rightPath}
              pathLength={1}
              strokeDasharray={1}
              style={getSpring("cpu.alu.operands")}
            />
          )}

          {/* Bus de resultado - Violeta */}
          {resultPath && (
            <animated.path
              className="fill-none stroke-violet-400 stroke-[3px] drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]"
              strokeLinejoin="round"
              d={resultPath}
              pathLength={1}
              strokeDasharray={1}
              style={getSpring("cpu.alu.results")}
            />
          )}

          {/* Efectos de brillo adicionales para los buses */}
          {leftPath && (
            <animated.path
              className="fill-none stroke-green-300 stroke-1 opacity-50"
              strokeLinejoin="round"
              d={leftPath}
              pathLength={1}
              strokeDasharray={1}
              style={getSpring("cpu.alu.operands")}
            />
          )}
          {rightPath && (
            <animated.path
              className="fill-none stroke-teal-300 stroke-1 opacity-50"
              strokeLinejoin="round"
              d={rightPath}
              pathLength={1}
              strokeDasharray={1}
              style={getSpring("cpu.alu.operands")}
            />
          )}
          {resultPath && (
            <animated.path
              className="fill-none stroke-violet-300 stroke-1 opacity-50"
              strokeLinejoin="round"
              d={resultPath}
              pathLength={1}
              strokeDasharray={1}
              style={getSpring("cpu.alu.results")}
            />
          )}
        </g>

        {/* Etiquetas de los registros fuente - sincronizadas con la animación del operando */}
        {leftSource && rightSource && showOperation && leftPath && rightPath && (
          <animated.text
            x="112"
            y="74"
            className="fill-emerald-400"
            fontSize="12"
            fontWeight="bold"
            style={{
              opacity: getSpring("cpu.alu.leftText").opacity,
            }}
          >
            {leftSource} = {(left as Byte<16>).low.toString("hex")}
          </animated.text>
        )}
        {leftSource && rightSource && showOperation && leftPath && rightPath && (
          <animated.text
            x="112"
            y="166"
            className="fill-teal-400"
            fontSize="12"
            fontWeight="bold"
            style={{
              opacity: getSpring("cpu.alu.rightText").opacity,
            }}
          >
            {rightSource} = {(right as Byte<16>).low.toString("hex")}
          </animated.text>
        )}

        {/* Etiqueta del registro destino con valor - sincronizada con la animación del engranaje */}
        {resultDestination && showOperation && (
          <animated.text
            x="300"
            y="102"
            className="fill-violet-400"
            fontSize="12"
            fontWeight="bold"
            style={{
              ...getSpring("cpu.alu.cog"),
              opacity: getSpring("cpu.alu.resultText").opacity,
            }}
          >
            {resultDestination} = {(result as Byte<16>).low.toString("hex")}
          </animated.text>
        )}

        <defs>
          <filter id="aluGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="rgba(56,189,248,0.7)" />
          </filter>
        </defs>

        {/* Se ilumina cuando calcula y se atenúa si no participa */}
        <g className="transition-opacity duration-300" style={{ opacity: dimmed ? 0.3 : 1 }}>
          <path
            d={ALU_SHAPE}
            className={clsx(
              "transition-colors duration-300",
              active ? "fill-sky-800 stroke-sky-300" : "fill-sky-950 stroke-sky-600",
            )}
            strokeWidth={active ? 3 : 2}
            strokeLinejoin="round"
            filter={active ? "url(#aluGlow)" : undefined}
          />
          <text
            x={241}
            y={108}
            className="fill-sky-100"
            fontSize="18"
            fontWeight="bold"
            textAnchor="middle"
          >
            ALU
          </text>
        </g>
      </svg>

      <animated.span
        className={clsx(
          "icon-[lucide--settings] absolute left-[231px] top-[116px] block size-5 transition-opacity duration-300",
          active ? "text-sky-200" : "text-sky-400",
          dimmed && "opacity-30",
        )}
        style={{
          transform: getSpring("cpu.alu.cog").rot.to(t => `rotate(${t * 60}deg)`),
        }}
      />

      {showOperation && (
        <animated.span
          className="absolute left-[284px] top-[46px] z-30 flex w-min items-center rounded-lg border border-sky-600 px-2 py-1 font-mono text-sm font-bold leading-none text-stone-50"
          style={getSpring("cpu.alu.operation")}
        >
          {operation}
        </animated.span>
      )}

      <AluResultCard active={active} />

      {/* Flags mejoradas (el contenedor las atenúa sin pisar su animación) */}
      <div className="transition-opacity duration-300" style={{ opacity: dimmed ? 0.3 : 1 }}>
        <animated.div
          className="absolute right-[368px] top-[194px] flex h-8 items-stretch rounded-[10px] border-2 border-amber-400 bg-stone-800 font-mono leading-none shadow-md"
          style={getSpring("cpu.FLAGS")}
        >
          <span className="flex items-center rounded-l-[7px] bg-amber-900 px-1.5 text-[10px] font-bold text-amber-200">
            FLAGS
          </span>
          <span className="flex items-center gap-1 px-1">
            {showInterruptFlag && <Flag name="I" on={IF} id="flag-i-indicator" />}
            {showSignFlags && (
              <>
                <Flag name="S" on={SF} />
                <Flag name="O" on={OF} />
              </>
            )}
            <Flag name="C" on={CF} />
            <Flag name="Z" on={ZF} />
          </span>
        </animated.div>
      </div>
    </>
  );
}
