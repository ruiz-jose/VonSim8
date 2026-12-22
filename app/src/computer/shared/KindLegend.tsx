import { type ContentKind, kindColors } from "./kind-colors";

const KINDS: ContentKind[] = ["code", "data", "stack", "io"];

/** Leyenda corta con el color de cada tipo de contenido de la memoria. */
export function KindLegend() {
  return (
    <ul className="flex items-center gap-1.5 font-sans text-sm" aria-label="Colores">
      {KINDS.map(kind => (
        <li
          key={kind}
          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium ${kindColors[kind].cell} ${kindColors[kind].label}`}
          title={kindColors[kind].description}
        >
          <span aria-hidden="true" className={`size-2.5 rounded-full ${kindColors[kind].dot}`} />
          {kindColors[kind].name}
        </li>
      ))}
    </ul>
  );
}
