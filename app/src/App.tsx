import { Tabs, TabsContent, TabsList, TabsTrigger } from "@radix-ui/react-tabs";
import clsx from "clsx";
import { useAtom, useAtomValue } from "jotai";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";

import { FirstStepsTour } from "@/components/FirstStepsTour";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { InlineNotificationProvider } from "@/components/InlineNotification";
import { KeyboardShortcuts } from "@/components/KeyboardShortcuts";
import { RunBar } from "@/components/RunBar";
import { Settings, settingsOpenAtom } from "@/components/Settings";
import { UpdateBanner } from "@/components/UpdateBanner";
import { WelcomeTour } from "@/components/WelcomeTour";
import { ComputerContainer } from "@/computer";
import { cycleAtom } from "@/computer/cpu/state";
import { KeyboardPopup } from "@/computer/keyboard/KeyboardPopup";
import { StepView } from "@/computer/steps/StepView";
import { Editor } from "@/editor";
import { FirstCycle } from "@/first-cycle/FirstCycle";
import { useOnScreenKeyboard } from "@/hooks/useOnScreenKeyboard";
import { type PhoneMode, usePhone } from "@/hooks/usePhone";
import { usePWAUpdate } from "@/hooks/usePWAUpdate";
import { useVersionCheck } from "@/hooks/useVersionCheck";
import { useTranslate } from "@/lib/i18n";
import { MOBILE_TAB_EVENT, type MobileTab } from "@/lib/mobile-tab";
import { useLanguage } from "@/lib/settings";
import { SharedLinkOpener } from "@/share/SharedLinkOpener";
import { TraceHost } from "@/trace/TraceButton";

// Componente principal optimizado con memo
const App = memo(() => {
  const lang = useLanguage();
  const phone = usePhone();
  const isMobile = phone !== null;
  const landscape = phone === "landscape";

  // Inicializar los hooks de actualización
  usePWAUpdate();
  useVersionCheck();

  // Mientras se escribe en el celular, usar solo la parte que deja libre el teclado
  const visible = useOnScreenKeyboard(isMobile);
  const containerStyle = useMemo<React.CSSProperties>(
    () => (visible ? { position: "fixed", ...visible } : {}),
    [visible],
  );

  return (
    <div
      data-testid="app-container"
      data-typing={visible !== null}
      data-landscape={landscape}
      className="group/app flex h-dvh w-screen flex-col bg-black text-white"
      lang={lang}
      style={containerStyle}
    >
      <UpdateBanner />
      <div className="shrink-0 group-data-[landscape=true]/app:hidden group-data-[typing=true]/app:hidden">
        <Header data-testid="header" />
      </div>

      {isMobile ? <MobileLayout phone={phone} /> : <DesktopLayout />}

      {!isMobile && <Footer data-testid="footer" />}

      <WelcomeTour />
      <FirstStepsTour />
      <KeyboardShortcuts />
      <InlineNotificationProvider />
      <SharedLinkOpener />
      <TraceHost />
      <FirstCycle />
      {/* En el celular el popup se ve desde cualquier pestaña */}
      {isMobile && <KeyboardPopup className="fixed inset-x-2 bottom-2 z-50" />}
    </div>
  );
});

App.displayName = "App";

// Layout de escritorio optimizado
const DesktopLayout = memo(() => {
  const [settingsOpen] = useAtom(settingsOpenAtom);

  return (
    <PanelGroup
      autoSaveId="layout"
      direction="horizontal"
      tagName="main"
      className="overflow-auto px-2"
    >
      <Panel
        id="panel-editor"
        order={1}
        minSize={25}
        defaultSize={40}
        tagName="section"
        aria-label="Editor"
        className="rounded-lg border border-stone-600 bg-black"
        data-testid="panel-editor"
      >
        <Editor className="size-full" />
      </Panel>
      <PanelResizeHandle
        className="group flex w-2 items-center justify-center rounded"
        aria-label="Redimensionar paneles"
      >
        <span className="h-10 w-1 rounded-full bg-stone-700 transition-colors group-hover:bg-mantis-500 group-data-[resize-handle-active]:bg-mantis-400" />
      </PanelResizeHandle>
      <Panel
        id="panel-computer"
        order={2}
        minSize={20}
        defaultSize={60}
        tagName="section"
        aria-label="Computadora"
        className="computer-background rounded-lg border border-stone-600"
        data-testid="panel-computer"
      >
        <ComputerContainer />
      </Panel>
      {settingsOpen && (
        <>
          <PanelResizeHandle
            className="group flex w-2 items-center justify-center rounded"
            aria-label="Redimensionar paneles"
          >
            <span className="h-10 w-1 rounded-full bg-stone-700 transition-colors group-hover:bg-mantis-500 group-data-[resize-handle-active]:bg-mantis-400" />
          </PanelResizeHandle>
          <Panel
            id="panel-settings"
            order={3}
            minSize={30}
            defaultSize={30}
            tagName="section"
            className="rounded-lg border border-stone-600 bg-stone-800"
            data-testid="panel-settings"
          >
            <Settings className="size-full" />
          </Panel>
        </>
      )}
    </PanelGroup>
  );
});

DesktopLayout.displayName = "DesktopLayout";

/** En el celular la computadora se ve paso a paso (en grande) o como diagrama completo. */
const MOBILE_VIEWS = ["steps", "diagram"] as const;

// Layout móvil optimizado
const MobileLayout = memo(({ phone }: { phone: PhoneMode }) => {
  const landscape = phone === "landscape";
  const translate = useTranslate();
  const [selectedTab, setSelectedTab] = useState<"editor" | "computer">("editor");
  const [settingsOpen, setSettingsOpen] = useAtom(settingsOpenAtom);
  const [portraitView, setView] = useState<(typeof MOBILE_VIEWS)[number]>("steps");
  // Acostado siempre se ve el diagrama completo; el paso a paso es para el celular vertical
  const view = landscape ? "diagram" : portraitView;
  const cycle = useAtomValue(cycleAtom);

  // Memoizar la instrucción actual para evitar recálculos
  const currentInstruction = useMemo(() => {
    if ("metadata" in cycle && cycle.metadata) {
      return `${cycle.metadata.name}${cycle.metadata.operands.length ? " " + cycle.metadata.operands.join(", ") : ""}`;
    }
    return "";
  }, [cycle]);

  // Memoizar el tab actual
  const tab = useMemo(() => (settingsOpen ? "settings" : selectedTab), [settingsOpen, selectedTab]);

  // Otras partes de la app (p. ej. la guía de primeros pasos) pueden pedir una pestaña
  useEffect(() => {
    const onTab = (event: Event) => {
      const requested = (event as CustomEvent<{ tab?: MobileTab }>).detail?.tab;
      if (requested !== "editor" && requested !== "computer") return;
      setSettingsOpen(false);
      setSelectedTab(requested);
    };
    window.addEventListener(MOBILE_TAB_EVENT, onTab);
    return () => window.removeEventListener(MOBILE_TAB_EVENT, onTab);
  }, [setSettingsOpen]);

  // Callback optimizado para cambiar tab
  const setTab = useCallback(
    (newTab: string) => {
      if (settingsOpen) setSettingsOpen(false);
      setSelectedTab(newTab as typeof selectedTab);
    },
    [settingsOpen, setSettingsOpen],
  );

  return (
    <Tabs value={tab} onValueChange={setTab} asChild>
      {/* Acostado, las pestañas van en una columna a la izquierda. Es el mismo árbol
          en las dos posiciones, para que al girar no se pierda nada. */}
      <div className={landscape ? "flex min-h-0 grow flex-row-reverse" : "contents"}>
        <TabsContent value="editor" asChild>
          <section
            className="mx-2 min-w-0 grow overflow-hidden rounded-lg border border-stone-600 bg-black data-[state=inactive]:hidden"
            data-testid="panel-editor"
          >
            <Editor className="size-full" />
          </section>
        </TabsContent>
        <TabsContent value="computer" asChild>
          <section
            className={clsx(
              "flex min-h-0 min-w-0 grow data-[state=inactive]:hidden",
              landscape ? "flex-row" : "flex-col",
            )}
            data-testid="panel-computer"
          >
            {!landscape && (
              <div
                className="mx-2 mb-1.5 grid shrink-0 grid-cols-2 rounded-xl bg-stone-900 p-0.5"
                role="group"
              >
                {MOBILE_VIEWS.map(option => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={view === option}
                    onClick={() => setView(option)}
                    className={clsx(
                      "min-h-10 rounded-lg text-sm font-semibold transition-colors",
                      view === option ? "bg-stone-700 text-white" : "text-stone-300",
                    )}
                  >
                    {translate(`control.tabs.${option}`)}
                  </button>
                ))}
              </div>
            )}
            {!landscape && view === "diagram" && (
              <div
                className="flex w-full shrink-0 flex-wrap items-center justify-center gap-x-2 px-4 pb-1.5"
                aria-live="polite"
              >
                <span className="text-xs text-stone-300">Instrucción actual:</span>
                <span className="font-mono text-sm font-bold text-mantis-300">
                  {currentInstruction || (
                    <span className="font-normal italic text-stone-300">—</span>
                  )}
                </span>
                <span className="flex w-full items-center justify-center gap-1.5 text-xs text-stone-300">
                  <span className="icon-[lucide--rotate-cw-square] size-4" aria-hidden="true" />
                  {translate("control.view.rotate")}
                </span>
              </div>
            )}
            <div
              className={clsx(
                "min-h-0 min-w-0 flex-1",
                view === "diagram" && "computer-background overflow-hidden bg-stone-800",
                view === "diagram" && !landscape && "mx-2 mb-2 rounded-lg border border-stone-600",
              )}
            >
              {view === "steps" ? (
                <StepView onShowDiagram={() => setView("diagram")} />
              ) : (
                <ComputerContainer />
              )}
            </div>
            <RunBar landscape={landscape} />
          </section>
        </TabsContent>
        <TabsContent value="settings" asChild>
          <section
            className="mx-2 min-w-0 grow overflow-hidden rounded-lg border border-stone-600 bg-stone-800 data-[state=inactive]:hidden"
            data-testid="panel-settings"
          >
            <Settings className="size-full" />
          </section>
        </TabsContent>

        {/* Barra de navegación mejorada */}
        <div
          className={clsx(
            "border-stone-700 bg-stone-900 group-data-[typing=true]/app:hidden",
            landscape ? "w-[76px] shrink-0 border-r p-0.5" : "border-t px-2 py-1",
          )}
        >
          <TabsList
            className={clsx("grid", landscape ? "h-full grid-rows-3 gap-1" : "grid-cols-3 gap-2")}
          >
            <TabsTrigger
              value="editor"
              className="inline-flex min-h-12 flex-col items-center justify-center rounded-lg py-1 text-xs font-medium text-stone-300 transition-colors hover:bg-stone-800 hover:text-white data-[state=active]:bg-mantis-700 data-[state=active]:text-white group-data-[landscape=true]/app:text-[10px]"
            >
              <span className="icon-[lucide--file-terminal] mb-0.5 size-5" />
              {translate("control.tabs.editor")}
            </TabsTrigger>
            <TabsTrigger
              value="computer"
              className="inline-flex min-h-12 flex-col items-center justify-center rounded-lg py-1 text-xs font-medium text-stone-300 transition-colors hover:bg-stone-800 hover:text-white data-[state=active]:bg-mantis-700 data-[state=active]:text-white group-data-[landscape=true]/app:text-[10px]"
            >
              <span className="icon-[lucide--play] mb-0.5 size-5" />
              {translate("control.tabs.computer")}
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="inline-flex min-h-12 flex-col items-center justify-center rounded-lg py-1 text-xs font-medium text-stone-300 transition-colors hover:bg-stone-800 hover:text-white data-[state=active]:bg-mantis-700 data-[state=active]:text-white group-data-[landscape=true]/app:text-[10px]"
            >
              <span className="icon-[lucide--settings] mb-0.5 size-5" />
              {translate("control.tabs.settings")}
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Documentación y créditos solo en Configuración: el resto es para el programa */}
        {!landscape && tab === "settings" && (
          <div className="shrink-0 group-data-[typing=true]/app:hidden">
            <Footer data-testid="footer" />
          </div>
        )}
      </div>
    </Tabs>
  );
});

MobileLayout.displayName = "MobileLayout";

export default App;
