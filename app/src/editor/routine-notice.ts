import { WidgetType } from "@codemirror/view";
import type { SystemRoutineMetadata } from "@vonsim/simulator";

import { systemRoutineKindAt, vectorRoutineStyles } from "@/computer/memory/interrupt-vector";
import { translate } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";

/** Aviso debajo de la línea INT mientras corre una rutina que no está en el editor. */
export class RoutineNoticeWidget extends WidgetType {
  constructor(readonly routine: SystemRoutineMetadata) {
    super();
  }

  eq(other: RoutineNoticeWidget) {
    return other.routine.int === this.routine.int;
  }

  toDOM() {
    const kind = systemRoutineKindAt(this.routine.start) === "keyboard" ? "keyboard" : "screen";
    const address = this.routine.start.toString(16).toUpperCase().padStart(2, "0") + "h";

    const notice = document.createElement("div");
    notice.className = "cm-routine-notice";
    notice.setAttribute("role", "status");

    const icon = document.createElement("span");
    icon.className = vectorRoutineStyles[kind].icon;
    icon.setAttribute("aria-hidden", "true");

    notice.append(
      icon,
      translate(getSettings().language, "editor.routineNotice", { kind, address }),
    );
    return notice;
  }
}
