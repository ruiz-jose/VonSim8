/**
 * Máscara que recorta las líneas de los buses donde hay un componente de la
 * CPU (ALU, FLAGS y registros).
 *
 * Los componentes se dibujan encima de los buses, pero cuando no participan
 * del paso se atenúan (quedan semitransparentes) y las líneas de abajo se
 * veían a través de ellos. Con esta máscara los buses terminan en el borde de
 * cada componente, esté atenuado o no.
 *
 * Coordenadas en el mismo sistema que los paths (viewBox 650x500 = píxeles
 * del contenedor de la CPU).
 */

/** Contorno de la ALU: el mismo path que dibuja ALU.tsx. Las entradas están en y 85 y 145. */
export const ALU_SHAPE = "M 180 48 V 98 L 204 115 L 180 132 V 182 L 280 142 V 88 Z";

/** Casilleros de los operandos y del resultado de la ALU (ver ALU.tsx). */
const ALU_CHIPS = [
  { x: 98, y: 70, width: 72 },
  { x: 98, y: 130, width: 72 },
  { x: 288, y: 100, width: 84 },
];

/** Tamaño de los registros (ver CpuRegister.tsx). */
const REGISTER_WIDTH = 64;
const REGISTER_HEIGHT = 32;

type Box = { x: number; y: number };

/** Posición de cada registro en el diagrama. */
function registerBoxes({
  showid,
  showSP,
  showri,
}: {
  showid?: boolean;
  showSP?: boolean;
  showri?: boolean;
}): Box[] {
  return [
    { x: 438, y: 29 }, // AL
    { x: 438, y: 69 }, // BL
    { x: 438, y: 109 }, // CL
    { x: 438, y: 149 }, // DL
    ...(showid ? [{ x: 438, y: 189 }] : []), // id
    ...(showSP ? [{ x: 438, y: 293 }] : []), // SP
    { x: 438, y: 333 }, // IP
    ...(showri ? [{ x: 438, y: 372 }] : []), // ri
    { x: 582, y: 333 }, // MAR
    { x: 582, y: 233 }, // MBR
    { x: 218, y: 270 }, // IR
  ];
}

export function CpuComponentsMask({
  id,
  showid = false,
  showSP = false,
  showri = false,
}: {
  id: string;
  showid?: boolean;
  showSP?: boolean;
  showri?: boolean;
}) {
  return (
    <defs>
      <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={650} height={500}>
        <rect x={0} y={0} width={650} height={500} fill="white" />
        {/* ALU */}
        <path d={ALU_SHAPE} fill="black" stroke="black" strokeWidth={2} strokeLinejoin="round" />
        {/* FLAGS: franja por donde pasa la línea que baja de la ALU al IR */}
        <rect x={236} y={193} width={28} height={36} rx={8} fill="black" />
        {/* Operandos y resultado de la ALU */}
        {ALU_CHIPS.map(({ x, y, width }) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={width} height={30} rx={10} fill="black" />
        ))}
        {/* Registros */}
        {registerBoxes({ showid, showSP, showri }).map(({ x, y }) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={REGISTER_WIDTH}
            height={REGISTER_HEIGHT}
            rx={10}
            fill="black"
          />
        ))}
      </mask>
    </defs>
  );
}
