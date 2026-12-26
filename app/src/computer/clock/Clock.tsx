import { animated, getSpring } from "@/computer/shared/springs";
import { useSimulation } from "@/computer/simulation";

const HOURS = Array.from({ length: 12 }, (_, i) => i * 30);

/** Reloj del Timer: la aguja da una vuelta completa por cada tic. */
export function Clock() {
  const { devices } = useSimulation();

  if (!devices.clock) return null;

  return (
    <svg
      viewBox="0 0 40 40"
      strokeLinecap="round"
      aria-hidden="true"
      className="size-9 shrink-0 fill-none"
    >
      <circle cx="20" cy="20" r="18" className="fill-stone-800 stroke-stone-400 stroke-2" />
      {HOURS.map(hour => (
        <line
          key={hour}
          x1="20"
          y1="5"
          x2="20"
          y2={hour % 90 === 0 ? "8.5" : "6.5"}
          transform={`rotate(${hour} 20 20)`}
          className="stroke-stone-500 stroke-[1.5]"
        />
      ))}
      <animated.line
        x1="20"
        y1="20"
        x2="20"
        y2="9"
        transform={getSpring("clock.angle").to(angle => `rotate(${angle} 20 20)`)}
        className="stroke-mantis-400 stroke-[2.5]"
      />
      <circle cx="20" cy="20" r="2.5" className="fill-mantis-400" />
    </svg>
  );
}
