import { useState } from "react";

import { searchPath } from "./search";
import { openExample, openMission } from "./state";

/** Buscador, para quien ya sabe qué quiere abrir. */
export function SearchPanel() {
  const [query, setQuery] = useState("");
  const found = searchPath(query);

  return (
    <div className="p-4">
      <label className="flex items-center gap-2 rounded-lg border border-stone-600 bg-stone-800 px-3 focus-within:border-mantis-500 focus-within:ring-1 focus-within:ring-mantis-500">
        <span className="icon-[lucide--search] size-5 shrink-0 text-stone-300" aria-hidden />
        <input
          type="text"
          // Se llega acá tocando la lupa: lo que sigue es escribir
          autoFocus
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Buscar: semáforo, CALL, tabla…"
          aria-label="Buscar un programa o una misión"
          autoComplete="off"
          spellCheck={false}
          // 16px: con menos, iOS agranda la página al enfocar
          className="h-11 min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-stone-400"
        />
      </label>
      {query.trim() === "" ? (
        <p className="mt-3 text-sm text-stone-300">
          Buscá un programa o una misión por su nombre, su tema o una instrucción.
        </p>
      ) : (
        <p role="status" className="mt-3 text-sm text-stone-300">
          {found.length === 0
            ? `Nada coincide con «${query.trim()}». Probá con otra palabra.`
            : found.length === 1
              ? "1 resultado"
              : `${found.length} resultados`}
        </p>
      )}
      <ul className="mt-1">
        {found.map(item => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => (item.kind === "Misión" ? openMission(item.id) : openExample(item.id))}
              className="flex min-h-12 w-full items-center gap-3 rounded-lg px-1 py-1.5 text-left hover:bg-stone-800/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-stone-50">{item.title}</span>
                <span className="block text-sm text-stone-300">{item.topic.title}</span>
              </span>
              <span className="shrink-0 text-xs text-stone-300">{item.kind}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
