import type { Language } from "@vonsim/common/i18n";

export const layouts = {
  en: [
    "` 1 2 3 4 5 6 7 8 9 0 - = {bksp}",
    "{tab} q w e r t y u i o p [ ] \\",
    "{lock} a s d f g h j k l ; ' {enter}",
    "{shiftleft} z x c v b n m , . / {shiftright}",
    "{space}",
  ],
  "en-shift": [
    "~ ! @ # $ % ^ & * ( ) _ + {bksp}",
    "{tab} Q W E R T Y U I O P { } |",
    '{lock} A S D F G H J K L : " {enter}',
    "{shiftleft} Z X C V B N M < > ? {shiftright}",
    "{space}",
  ],
  es: [
    "\u007c 1 2 3 4 5 6 7 8 9 0 ' \u00bf {bksp}",
    "{tab} q w e r t y u i o p \u0301 +",
    "{lock} a s d f g h j k l \u00f1 \u007b \u007d {enter}",
    "{shiftleft} < z x c v b n m , . - {shiftright}",
    "{space}",
  ],
  "es-shift": [
    '\u00b0 ! " # $ % & / ( ) = ? \u00a1 {bksp}',
    "{tab} Q W E R T Y U I O P \u0308 *",
    "{lock} A S D F G H J K L \u00d1 \u005b \u005d {enter}",
    "{shiftleft} > Z X C V B N M ; : _ {shiftright}",
    "{space}",
  ],
  "es-accent": [
    "\u007c 1 2 3 4 5 6 7 8 9 0 ' \u00bf {bksp}",
    "{tab} q w é r t y ú í ó p \u0301 +",
    "{lock} á s d f g h j k l \u00f1 \u007b \u007d {enter}",
    "{shiftleft} < z x c v b n m , . - {shiftright}",
    "{space}",
  ],
  "es-accent-shift": [
    '\u00b0 ! " # $ % & / ( ) = ? \u00a1 {bksp}',
    "{tab} Q W É R T Y Ú Í Ó P \u0308 *",
    "{lock} Á S D F G H J K L \u00d1 \u005b \u005d {enter}",
    "{shiftleft} > Z X C V B N M ; : _ {shiftright}",
    "{space}",
  ],
  "es-diaeresis-default": [
    "\u007c 1 2 3 4 5 6 7 8 9 0 ' \u00bf {bksp}",
    "{tab} q w e r t y ü i o p \u0301 +",
    "{lock} a s d f g h j k l \u00f1 \u007b \u007d {enter}",
    "{shiftleft} < z x c v b n m , . - {shiftright}",
    "{space}",
  ],
  "es-diaeresis-shift": [
    '\u00b0 ! " # $ % & / ( ) = ? \u00a1 {bksp}',
    "{tab} Q W E R T Y Ü I O P \u0308 *",
    "{lock} A S D F G H J K L \u00d1 \u005b \u005d {enter}",
    "{shiftleft} > Z X C V B N M ; : _ {shiftright}",
    "{space}",
  ],

  // Versión compacta para pantallas angostas: menos teclas por fila, más grandes.
  // Los símbolos y las vocales acentuadas van en una capa aparte.
  "compact-en": [
    "1 2 3 4 5 6 7 8 9 0",
    "q w e r t y u i o p",
    "a s d f g h j k l",
    "{shiftleft} z x c v b n m {bksp}",
    "{symbols} {space} {enter}",
  ],
  "compact-en-shift": [
    "1 2 3 4 5 6 7 8 9 0",
    "Q W E R T Y U I O P",
    "A S D F G H J K L",
    "{shiftleft} Z X C V B N M {bksp}",
    "{symbols} {space} {enter}",
  ],
  "compact-es": [
    "1 2 3 4 5 6 7 8 9 0",
    "q w e r t y u i o p",
    "a s d f g h j k l \u00f1",
    "{shiftleft} z x c v b n m {bksp}",
    "{symbols} {space} {enter}",
  ],
  "compact-es-shift": [
    "1 2 3 4 5 6 7 8 9 0",
    "Q W E R T Y U I O P",
    "A S D F G H J K L \u00d1",
    "{shiftleft} Z X C V B N M {bksp}",
    "{symbols} {space} {enter}",
  ],
  "compact-symbols": [
    "1 2 3 4 5 6 7 8 9 0",
    "+ - * / = < > ( ) %",
    ". , ; : ! ? \u00a1 \u00bf ' \"",
    "\u00e1 \u00e9 \u00ed \u00f3 \u00fa \u00fc # $ & {bksp}",
    "{symbols} {space} {enter}",
  ],
};

export const displays = {
  en: {
    "{bksp}": "Backspace ⌫",
    "{enter}": "Enter ↵",
    "{shiftleft}": "Shift ⇧",
    "{shiftright}": "Shift ⇧",
    "{tab}": "Tab ⇥",
    "{lock}": "Caps Lock ⇪",
    "{space}": "Space",
  },
  es: {
    "{bksp}": "⌫",
    "{enter}": "Intro ↵",
    "{shiftleft}": "Shift ⇧",
    "{shiftright}": "Shift ⇧",
    "{tab}": "Tab ⇥",
    "{lock}": "Bloq Mayús ⇪",
    "{space}": "Espacio",
  },
} satisfies Record<Language, Record<string, string>>;
