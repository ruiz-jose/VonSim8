import clsx from "clsx";
import { useAtom } from "jotai";
import { useEffect, useId, useRef, useState } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import { usePhone } from "@/hooks/usePhone";

import { barButton } from "../bar-button";
import {
  type Ejemplo,
  type GrupoEjemplos,
  gruposEjemplos,
  numeroEjemplo,
  TEMAS_INICIALES,
} from "./groups";
import { buscarEjemplos } from "./search";
import { openedExamplesAtom, showAllTopicsAtom, validOpened, withOpened } from "./state";

type Props = {
  /** Carga el ejemplo en el editor. Devuelve false si el alumno canceló. */
  onOpenExample: (ejemplo: Ejemplo) => boolean;
  onOpenFile: () => void;
};

/** Botón «Ejemplos»: abre la lista de ejemplos y permite abrir un archivo de la PC. */
export function ExamplesPopover({ onOpenExample, onOpenFile }: Props) {
  const [open, setOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-testid="examples-button"
          title="Abrir un ejemplo o un archivo"
          className={clsx(barButton, "bg-mantis-700 text-white hover:bg-mantis-600")}
        >
          <span className="icon-[lucide--folder-open] size-4 shrink-0" aria-hidden />
          Ejemplos
        </button>
      </PopoverTrigger>
      <PopoverContent
        ref={contentRef}
        align="start"
        collisionPadding={8}
        aria-label="Abrir un ejemplo o un archivo"
        data-testid="examples-panel"
        // En pantallas táctiles el foco en el buscador abriría el teclado y taparía la lista
        onOpenAutoFocus={event => {
          if (!window.matchMedia("(pointer: coarse)").matches) return;
          event.preventDefault();
          contentRef.current?.focus();
        }}
        className="flex max-h-[min(42rem,var(--radix-popover-content-available-height))] w-[25rem] max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-xl font-sans shadow-xl"
      >
        <ExamplesPanel
          onOpenExample={ejemplo => {
            const loaded = onOpenExample(ejemplo);
            if (loaded) setOpen(false);
            return loaded;
          }}
          onOpenFile={() => {
            setOpen(false);
            onOpenFile();
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

/** Contenido del panel: buscador, temas desplegables y "abrir desde mi PC". */
export function ExamplesPanel({ onOpenExample, onOpenFile }: Props) {
  const [storedOpened, setStoredOpened] = useAtom(openedExamplesAtom);
  const [query, setQuery] = useState("");
  const opened = validOpened(storedOpened);
  const phone = usePhone() !== null;
  const last = opened.at(-1);

  // Se abre en el tema del último ejemplo que usó el alumno, o en el primero
  const [expanded, setExpanded] = useState<string | null>(
    () =>
      (gruposEjemplos.find(g => g.ejemplos.some(e => e.filename === last)) ?? gruposEjemplos[0])
        .titulo,
  );

  const searching = query.trim() !== "";
  // Al principio, solo los primeros temas y los que el alumno ya usó
  const [showAll, setShowAll] = useAtom(showAllTopicsAtom);
  const inUse = Math.max(
    TEMAS_INICIALES,
    gruposEjemplos.map(g => g.ejemplos.some(e => opened.includes(e.filename))).lastIndexOf(true) +
      1,
  );
  const hiddenTopics = gruposEjemplos.length - inUse;
  const groups =
    searching || showAll === true ? buscarEjemplos(query) : gruposEjemplos.slice(0, inUse);

  const choose = (ejemplo: Ejemplo) => {
    if (onOpenExample(ejemplo)) setStoredOpened(withOpened(opened, ejemplo.filename));
  };

  return (
    <>
      <div className="shrink-0 border-b border-stone-700 px-4 pb-3 pt-4">
        <h2 className="text-base font-semibold text-white">Ejemplos de programas</h2>
        <p className="mt-0.5 text-xs text-stone-400">Elegí un tema y abrí un programa.</p>
        <label className="mt-3 flex items-center gap-2 rounded-lg border border-stone-600 bg-stone-800 px-3 focus-within:border-mantis-500 focus-within:ring-1 focus-within:ring-mantis-500">
          <span className="icon-[lucide--search] size-4 shrink-0 text-stone-400" aria-hidden />
          <input
            type="text"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Buscar: pila, teclado, MUL…"
            aria-label="Buscar un ejemplo"
            autoComplete="off"
            spellCheck={false}
            // 16px en celulares: con menos, iOS agranda la página al enfocar
            className="h-9 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-stone-400 max-sm:text-base"
          />
          {searching && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Borrar la búsqueda"
              className="-mr-1 flex size-6 shrink-0 items-center justify-center rounded text-stone-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-500"
            >
              <span className="icon-[lucide--x] size-4" />
            </button>
          )}
        </label>
      </div>

      <div className="custom-scrollbar min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
        {groups.map(grupo => (
          <ExampleGroup
            key={grupo.titulo}
            grupo={grupo}
            expanded={searching || expanded === grupo.titulo}
            onToggle={
              searching
                ? undefined
                : () => setExpanded(prev => (prev === grupo.titulo ? null : grupo.titulo))
            }
            opened={opened}
            last={last}
            onChoose={choose}
          />
        ))}
        {!searching && hiddenTopics > 0 && (
          <button
            type="button"
            data-testid="all-topics"
            aria-expanded={showAll === true}
            onClick={() => setShowAll(!showAll)}
            className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg text-sm font-medium text-mantis-300 transition-colors hover:bg-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-500"
          >
            {showAll
              ? "Ver menos temas"
              : hiddenTopics === 1
                ? "Ver 1 tema más"
                : `Ver ${hiddenTopics} temas más`}
            <span
              className={clsx("icon-[lucide--chevron-down] size-4", showAll && "rotate-180")}
              aria-hidden
            />
          </button>
        )}
        {groups.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-stone-400" role="status">
            Ningún ejemplo coincide con «{query.trim()}». Probá con un tema o una instrucción.
          </p>
        )}
      </div>

      <div className="shrink-0 border-t border-stone-700 p-2">
        <button
          type="button"
          onClick={onOpenFile}
          className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-500"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-mantis-500/20 text-mantis-300">
            <span className="icon-[lucide--laptop] size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-stone-100">
              {phone ? "Abrir un archivo" : "Abrir desde mi PC"}
            </span>
            <span className="block text-xs text-stone-400">Archivos .asm, .txt o .vonsim</span>
          </span>
        </button>
      </div>
    </>
  );
}

function ExampleGroup({
  grupo,
  expanded,
  onToggle,
  opened,
  last,
  onChoose,
}: {
  grupo: GrupoEjemplos;
  expanded: boolean;
  /** Sin definir mientras se busca: los resultados se muestran siempre abiertos. */
  onToggle?: () => void;
  opened: string[];
  last: string | undefined;
  onChoose: (ejemplo: Ejemplo) => void;
}) {
  const listId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const total = grupo.ejemplos.length;
  const collapsible = onToggle !== undefined;

  // Al desplegar un tema que está abajo, la lista se corre para que se vean sus ejemplos
  useEffect(() => {
    if (!expanded || !collapsible) return;
    const frame = requestAnimationFrame(() => {
      const section = sectionRef.current;
      const list = section?.parentElement;
      if (!section || !list) return;
      const box = section.getBoundingClientRect();
      const view = list.getBoundingClientRect();
      const margin = 8;
      const below = box.bottom + margin - view.bottom;
      const above = box.top - margin - view.top;
      // Si no entra entero, gana el encabezado
      if (above < 0) list.scrollTop += above;
      else if (below > 0) list.scrollTop += Math.min(below, above);
    });
    return () => cancelAnimationFrame(frame);
  }, [expanded, collapsible]);

  const heading = (
    <>
      <span
        className={clsx(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          grupo.colores.icono,
        )}
        aria-hidden
      >
        <span className={clsx(grupo.icono, "size-5")} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-stone-100">{grupo.titulo}</span>
        <span className="block text-xs text-stone-400">{grupo.temas}</span>
      </span>
      <span
        className="shrink-0 text-xs tabular-nums text-stone-400"
        aria-label={total === 1 ? "1 ejemplo" : `${total} ejemplos`}
      >
        {total}
      </span>
    </>
  );

  return (
    <section
      ref={sectionRef}
      aria-label={grupo.titulo}
      className={clsx("rounded-xl border", expanded ? grupo.colores.abierto : "border-transparent")}
    >
      <h3>
        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-controls={listId}
            className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-stone-800/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-500"
          >
            {heading}
            <span
              className={clsx(
                "icon-[lucide--chevron-down] size-4 shrink-0 text-stone-400 transition-transform",
                expanded && "rotate-180",
              )}
              aria-hidden
            />
          </button>
        ) : (
          <span className="flex items-center gap-3 p-2">{heading}</span>
        )}
      </h3>

      <ul id={listId} hidden={!expanded} className="px-1 pb-1">
        {expanded &&
          grupo.ejemplos.map(ejemplo => (
            <li key={ejemplo.filename}>
              <button
                type="button"
                onClick={() => onChoose(ejemplo)}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-stone-700/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-500"
              >
                <span
                  className={clsx(
                    "mx-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums",
                    grupo.colores.numero,
                  )}
                >
                  {numeroEjemplo.get(ejemplo.filename)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-stone-100">{ejemplo.nombre}</span>
                  <span className="block text-xs text-stone-400">{ejemplo.resumen}</span>
                </span>
                {ejemplo.filename === last ? (
                  <span className="shrink-0 rounded-full bg-mantis-500/20 px-2 py-0.5 text-xs font-medium text-mantis-300">
                    Último
                  </span>
                ) : (
                  opened.includes(ejemplo.filename) && (
                    <span
                      className="icon-[lucide--check] size-4 shrink-0 text-mantis-400"
                      role="img"
                      aria-label="Ya lo abriste"
                      title="Ya lo abriste"
                    />
                  )
                )}
              </button>
            </li>
          ))}
      </ul>
    </section>
  );
}
