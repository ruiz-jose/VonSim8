import clsx from "clsx";
import { useAtomValue } from "jotai";
import { useEffect, useState } from "react";

import { BusValueTag } from "@/computer/shared/BusValueTag";
import { getSpring } from "@/computer/shared/springs";
import { useTranslate } from "@/lib/i18n";
import { getSettings, useSettings } from "@/lib/settings";

import { useActiveParts } from "./active-parts";
import { AddressBus } from "./AddressBus";
import { ALU } from "./ALU";
import { Control } from "./Control";
import { BusLegend, CpuZones, RegisterRole } from "./CpuDecor";
import { CpuRegister, type CpuRegisterName } from "./CpuRegister";
import { DataBus } from "./DataBus";
import { IPIncrementAnimation } from "./IPIncrement";
import { showriAtom, showSPAtom } from "./state";

// Add SPAnimation component for +1/-1 text
function SPAnimation() {
  const [isVisible, setIsVisible] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const [animationType, setAnimationType] = useState<"+1" | "-1">("+1");

  useEffect(() => {
    const handleSPUpdate = (event: CustomEvent<{ type: "+1" | "-1" }>) => {
      setAnimationType(event.detail.type);
      setIsVisible(true);
      setAnimationKey(prev => prev + 1);

      const settings = getSettings();
      const animationDuration = (1000 / settings.simulationSpeed) * 10;

      setTimeout(() => {
        setIsVisible(false);
      }, animationDuration);
    };

    window.addEventListener("sp-register-update", handleSPUpdate as EventListener);

    return () => {
      window.removeEventListener("sp-register-update", handleSPUpdate as EventListener);
    };
  }, []);

  // No mostrar si las animaciones están desactivadas
  if (!isVisible) return null;

  return (
    <>
      {/* SP Animation Text solo si las animaciones están activadas */}
      {getSettings().animations && (
        <div
          key={animationKey}
          className={clsx(
            "pointer-events-none absolute left-[506px] top-[288px]",
            "font-mono text-xs font-bold",
          )}
          style={{
            color: "#facc15", // Amarillo similar al del registro SP (yellow-400)
            animation: `slideUpAndFade ${(1000 / getSettings().simulationSpeed) * 10}ms ease-out forwards`,
          }}
        >
          {animationType}
        </div>
      )}
    </>
  );
}

export function CPU() {
  const translate = useTranslate();

  const showSP = useAtomValue(showSPAtom); // Usar el átomo showSPAtom
  const showri = useAtomValue(showriAtom); // Usar el átomo showriAtom
  const [showid, setShowid] = useState(false);

  // Foco en lo activo: lo que no participa del paso en curso se atenúa
  const active = useActiveParts();
  const [settings] = useSettings();
  const showRoles = settings.showRegisterRoles;
  const register = (name: CpuRegisterName, position: string) => (
    <CpuRegister name={name} className={position} dimmed={active.size > 0 && !active.has(name)} />
  );

  // Sincronizar la opacidad del registro ri con el átomo showriAtom
  useEffect(() => {
    const riOpacity = getSpring("cpu.ri").opacity;
    if (showri) {
      riOpacity.start(1);
    } else {
      riOpacity.start(0);
    }
  }, [showri]);

  // Sincronizar la opacidad del registro SP con el átomo showSPAtom
  useEffect(() => {
    const spOpacity = getSpring("cpu.SP").opacity;
    if (showSP) {
      spOpacity.start(1);
    } else {
      spOpacity.start(1); // SP siempre visible cuando no está en uso especial
    }
  }, [showSP]);

  // Sincronizar la opacidad del registro id con el estado local showid
  useEffect(() => {
    const idOpacity = getSpring("cpu.id").opacity;
    if (showid) {
      idOpacity.start(1);
    } else {
      idOpacity.start(0);
    }
  }, [showid]);

  useEffect(() => {
    // El registro temporal id solo se ve si la instrucción tiene un dato inmediato
    const eventListener = (event: Event) => {
      setShowid(!!(event as CustomEvent<{ modeid?: boolean }>).detail.modeid);
    };

    window.addEventListener("instructionChange", eventListener as EventListener);

    return () => {
      window.removeEventListener("instructionChange", eventListener);
    };
  }, []);

  return (
    <div
      data-testid="cpu-component"
      className="absolute left-0 top-0 z-10 h-[500px] w-[650px] rounded-2xl border border-stone-600 bg-stone-900 [&_*]:z-20"
    >
      <CpuZones showid={showid} />

      <span className="block w-min rounded-br-xl rounded-tl-xl border-b border-r border-stone-600 bg-mantis-700 px-2 py-1 text-3xl text-white">
        {translate("computer.cpu.name")}
      </span>

      <AddressBus showSP={showSP} showri={showri} />
      <DataBus showSP={showSP} showid={showid} showri={showri} />

      <ALU active={active.has("ALU")} dimmed={active.size > 0 && !active.has("ALU")} />

      {register("AL", "left-[438px] top-[29px]")}
      {register("BL", "left-[438px] top-[69px]")}
      {register("CL", "left-[438px] top-[109px]")}
      {register("DL", "left-[438px] top-[149px]")}
      {showid && register("id", "left-[438px] top-[189px]")}

      {showSP && register("SP", "left-[438px] top-[293px]")}
      {register("IP", "left-[438px] top-[333px]")}
      {showri && register("ri", "left-[438px] top-[372px]")}

      {register("MBR", "left-[582px] top-[233px]")}
      {register("MAR", "left-[582px] top-[333px]")}
      {register("IR", "left-[218px] top-[270px]")}

      <Control />

      {showRoles && (
        <>
          {/* Debajo del IP; si ahí está ri, arriba; si también está SP, no entra */}
          {!(showri && showSP) && (
            <RegisterRole
              className={clsx(
                "left-[410px] w-[120px] text-center",
                showri ? "top-[318px]" : "top-[372px]",
              )}
            >
              próxima instrucción
            </RegisterRole>
          )}
          <RegisterRole className="left-[288px] top-[276px] w-[74px] text-left">
            instrucción que se ejecuta
          </RegisterRole>
          <RegisterRole className="left-[578px] top-[372px] w-[72px] text-center">
            dirección de memoria
          </RegisterRole>
          <RegisterRole className="left-[578px] top-[272px] w-[72px] text-center">
            dato que va o viene de memoria
          </RegisterRole>
        </>
      )}
      <BusLegend />

      {/* Valor que viaja por cada bus interno. Va en una capa propia, por
          encima de los registros, porque al llegar se apoya sobre el número
          del registro destino. */}
      <svg viewBox="0 0 650 500" className="pointer-events-none absolute inset-0 !z-40">
        <BusValueTag bus="cpu.internalBus.address" />
        <BusValueTag bus="cpu.internalBus.data" />
      </svg>

      <IPIncrementAnimation />
      <SPAnimation />
    </div>
  );
}
