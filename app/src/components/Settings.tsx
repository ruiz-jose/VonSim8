import clsx from "clsx";
import { atom, useAtom } from "jotai";
import { useId } from "react";

import { DeviceSettings } from "@/components/DeviceSettings";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import { Slider } from "@/components/ui/Slider";
import { Switch } from "@/components/ui/Switch";
import { stopAllAnimations } from "@/computer/shared/animate";
import { useSimulation } from "@/computer/simulation";
import { changeSyntax } from "@/editor/change-syntax";
import { useTranslate } from "@/lib/i18n";
import { SYNTAXES, useSettings } from "@/lib/settings";
import { defaultSettings } from "@/lib/settings/schema";
import { isLightTheme, setTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";

export const settingsOpenAtom = atom(false);

type SectionId = "display" | "devices" | "advanced";
/** Grupos desplegados: se recuerdan al cambiar de pestaña, hasta recargar la página. */
const openSectionsAtom = atom<Partial<Record<SectionId, boolean>>>({});

// Función helper para calcular la frecuencia del timer
function getTimerFrequency(clockSpeedMs: number): string {
  const frequencyHz = 1000 / clockSpeedMs;
  return frequencyHz.toFixed(1);
}

export function Settings({ className }: { className?: string }) {
  const translate = useTranslate();
  const [settings, setSettings] = useSettings();
  const { status } = useSimulation();
  const stopped = status.type === "stopped";

  return (
    <div className={clsx("overflow-auto scrollbar-stone-700", className)}>
      <h3 className="flex items-center gap-2 border-b border-stone-600 py-2 pl-4 text-xl font-semibold">
        <span className="icon-[lucide--settings] size-6" /> {translate("settings.title")}
      </h3>

      <Setting>
        <SettingInfo>
          <SettingTitle>
            <span className="icon-[lucide--sun] size-6" />
            {translate("settings.theme.label")}
          </SettingTitle>
          <SettingSubtitle>{translate("settings.theme.description")}</SettingSubtitle>
        </SettingInfo>

        <Switch
          className="ml-8"
          checked={isLightTheme()}
          onCheckedChange={value => setTheme(value ? "light" : "dark")}
        />
      </Setting>

      <Setting>
        <SettingInfo>
          <SettingTitle>
            <span className="icon-[lucide--rotate-3d] size-6" />
            {translate("settings.animations.label")}
          </SettingTitle>
          <SettingSubtitle>{translate("settings.animations.description")}</SettingSubtitle>
        </SettingInfo>

        <Switch
          className="ml-8"
          checked={settings.animations}
          onCheckedChange={value => {
            setSettings(prev => ({ ...prev, animations: value }));
            if (value === false) stopAllAnimations();
          }}
        />
      </Setting>

      <Setting>
        <SettingInfo>
          <SettingTitle>
            <span className="icon-[lucide--gauge] size-6" />
            {translate("settings.speeds.executionUnit")}
          </SettingTitle>
          <SettingSubtitle>
            <span className="font-medium text-stone-300">{settings.simulationSpeed} Hz</span> (
            {(1 / settings.simulationSpeed).toFixed(2)}s por ciclo)
            {settings.simulationSpeed === 1 && " — Muy lenta"}
            {settings.simulationSpeed === 2 && " — Lenta"}
            {settings.simulationSpeed === 4 && " — Normal"}
            {settings.simulationSpeed === 10 && " — Rápida"}
          </SettingSubtitle>
        </SettingInfo>

        <div className="flex flex-col items-end gap-2">
          <Slider
            className="w-44"
            value={[
              settings.simulationSpeed === 1
                ? 0
                : settings.simulationSpeed === 2
                  ? 1
                  : settings.simulationSpeed === 4
                    ? 2
                    : 3,
            ]}
            onValueChange={([value]) => {
              const speeds = [1, 2, 4, 10] as const;
              setSettings(prev => ({ ...prev, simulationSpeed: speeds[value] }));
            }}
            min={0}
            max={3}
            step={1}
          />
          <div className="flex w-44 justify-between text-xs text-stone-500">
            <span>1 Hz</span>
            <span>2 Hz</span>
            <span>4 Hz</span>
            <span>10 Hz</span>
          </div>
        </div>
      </Setting>

      <SettingsSection id="display" icon="icon-[lucide--eye]">
        <Setting>
          <SettingInfo>
            <SettingTitle>{translate("settings.instructionCycle.label")}</SettingTitle>
          </SettingInfo>

          <Switch
            className="ml-8"
            checked={settings.showCyclePanel}
            onCheckedChange={value => setSettings(prev => ({ ...prev, showCyclePanel: value }))}
          />
        </Setting>

        <Setting>
          <SettingInfo>
            <SettingTitle>{translate("settings.stackPanel.label")}</SettingTitle>
            <SettingSubtitle>{translate("settings.stackPanel.description")}</SettingSubtitle>
          </SettingInfo>

          <Switch
            className="ml-8"
            checked={settings.stackPanelVisible}
            onCheckedChange={value => setSettings(prev => ({ ...prev, stackPanelVisible: value }))}
          />
        </Setting>

        <Setting>
          <SettingInfo>
            <SettingTitle>{translate("settings.picJourney.label")}</SettingTitle>
            <SettingSubtitle>{translate("settings.picJourney.description")}</SettingSubtitle>
          </SettingInfo>

          <Switch
            className="ml-8"
            checked={settings.showPicJourney}
            onCheckedChange={value => setSettings(prev => ({ ...prev, showPicJourney: value }))}
          />
        </Setting>

        <Setting>
          <SettingInfo>
            <SettingTitle>{translate("settings.busValues.label")}</SettingTitle>
            <SettingSubtitle>{translate("settings.busValues.description")}</SettingSubtitle>
          </SettingInfo>

          <Switch
            className="ml-8"
            checked={settings.showBusValues}
            onCheckedChange={value => setSettings(prev => ({ ...prev, showBusValues: value }))}
          />
        </Setting>

        <Setting>
          <SettingInfo>
            <SettingTitle>{translate("settings.explainLines.label")}</SettingTitle>
            <SettingSubtitle>{translate("settings.explainLines.description")}</SettingSubtitle>
          </SettingInfo>

          <Switch
            className="ml-8"
            checked={settings.explainLines}
            onCheckedChange={value => setSettings(prev => ({ ...prev, explainLines: value }))}
          />
        </Setting>

        <Setting>
          <SettingInfo>
            <SettingTitle>{translate("settings.statsCPU.label")}</SettingTitle>
            <SettingSubtitle>{translate("settings.statsCPU.description")}</SettingSubtitle>
          </SettingInfo>

          <Switch
            className="ml-8"
            checked={settings.showStatsCPU}
            onCheckedChange={value => setSettings(prev => ({ ...prev, showStatsCPU: value }))}
          />
        </Setting>

        <Setting>
          <SettingInfo>
            <SettingTitle>
              <span className="icon-[lucide--flag] size-6" />
              {translate("settings.flags.label")}
            </SettingTitle>
            <SettingSubtitle>{translate("settings.flags.description")}</SettingSubtitle>
          </SettingInfo>

          <Select
            value={settings.flagsVisibility}
            onValueChange={value =>
              setSettings(prev => ({ ...prev, flagsVisibility: value as any }))
            }
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CF_ZF">C Z</SelectItem>
              <SelectItem value="SF_OF_CF_ZF">S O C Z</SelectItem>
            </SelectContent>
          </Select>
        </Setting>
      </SettingsSection>

      <SettingsSection id="devices" icon="icon-[lucide--monitor-smartphone]">
        <DeviceSettings />

        {/* Velocidad de impresión - Solo visible si hay impresora seleccionada */}
        {settings.devices.handshake === "printer" && (
          <Setting>
            <SettingInfo>
              <SettingTitle>
                <span className="icon-[lucide--printer] size-6" />
                {translate("settings.speeds.printerSpeed")}
              </SettingTitle>
              <SettingSubtitle>
                Actual:{" "}
                <span className="font-medium text-stone-300">
                  {(settings.printerSpeed / 1000).toFixed(1)} s/carácter
                </span>
              </SettingSubtitle>
            </SettingInfo>

            <div className="flex flex-col items-end gap-1">
              <Slider
                className="w-44"
                {...logSlider({
                  value: settings.printerSpeed,
                  onValueChange: (value: number) =>
                    setSettings(prev => ({ ...prev, printerSpeed: value })),
                  min: 5000,
                  max: 500,
                })}
              />
              <div className="flex w-44 justify-between text-xs text-stone-400">
                <span>Lento: 5 s/car.</span>
                <span>Rápido: 0.5 s/car.</span>
              </div>
            </div>
          </Setting>
        )}

        {/* Frecuencia del Timer - Solo visible si se muestra el Timer */}
        {settings.devices.pic && settings.devices.timer && (
          <Setting>
            <SettingInfo>
              <SettingTitle>
                <span className="icon-[lucide--timer] size-6" />
                Frecuencia del Timer
              </SettingTitle>
            </SettingInfo>

            <div className="flex flex-col gap-2">
              {/* Select para clockSpeed con opciones descriptivas */}
              <Select
                value={settings.clockSpeed.toString()}
                onValueChange={value =>
                  setSettings(prev => ({ ...prev, clockSpeed: parseInt(value) }))
                }
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    value="100"
                    title="Timer muy frecuente - Interrupciones cada 0.1 segundos"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span>Muy Frecuente</span>
                      <span className="text-xs text-stone-400">0.1s</span>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="400"
                    title="Timer frecuente - Interrupciones cada 0.4 segundos"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span>Frecuente</span>
                      <span className="text-xs text-stone-400">0.4s</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="600" title="Timer normal - Interrupciones cada 0.6 segundos">
                    <div className="flex w-full items-center justify-between">
                      <span>Normal</span>
                      <span className="text-xs text-stone-400">0.6s</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="800" title="Timer lento - Interrupciones cada 0.8 segundos">
                    <div className="flex w-full items-center justify-between">
                      <span>Lento</span>
                      <span className="text-xs text-stone-400">0.8s</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="1000" title="Timer muy lento - Interrupciones cada 1 segundo">
                    <div className="flex w-full items-center justify-between">
                      <span>Muy Lento</span>
                      <span className="text-xs text-stone-400">1.0s</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>

              {/* Indicador de frecuencia */}
              <div className="flex items-center gap-1 text-xs text-stone-400">
                <span className="icon-[lucide--info] size-4" />
                <span>Frecuencia: {getTimerFrequency(settings.clockSpeed)} Hz</span>
              </div>
            </div>
          </Setting>
        )}
      </SettingsSection>

      <SettingsSection id="advanced" icon="icon-[lucide--sliders-horizontal]">
        <Setting>
          <SettingInfo>
            <SettingTitle>
              <span className="icon-[lucide--brackets] size-6" />
              {translate("settings.syntax.label")}
            </SettingTitle>
            <SettingSubtitle>
              {translate("settings.syntax.description")}
              {!stopped && ` ${translate("settings.syntax.stopFirst")}`}
            </SettingSubtitle>
          </SettingInfo>

          <Select
            value={settings.syntax}
            disabled={!stopped}
            onValueChange={(value: (typeof SYNTAXES)[number]) => {
              changeSyntax(value);
              toast({
                title: translate("settings.syntax.converted", value.toUpperCase()),
                description: translate("settings.syntax.converted-description"),
                variant: "info",
              });
            }}
          >
            <SelectTrigger className="w-32" data-testid="syntax-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SYNTAXES.map(value => (
                <SelectItem key={value} value={value}>
                  {value.toUpperCase()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Setting>

        <Setting>
          <SettingInfo>
            <SettingTitle>
              <span className="icon-[lucide--contrast] size-6" />
              {translate("settings.filters.label")}
            </SettingTitle>
            <SettingSubtitle>
              {translate("settings.filters.description")}
              <button
                className="mt-1 block text-mantis-400 transition-colors hover:text-mantis-300"
                onClick={() =>
                  setSettings(prev => ({
                    ...prev,
                    filterBightness: defaultSettings.filterBightness,
                    filterContrast: defaultSettings.filterContrast,
                    filterInvert: defaultSettings.filterInvert,
                    filterSaturation: defaultSettings.filterSaturation,
                  }))
                }
              >
                {translate("settings.filters.revert")}
              </button>
            </SettingSubtitle>
          </SettingInfo>

          <div className="ml-8 grid w-64 grid-cols-[min-content,auto] items-center gap-2">
            <span className="text-xs">{translate("settings.filters.brightness")}</span>
            <Slider
              value={[settings.filterBightness]}
              onValueChange={([value]) =>
                setSettings(prev => ({ ...prev, filterBightness: value }))
              }
              min={0}
              max={5}
              step={0.05}
            />

            <span className="text-xs">{translate("settings.filters.contrast")}</span>
            <Slider
              value={[settings.filterContrast]}
              onValueChange={([value]) => setSettings(prev => ({ ...prev, filterContrast: value }))}
              min={0}
              max={5}
              step={0.05}
            />

            <span className="text-xs">{translate("settings.filters.invert")}</span>
            <Switch
              checked={settings.filterInvert}
              onCheckedChange={value => setSettings(prev => ({ ...prev, filterInvert: value }))}
            />

            <span className="text-xs">{translate("settings.filters.saturation")}</span>
            <Slider
              value={[settings.filterSaturation]}
              onValueChange={([value]) =>
                setSettings(prev => ({ ...prev, filterSaturation: value }))
              }
              min={0}
              max={5}
              step={0.05}
            />
          </div>
        </Setting>

        <div className="flex justify-end p-4">
          <button
            className="inline-flex items-center gap-1 text-sm text-red-500 transition-colors hover:text-red-400"
            onClick={() =>
              setSettings(prev => ({
                ...defaultSettings,
                // Keep language because, why would you want to reset it?
                language: prev.language,
                // Keep syntax because the program in the editor is written in it
                syntax: prev.syntax,
                // Keep devices because it could break the simulation
                devices: prev.devices,
                programDevices: prev.programDevices,
                pinnedDevices: prev.pinnedDevices,
              }))
            }
          >
            <span className="icon-[lucide--trash-2] size-4" />
            {translate("settings.reset")}
          </button>
        </div>
      </SettingsSection>
    </div>
  );
}

/** Grupo de opciones plegado, con un resumen de lo que hay adentro para encontrarlo. */
function SettingsSection({
  id,
  icon,
  children,
}: {
  id: SectionId;
  icon: string;
  children: React.ReactNode;
}) {
  const translate = useTranslate();
  const contentId = useId();
  const [openSections, setOpenSections] = useAtom(openSectionsAtom);
  const open = openSections[id] === true;

  return (
    <section className="border-t border-stone-600">
      <h4>
        <button
          type="button"
          data-testid={`settings-section-${id}`}
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => setOpenSections(prev => ({ ...prev, [id]: !open }))}
          className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-stone-700/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-mantis-500"
        >
          <span className={clsx(icon, "size-6 shrink-0")} aria-hidden="true" />
          <span className="min-w-0 grow">
            <span className="block font-medium">{translate(`settings.sections.${id}.label`)}</span>
            <span className="mt-0.5 block text-xs text-stone-400">
              {translate(`settings.sections.${id}.description`)}
            </span>
          </span>
          <span
            className={clsx(
              "icon-[lucide--chevron-down] size-5 shrink-0 text-stone-400 transition-transform",
              open && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>
      </h4>
      <div id={contentId} hidden={!open}>
        {open && children}
      </div>
    </section>
  );
}

function Setting({ children }: { children?: React.ReactNode }) {
  return <div className="m-4 flex items-center justify-between gap-4">{children}</div>;
}

function SettingInfo({ children }: { children?: React.ReactNode }) {
  return <div className="grow">{children}</div>;
}

function SettingTitle({ children }: { children?: React.ReactNode }) {
  return <p className="flex items-center gap-2 font-medium">{children}</p>;
}

function SettingSubtitle({ children }: { children?: React.ReactNode }) {
  return <p className="mt-1 text-xs text-stone-400">{children}</p>;
}

function logSlider({
  value,
  onValueChange,
  min,
  max,
}: {
  value: number;
  onValueChange: (value: number) => void;
  min: number;
  max: number;
}): {
  value: [number];
  onValueChange: (value: [number]) => void;
  min: number;
  max: number;
} {
  const minl = Math.log(min);
  const maxl = Math.log(max);
  const scale = (maxl - minl) / 100;

  return {
    value: [(Math.log(value) - minl) / scale],
    onValueChange: (value: [number]) => onValueChange(Math.exp(minl + scale * value[0])),
    min: 0,
    max: 100,
  };
}
