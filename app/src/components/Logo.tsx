import clsx from "clsx";

const PINS = [17, 27, 37, 47];

/**
 * Logo de VonSim8: un chip con 8 patas, una por cada bit. Mientras corre un
 * programa las patas laten. El mismo dibujo está en public/favicon.svg y en
 * docs/public/logo.svg.
 */
export function Logo({ running = false, className }: { running?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g className={clsx("fill-mantis-400", running && "animate-pulse")} data-running={running}>
        {PINS.map(center => (
          <g key={center}>
            <rect x="0" y={center - 2.5} width="14" height="5" rx="2.5" />
            <rect x="50" y={center - 2.5} width="14" height="5" rx="2.5" />
          </g>
        ))}
      </g>
      {/* Colores fijos en los dos temas, con contraste AA */}
      <rect x="7" y="5" width="50" height="54" rx="12" fill="#3b7a2a" />
      <g fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 22 22.5 42 30 22" />
        <circle cx="42" cy="26.5" r="5" />
        <circle cx="42" cy="37" r="5.6" />
      </g>
    </svg>
  );
}
