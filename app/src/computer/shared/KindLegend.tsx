import { type ContentKind, kindColors } from "./kind-colors";

const KINDS: ContentKind[] = ["code", "data", "stack", "io"];

/** Leyenda corta con el color de cada tipo de contenido de la memoria. */
export function KindLegend() {
  return (
    <ul className="flex items-center gap-3 font-sans text-sm text-stone-300" aria-label="Colores">
      {KINDS.map(kind => (
        <li key={kind} className="flex items-center gap-1.5" title={kindColors[kind].description}>
          <span aria-hidden="true" className={`size-3 rounded-full ${kindColors[kind].dot}`} />
          {kindColors[kind].name}
        </li>
      ))}
    </ul>
  );
}
