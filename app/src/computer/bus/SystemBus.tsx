import { ChipSelect } from "./ChipSelect";
import { ControlLines, ControlLinesLegends } from "./ControlLines";
import { DataLines, SystemBusLabels } from "./DataLines";

export function SystemBus() {
  return (
    <>
      <DataLines />
      <ControlLines />
      <ControlLinesLegends />
      <SystemBusLabels />
      <ChipSelect />
    </>
  );
}
