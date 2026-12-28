import { IOAddress, MemoryAddress } from "@vonsim/common/address";
import dedent from "dedent";

import type { Locale } from "..";

const maxAddress = MemoryAddress.from(MemoryAddress.MAX_ADDRESS).toString();

export const spanish: Locale = {
  generics: {
    clean: "Limpiar",
    "io-register": (name: string, address: any) =>
      `Registro ${name} (${IOAddress.format(address)})`,
    "byte-representation": {
      hex: "Hexadecimal",
      bin: "Binario",
      uint: "Entero sin signo",
      int: "Entero con signo",
      "safe-ascii": "ASCII",
    },
  },

  update: {
    "update-available": "¡Hay una nueva versión disponible!",
    "new-version-available": "Hay una nueva versión disponible en el repositorio.",
    "local-update": "Se ha detectado una nueva versión local.",
    reload: "Actualizar",
  },

  messages: {
    "assemble-error": "Hay un error en el programa. Corregilo y volvé a ejecutar.",
    "assemble-error-line": (line: number) => `Error en la línea ${line}`,
    "go-to-line": "Ir a la línea",
    "invalid-action": "Acción inválida.",
    "keyboard-input-required": "El programa espera una tecla",
    "keyboard-input-description": "Elegí una tecla.",
  },

  editor: {
    lintSummary: (n: number) =>
      n === 0 ? "Listo para compilar" : n === 1 ? "Hay un error" : `Hay ${n} errores`,
    files: {
      unsupported: "Tu navegador no soporta la “FileSystem API”",
      "no-file": "No hay ningún archivo abierto",
      open: "Abrir",
      unsaved: "Hay cambios sin guardar, ¿desea descartarlos?",
      "open-error": "Error al abrir el archivo",
      save: "Guardar",
      "save-as": "Guardar como",
      "save-error": "Error al guardar el archivo",
    },
    routineNotice: ({ kind, address }: { kind: "keyboard" | "screen"; address: string }) =>
      `Ejecutando rutina de ${kind === "keyboard" ? "teclado" : "pantalla"} (${address})`,
    example: dedent`
      ; ¡Bienvenido a VonSim 8!
      ; Este es un ejemplo de código que suma dos variables z = x + y      
        x  db 3
        y  db 2
        z  db 0
        mov al, x
        add al, y
        mov z, al
        hlt
    `,
  },

  control: {
    action: {
      start: "Iniciar",
      continue: "Continuar",
      running: "Ejecutando...",
      run: {
        "cycle-change": "Ciclo",
        "cycle-change-hint": "Avanza un paso del ciclo de instrucción",
        "end-of-phase": "Fase",
        "end-of-phase-hint": "Avanza hasta el final de la fase actual: búsqueda o ejecución",
        "end-of-instruction": "Instrucción",
        "end-of-instruction-hint": "Ejecuta una instrucción completa",
        infinity: "Final",
        "infinity-hint": "Ejecuta hasta el final del programa",
      },
      stop: "Detener",
      reset: "Reiniciar",
      "reset-hint": "Detiene el programa y vuelve al principio",
      pause: "Pausar",
      "space-key": "Espacio",
      "step-back": "Retroceder",
      "next-step": "Siguiente paso",
      "start-over": "Empezar de nuevo",
      "previous-step": "Atrás",
      "step-back-hint": "Volver al paso anterior para verlo de nuevo",
    },
    status: {
      running: "Ejecutando",
      paused: "Pausado",
      stopped: "Detenido",
    },
    learn: "Aprender",
    "learn-hint": "Aprender: los temas paso a paso y la ayuda",
    tabs: {
      editor: "Editor",
      computer: "Ejecutar",
      settings: "Configuración",
      steps: "Paso a paso",
      diagram: "Diagrama",
    },
    zoom: {
      in: "Acercar",
      out: "Alejar",
      fit: "Ajustar a la vista",
    },
    view: {
      label: "Qué parte ver",
      all: "Todo",
      cpu: "CPU",
      memory: "Memoria",
      devices: "E/S",
      fullscreen: "Pantalla completa",
      "exit-fullscreen": "Salir de pantalla completa",
      rotate: "Girá el celular para verlo más grande",
    },
  },

  computer: {
    cpu: {
      name: "CPU",
      register: (register: string) => `Registro ${register}`,
      "control-unit": "Unidad de control",
      decoder: "Decodificador",
      stats: "Estadísticas de la CPU",
      "instruction-cycle": "Ciclo de instrucción",
      status: {
        fetching: "Buscando instrucción...",
        "fetching-operands": "Leyendo operandos...",
        "fetching-operands-completed": "Operandos obtenidos",
        executing: "Ejecutando...",
        writeback: "Escribiendo resultados...",
        interrupt: "Manejando interrupción...",
        stopped: "Detenido",
        "stopped-error": "Error",
        "waiting-for-input": "Esperando tecla...",
        int6: "Ejecutando INT 6...",
        int7: "Ejecutando INT 7...",
      },
    },

    memory: {
      name: "Memoria",
      cell: (address: any) => `Celda ${MemoryAddress.format(address)}`,
      "fix-address": "Fijar dirección",
      "unfix-address": "Desfijar dirección",
      "address-must-be-integer": "El valor de inicio debe ser un número entero hexadecimal.",
      "address-out-of-range": `El valor de inicio debe ser menor o igual a ${maxAddress}.`,
      "address-increment": "Incrementar dirección (Page Up)",
      "address-decrement": "Decrementar dirección (Page Down)",
    },

    "chip-select": {
      name: "Chip select",
      mem: "mem",
      pic: "pic",
      timer: "timer",
      pio: "pio",
      handshake: "handshake",
      trafficLight: "semáforo",
      sevenSegment: "display",
      screen: "pantalla",
      keyboard: "teclado",
      pixelDisplay: "píxeles",
      dma: "dma",
      target: {
        mem: "Memoria",
        pic: "PIC",
        pio: "PIO",
        timer: "Timer",
        handshake: "Handshake",
        trafficLight: "Semáforo",
        sevenSegment: "Display",
        screen: "Pantalla",
        keyboard: "Teclado",
        pixelDisplay: "Píxeles",
        dma: "DMA",
      },
    },

    bus: {
      "read-memory": "LEER MEMORIA",
      "write-memory": "ESCRIBIR MEMORIA",
    },

    keyboard: "Teclado",
    "keyboard-popup": {
      idle: "Se abre solo cuando la CPU lee el puerto (con INT 6 o IN).",
      "port-idle": "La tecla queda en el puerto hasta que la CPU la lea con IN.",
      port: ({ address }: { address: string }) => `puerto ${address}`,
      waiting: "Esperando una tecla…",
      "last-key": "Última tecla:",
      destination: ({ address, label }: { address: string; label: string | null }) =>
        `Se guarda en ${label ? `${label} (${address})` : `la dirección ${address}`}, donde apunta BL.`,
      "own-keyboard": "También podés usar tu propio teclado.",
      ascii: "código ASCII",
      show: "Mostrar",
      hide: "Ocultar",
    },
    leds: {
      name: "Luces LED",
      hint: "Se prende la que recibe un 1",
      on: (n: number) => `Luz ${n}: prendida`,
      off: (n: number) => `Luz ${n}: apagada`,
    },
    printer: {
      name: "Impresora",
      buffer: "Buffer (esperan turno)",
      used: ([n, size]: [n: number, size: number]) => `${n} de ${size}`,
      empty: "Acá sale lo que imprime el programa.",
      speed: (ms: number) => `1 carácter = ${String(ms / 1000).replace(".", ",")} s`,
      status: {
        idle: "Espera un carácter",
        printing: (char: string) => `Imprime «${char}»`,
        full: "Buffer lleno: no entra otro",
      },
      wires: {
        data: "el carácter",
        strobe: "avisa que va uno",
        "busy-on": "= 1 esperá",
        "busy-off": "= 0 hay lugar",
      },
    },
    screen: "Pantalla",
    "screen-characters": (n: number) => (n === 1 ? "1 carácter" : `${n} caracteres`),
    "screen-empty": "Acá se ve lo que el programa escribe con INT 7 u OUT.",
    "screen-video-memory": "Memoria de video",
    switches: {
      name: "Llaves",
      hint: "Tocá una: arriba 1, abajo 0",
      switch: (n: number) => `Llave ${n}`,
    },

    handshake: {
      name: "Handshake",
      subtitle: "Une la CPU con la impresora",
      char: "carácter",
      "no-char": "sin carácter",
      "bit7-on": "avisa por IRQ2",
      "bit7-off": "no interrumpe",
      strobe: "strobe (auto)",
      "busy-on": "busy: esperá",
      "busy-off": "busy: hay lugar",
      status: {
        ready: "Libre: mandá un carácter a 40h",
        busy: "Ocupado: buffer lleno, esperá",
        interrupt: "Hay lugar: avisa por IRQ2",
      },
    },
    pic: "PIC",
    pio: {
      name: "PIO",
      subtitle: "Une la CPU con las llaves y las luces",
      "bit-input": (n: number) => `Bit ${n}: entrada (configurado en 1)`,
      "bit-output": (n: number) => `Bit ${n}: salida (configurado en 0)`,
      "status-A": (n: number) =>
        n === 8
          ? "Entran las 8 llaves"
          : n === 0
            ? "Las llaves no entran: CA en 0"
            : `Entran ${n} de las 8 llaves`,
      "status-B": (n: number) =>
        n === 8
          ? "Los 8 bits salen a las luces"
          : n === 0
            ? "No sale nada: CB en FFh"
            : `Salen ${n} de los 8 bits`,
      wires: { switches: "entran a PA", leds: "salen de PB" },
    },
    timer: "Timer",
    "timer-tick": (ms: number) => `1 tic = ${String(ms / 1000).replace(".", ",")} s`,
    "timer-count": (n: number) => `va por ${n}`,
    "timer-goal": (n: number) => `avisa en ${n}`,
    "timer-status": {
      idle: "Falta cargar COMP con OUT",
      counting: (n: number) =>
        n === 1 ? "Falta 1 tic para avisar" : `Faltan ${n} tics para avisar`,
      equal: "CONT llegó a COMP",
      passed: "Pasó COMP: sigue hasta FFh",
      request: "¡Llegó! Avisa por IRQ0",
    },
    "traffic-light": { name: "Semáforo", red: "Rojo", yellow: "Amarillo", green: "Verde" },
    "seven-segment": { name: "Display 7 segmentos" },
    "pixel-display": { name: "Pantalla de píxeles" },
    dma: { name: "DMA", subtitle: "Acceso directo a memoria" },
  },

  settings: {
    title: "Configuración",

    sections: {
      display: {
        label: "Qué se muestra",
        description: "Ciclo de instrucción, pila, valores en los buses, estadísticas y banderas",
      },
      devices: {
        label: "Dispositivos",
        description: "Teclado, pantalla, luces, impresora, PIC, timer y DMA",
      },
      advanced: {
        label: "Más opciones",
        description: "Sintaxis MASM o NASM, filtros de imagen y restablecer",
      },
    },

    instructionCycle: {
      label: "Ciclo de Instrucción",
    },

    stackPanel: {
      label: "Panel Pila",
      description: "Muestra la pila con el tope arriba cuando el programa la usa.",
    },

    picJourney: {
      label: "Interrupción paso a paso",
      description: "Con el PIC, muestra cada paso de una interrupción por hardware.",
    },

    busValues: {
      label: "Valores en los buses",
      description: "Muestra el dato que viaja por el bus en cada animación.",
    },

    syntax: {
      label: "Sintaxis del ensamblador",
      description:
        "Para leer un dato, MASM usa «MOV AL, x» y NASM «MOV AL, [x]». Al cambiar, tu programa se convierte solo.",
      stopFirst: "Detené la ejecución para poder cambiarla.",
      converted: (name: string) => `Ahora usás la sintaxis ${name}`,
      "converted-description": "El programa del editor ya está convertido.",
    },

    explainLines: {
      label: "Explicame esta línea",
      description:
        "Al pasar el mouse sobre una instrucción del editor (en el celular, con la tecla ?), muestra qué hace, qué cambia y un ejemplo.",
    },

    statsCPU: {
      label: "Estadísticas de la CPU",
      description:
        "Muestra cuántos ciclos usa cada instrucción, el promedio (CPI) y el tiempo del programa.",
    },

    flags: {
      label: "Banderas",
      description: "Selecciona qué banderas mostrar en la ALU.",
    },

    language: {
      label: "Idioma",
    },

    editorFontSize: {
      label: "Tamaño de fuente del editor",
      increase: "Aumentar",
      decrease: "Disminuir",
    },

    dataOnLoad: {
      label: "Memoria al cargar",
      description: "Qué hacer con la memoria al cargar un nuevo programa.",

      randomize: "Aleatoria",
      clean: "Vaciar",
      unchanged: "Reusar",
    },

    devices: {
      label: "Dispositivos",
      description:
        "El simulador muestra solo los que usa tu programa. Prendé un interruptor para dejar otro siempre a la vista.",
      stopFirst: "Detené la ejecución para poder cambiarlos.",
      used: "Lo usa tu programa",
      alwaysShow: (name: string) => `${name}: dejar siempre a la vista`,
      needsPIC: "necesita el PIC",
      groups: {
        text: "Entrada y salida de texto",
        lights: "Luces y dibujos",
        modules: "Conectados con un módulo",
        interrupts: "Interrupciones y copia de datos",
      },
      names: {
        keyboard: "Teclado",
        screen: "Pantalla",
        trafficLight: "Semáforo",
        sevenSegment: "Display de 7 segmentos",
        pixelDisplay: "Pantalla de píxeles",
        switchesAndLeds: "Llaves y luces",
        printer: "Impresora",
        pic: "PIC",
        timer: "Timer y reloj",
        dma: "DMA",
      },
    },

    theme: {
      label: "Modo claro",
      description: "Fondo blanco, ideal para el proyector o una sala con mucha luz.",
      toLight: "Pasar a modo claro",
      toDark: "Pasar a modo oscuro",
    },

    animations: {
      label: "Animaciones",
      description: ["Habilitación de animaciones."].join(" "),
    },

    speeds: {
      executionUnit: "Velocidad de simulación",
      clockSpeed: "Velocidad del reloj",
      printerSpeed: "Velocidad de impresión",
    },

    filters: {
      label: "Filtros",
      description: "Filtros aplicados a la página. Útil cuando se usa un proyector.",
      revert: "Revertir a los valores por defecto",
      brightness: "Brillo",
      contrast: "Contraste",
      invert: "Invertir",
      saturation: "Saturación",
    },

    reset: "Restablecer configuración",
  },

  footer: {
    documentation: "Documentación",
    shortcuts: "Atajos de teclado",
    copyright: "UNLP · UNER",
    changelog: "Ver las novedades de esta versión",
    source: "Código fuente en GitHub",

    issue: {
      report: "Reportar un error",
      body: (settings: any, program: string) => dedent`
        <!-- Por favor, describa el problema que está teniendo en la mayor cantidad de detalle posible. -->
        <!-- Por sobre todo, agregue los pasos para reproducir el problema. -->

        <details>
          <summary>Información extra (POR FAVOR, NO BORRAR)</summary>

          **Versión**: [${__COMMIT_HASH__}](https://github.com/ruiz-jose/VonSim8/commit/${__COMMIT_HASH__})

          #### Programa

          \`\`\`asm
          ${program
            .split("\n")
            .map(line => line.trim())
            .join("\n")}
          \`\`\`

          #### Configuración

          \`\`\`json
          ${JSON.stringify(settings, null, 2)}
          \`\`\`
          
        </details>
      `,
    },
  },
};
