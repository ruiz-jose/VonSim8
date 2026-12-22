import clsx from "clsx";

/** Atajos de la simulación (los que realmente atiende Controls.tsx). */
export const SIM_SHORTCUTS: { key: string; action: string }[] = [
  { key: "F7", action: "Avanzar un paso" },
  { key: "Shift+F7", action: "Retroceder un paso" },
  { key: "F6", action: "Terminar la fase (búsqueda o ejecución)" },
  { key: "F8", action: "Ejecutar una instrucción completa" },
  { key: "F4", action: "Ejecutar sin parar" },
  { key: "F9", action: "Reiniciar" },
];

const GUIDES = [
  {
    id: "first-steps",
    icon: "icon-[lucide--rocket]",
    title: "Primeros pasos",
    description: "Tu primer programa, paso a paso",
  },
  {
    id: "interface-tour",
    icon: "icon-[lucide--compass]",
    title: "Recorrido por la interfaz",
    description: "Para qué sirve cada parte",
  },
] as const;

/** Pestaña "Ayuda" del Centro de aprendizaje: guías de uso y atajos de teclado. */
export function HelpPanel({
  onShowFirstSteps,
  onShowTour,
}: {
  onShowFirstSteps: () => void;
  onShowTour: () => void;
}) {
  const actions = { "first-steps": onShowFirstSteps, "interface-tour": onShowTour };

  return (
    <div className="p-3">
      <p className="px-1 text-xs text-stone-400">¿Recién empezás? Mirá cómo se usa el simulador.</p>

      <div className="mt-2">
        {GUIDES.map(guide => (
          <button
            key={guide.id}
            type="button"
            data-testid={`help-${guide.id}`}
            onClick={actions[guide.id]}
            className={clsx(
              "flex w-full items-start gap-2 rounded-lg p-2 text-left transition-colors hover:bg-stone-800/70",
              // El recorrido señala partes que en el celular están en pestañas distintas
              guide.id === "interface-tour" && "max-sm:hidden",
            )}
          >
            <span className={`${guide.icon} mt-0.5 size-5 shrink-0 text-mantis-400`} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-stone-100">{guide.title}</span>
              <span className="block text-xs text-stone-400">{guide.description}</span>
            </span>
          </button>
        ))}
      </div>

      {/* Los atajos solo sirven con teclado: en celular no se muestran */}
      <div className="mt-3 border-t border-stone-700/50 px-1 pt-3 max-sm:hidden">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-400">
          Atajos de teclado
        </h3>
        <dl className="mt-2 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 text-sm">
          {SIM_SHORTCUTS.map(s => (
            <div key={s.key} className="contents">
              <dt>
                <kbd className="rounded border border-stone-600 bg-stone-800 px-1.5 py-0.5 font-mono text-xs text-stone-200">
                  {s.key}
                </kbd>
              </dt>
              <dd className="text-stone-300">{s.action}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
