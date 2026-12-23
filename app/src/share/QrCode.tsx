import { encode } from "uqr";

/** Margen blanco alrededor del código, en módulos: la norma pide 4. */
const BORDER = 4;

export type Qr = { version: number; size: number; path: string };

/** Arma el QR de un enlace, o null si el enlace es demasiado largo para uno. */
export function makeQr(url: string): Qr | null {
  try {
    const { version, size, data } = encode(url, { ecc: "L", boostEcc: true, border: BORDER });
    let path = "";
    data.forEach((row, y) =>
      row.forEach((dark, x) => {
        if (dark) path += `M${x} ${y}h1v1h-1z`;
      }),
    );
    return { version, size, path };
  } catch {
    return null;
  }
}

/** Siempre negro sobre blanco, también en modo oscuro: invertido, muchos celulares no lo leen. */
export function QrCode({ qr, className }: { qr: Qr; className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${qr.size} ${qr.size}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Código QR del enlace"
      data-testid="share-qr"
      className={className}
    >
      <rect width={qr.size} height={qr.size} fill="#ffffff" />
      <path d={qr.path} fill="#000000" />
    </svg>
  );
}
