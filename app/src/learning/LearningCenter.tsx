import { Tabs, TabsContent, TabsList, TabsTrigger } from "@radix-ui/react-tabs";
import clsx from "clsx";
import { useAtom, useSetAtom } from "jotai";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  AVAILABLE_TUTORIALS,
  InteractiveTutorial,
} from "@/components/educational/InteractiveTutorial";
import { MissionsPanel } from "@/missions/MissionsPanel";

import { HelpPanel } from "./HelpPanel";
import {
  completedTutorialsAtom,
  learningOpenAtom,
  type LearningTab,
  learningTabAtom,
} from "./state";
import { TutorialsPanel } from "./TutorialsPanel";

const TABS: { id: LearningTab; label: string; icon: string }[] = [
  { id: "misiones", label: "Misiones", icon: "icon-[lucide--map]" },
  { id: "tutoriales", label: "Tutoriales", icon: "icon-[lucide--book-open]" },
  { id: "ayuda", label: "Ayuda", icon: "icon-[lucide--circle-help]" },
];

/**
 * Centro de aprendizaje: un solo lugar para practicar (misiones con insignias),
 * repasar la teoría (tutoriales) y aprender a usar el simulador (ayuda). Se abre
 * desde el birrete del encabezado o desde el botón "Misiones" del editor.
 */
export function LearningCenter({
  onShowFirstSteps,
  onShowTour,
}: {
  onShowFirstSteps: () => void;
  onShowTour: () => void;
}) {
  const [open, setOpen] = useAtom(learningOpenAtom);
  const [tab, setTab] = useAtom(learningTabAtom);
  const setTutorialsDone = useSetAtom(completedTutorialsAtom);
  const [tutorialId, setTutorialId] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const tutorial = tutorialId ? AVAILABLE_TUTORIALS.find(t => t.id === tutorialId) : undefined;

  return createPortal(
    <>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-2 sm:items-center sm:p-4"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="learning-center-title"
            tabIndex={-1}
            data-testid="learning-center"
            className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-stone-600/60 bg-stone-900 text-white shadow-2xl outline-none"
          >
            <div className="flex items-center gap-2 border-b border-stone-700/50 px-4 py-3">
              <span className="icon-[lucide--graduation-cap] size-5 text-mantis-400" />
              <h2 id="learning-center-title" className="font-semibold">
                Centro de aprendizaje
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
                className="ml-auto rounded-lg p-1 text-stone-400 hover:bg-stone-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400"
              >
                <span className="icon-[lucide--x] block size-5" />
              </button>
            </div>

            <Tabs
              value={tab}
              onValueChange={v => setTab(v as LearningTab)}
              className="flex min-h-0 flex-1 flex-col"
            >
              <TabsList
                aria-label="Secciones"
                className="mx-4 mt-3 grid grid-cols-3 gap-1 rounded-xl bg-stone-800/80 p-1"
              >
                {TABS.map(t => (
                  <TabsTrigger
                    key={t.id}
                    value={t.id}
                    data-testid={`learning-tab-${t.id}`}
                    className={clsx(
                      "flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400",
                      "text-stone-400 hover:text-stone-200",
                      "data-[state=active]:bg-stone-700 data-[state=active]:text-white data-[state=active]:shadow",
                    )}
                  >
                    <span className={clsx(t.icon, "size-4")} />
                    {t.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              <TabsContent
                value="misiones"
                className="custom-scrollbar min-h-0 flex-1 overflow-y-auto focus:outline-none"
              >
                <MissionsPanel onChosen={() => setOpen(false)} />
              </TabsContent>
              <TabsContent
                value="tutoriales"
                className="custom-scrollbar min-h-0 flex-1 overflow-y-auto focus:outline-none"
              >
                <TutorialsPanel
                  onFirstCycle={() => setOpen(false)}
                  onStart={id => {
                    setOpen(false);
                    setTutorialId(id);
                  }}
                />
              </TabsContent>
              <TabsContent
                value="ayuda"
                className="custom-scrollbar min-h-0 flex-1 overflow-y-auto focus:outline-none"
              >
                <HelpPanel
                  onShowFirstSteps={() => {
                    setOpen(false);
                    onShowFirstSteps();
                  }}
                  onShowTour={() => {
                    setOpen(false);
                    onShowTour();
                  }}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      )}

      {tutorial && (
        <InteractiveTutorial
          key={tutorial.id}
          tutorial={tutorial}
          onComplete={id => {
            setTutorialsDone(prev => {
              const list = Array.isArray(prev) ? prev : [];
              return list.includes(id) ? list : [...list, id];
            });
            setTutorialId(null);
            setTab("tutoriales");
            setOpen(true);
          }}
          onClose={() => {
            setTutorialId(null);
            setTab("tutoriales");
            setOpen(true);
          }}
        />
      )}
    </>,
    document.body,
  );
}
