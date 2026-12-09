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

/** Contorno de la ALU: el mismo path que dibuja ALU.tsx. */
export const ALU_SHAPE = "M 220 60 v 50 l 20 12 l -20 12 v 50 l 60 -36 v -52 Z";

const REGISTER_SIZE = 40;

type Box = { x: number; y: number };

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
    { x: 450, y: 30 }, // AL
    { x: 450, y: 70 }, // BL
    { x: 450, y: 110 }, // CL
    { x: 450, y: 150 }, // DL
    ...(showid ? [{ x: 450, y: 190 }] : []), // id
    ...(showSP ? [{ x: 450, y: 292 }] : []), // SP
    { x: 450, y: 332 }, // IP
    ...(showri ? [{ x: 450, y: 372 }] : []), // ri
    { x: 594, y: 332 }, // MAR
    { x: 594, y: 233 }, // MBR
    { x: 230, y: 270 }, // IR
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
        <rect x={236} y={190} width={28} height={40} rx={8} fill="black" />
        {/* Registros */}
        {registerBoxes({ showid, showSP, showri }).map(({ x, y }) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={REGISTER_SIZE}
            height={REGISTER_SIZE}
            rx={12}
            fill="black"
          />
        ))}
      </mask>
    </defs>
  );
}
