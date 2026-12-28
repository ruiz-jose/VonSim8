import type { ComponentType } from "react";

import type { LookId } from "../path/topics";
import { BinaryLook } from "./BinaryLook";
import { InterruptLook } from "./InterruptLook";
import { JumpLook } from "./JumpLook";
import { PortLook } from "./PortLook";
import { StackLook } from "./StackLook";

/** Explicaciones de «Mirá»: una idea corta con algo para tocar. */
export const looks: Record<LookId, ComponentType> = {
  binario: BinaryLook,
  saltos: JumpLook,
  pila: StackLook,
  es: PortLook,
  interrupciones: InterruptLook,
};
