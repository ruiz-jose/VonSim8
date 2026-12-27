import { useEffect, useRef } from "react";

import { Logo } from "@/components/Logo";

/** Lo primero que ve un alumno nuevo: un solo botón y un enlace para saltearlo. */
export function Welcome({
  resuming,
  onStart,
  onSkip,
}: {
  /** Ya lo había empezado: sigue donde quedó. */
  resuming: boolean;
  onStart: () => void;
  onSkip: () => void;
}) {
  const startRef = useRef<HTMLButtonElement>(null);
  useEffect(() => startRef.current?.focus({ preventScroll: true }), []);

  return (
    <div
      data-testid="first-cycle-welcome"
      className="m-auto flex w-full max-w-sm flex-col items-center px-6 py-8 text-center [@media(max-height:500px)]:py-3"
    >
      <Logo className="size-24 [@media(max-height:500px)]:size-14" />
      <h1 className="mt-4 text-3xl font-bold tracking-tight">
        Von<span className="text-mantis-400">Sim</span>8
      </h1>
      <p className="mt-3 text-lg leading-snug text-stone-200">
        Mirá por dentro cómo una computadora ejecuta un programa.
      </p>
      <button
        ref={startRef}
        type="button"
        onClick={onStart}
        data-testid="first-cycle-start"
        // Colores fijos en los dos temas, como el botón principal de la barra de ejecución
        className="mt-8 h-16 w-full rounded-2xl text-xl font-bold text-[#ffffff] shadow-lg [@media(max-height:500px)]:mt-4 [@media(max-height:500px)]:h-14"
        style={{ background: "#3b7a2a" }}
      >
        {resuming ? "Seguir donde quedé" : "Empezar"}
      </button>
      <p className="mt-3 text-sm text-stone-300">Tu primer ciclo · unos 10 minutos</p>
      <button
        type="button"
        onClick={onSkip}
        data-testid="first-cycle-skip"
        className="mt-6 min-h-11 px-3 text-stone-300 underline underline-offset-4 hover:text-white [@media(max-height:500px)]:mt-1"
      >
        Ir directo al simulador
      </button>
    </div>
  );
}
