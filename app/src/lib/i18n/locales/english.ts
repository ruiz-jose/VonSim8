import { IOAddress, IOAddressLike, MemoryAddress } from "@vonsim/common/address";
import type { BaseLocale } from "@vonsim/common/i18n";
import dedent from "dedent";

const maxAddress = MemoryAddress.from(MemoryAddress.MAX_ADDRESS).toString();

export const english = {
  generics: {
    clean: "Clean",
    "io-register": (name: string, address: IOAddressLike) =>
      `${name} register (${IOAddress.format(address)})`,
    "byte-representation": {
      hex: "Hexadecimal",
      bin: "Binary",
      uint: "Unsigned integer",
      int: "Signed integer",
      "safe-ascii": "ASCII",
    },
  },

  update: {
    "update-available": "There's a new version available!",
    "new-version-available": "There's a new version available in the repository.",
    "local-update": "A new local version has been detected.",
    reload: "Update",
  },

  messages: {
    "assemble-error": "Assemble error. Fix the errors and try again.",
    "assemble-error-line": (line: number) => `Error on line ${line}`,
    "go-to-line": "Go to line",
    "invalid-action": "Invalid action.",
    "keyboard-input-required": "The program is waiting for a key",
    "keyboard-input-description": "Pick a key.",
  },

  editor: {
    lintSummary: (n: number) =>
      n === 0 ? "Ready to compile" : n === 1 ? "There's an error" : `There're ${n} errors`,
    files: {
      unsupported: "Your browser doesn't support the FileSystem API",
      "no-file": "No file open",
      open: "Open file",
      unsaved: "There are unsaved changes, do you want to discard them?",
      "open-error": "Error opening file",
      save: "Save file",
      "save-as": "Save file as",
      "save-error": "Error saving file",
    },
    routineNotice: ({ kind, address }: { kind: "keyboard" | "screen"; address: string }) =>
      `Running the ${kind} routine (${address})`,
    example: dedent`
      ; Welcome to VonSim 8!
      ; This example adds two variables: z = x + y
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
      start: "Start",
      continue: "Continue",
      running: "Running...",
      run: {
        "cycle-change": "Cycle",
        "cycle-change-hint": "Run one step of the instruction cycle",
        "end-of-phase": "Phase",
        "end-of-phase-hint": "Run to the end of the current phase: fetch or execute",
        "end-of-instruction": "Instruction",
        "end-of-instruction-hint": "Run one whole instruction",
        infinity: "End",
        "infinity-hint": "Run to the end of the program",
      },
      stop: "Stop",
      reset: "Reset",
      "reset-hint": "Stop the program and go back to the start",
      pause: "Pause",
      "space-key": "Space",
      "step-back": "Back",
      "next-step": "Next step",
      "start-over": "Start over",
      "previous-step": "Back",
      "step-back-hint": "Go back to the previous step to watch it again",
    },
    status: {
      running: "Running",
      paused: "Paused",
      stopped: "Stopped",
    },
    learn: "Learn",
    "learn-hint": "Learning center and help",
    tabs: {
      editor: "Editor",
      computer: "Run",
      settings: "Settings",
      steps: "Step by step",
      diagram: "Diagram",
    },
    zoom: {
      in: "Zoom in",
      out: "Zoom out",
      fit: "Fit to view",
    },
    view: {
      label: "Part to show",
      all: "All",
      cpu: "CPU",
      memory: "Memory",
      devices: "I/O",
      fullscreen: "Full screen",
      "exit-fullscreen": "Exit full screen",
      rotate: "Rotate your phone to see it larger",
    },
  },

  computer: {
    cpu: {
      name: "CPU",
      register: (register: string) => `${register} register`,
      "control-unit": "Control unit",
      decoder: "Decoder",
      stats: "CPU statistics",
      "instruction-cycle": "Ciclo de instrucción",
      status: {
        fetching: "Fetching instruction...",
        "fetching-operands": "Fetching operands...",
        "fetching-operands-completed": "Operands fetched",
        executing: "Executing...",
        writeback: "Saving results...",
        interrupt: "Handling interrupt...",
        stopped: "Stopped",
        "stopped-error": "Error",
        "waiting-for-input": "Waiting for input...",
        int6: "Running INT 6...",
        int7: "Running INT 7...",
      },
    },

    memory: {
      name: "Memory",
      cell: (address: any) => `Cell ${MemoryAddress.format(address)}`,
      "fix-address": "Fix address",
      "unfix-address": "Unfix address",
      "address-must-be-integer": "Start address must be an hexadecimal integer.",
      "address-out-of-range": `Start address must be less or equal to ${maxAddress}.`,
      "address-increment": "Increment address (Page Up)",
      "address-decrement": "Decrement address (Page Down)",
    },

    "chip-select": {
      name: "Chip select",
      mem: "mem",
      pic: "pic",
      timer: "timer",
      pio: "pio",
      handshake: "handshake",
      trafficLight: "traffic light",
      sevenSegment: "display",
      screen: "screen",
      keyboard: "keyboard",
      pixelDisplay: "pixels",
      dma: "dma",
      target: {
        mem: "Memory",
        pic: "PIC",
        pio: "PIO",
        timer: "Timer",
        handshake: "Handshake",
        trafficLight: "Traffic light",
        sevenSegment: "Display",
        screen: "Screen",
        keyboard: "Keyboard",
        pixelDisplay: "Pixels",
        dma: "DMA",
      },
    },

    bus: {
      "read-memory": "READ MEMORY",
      "write-memory": "WRITE MEMORY",
    },

    keyboard: "Keyboard",
    "keyboard-popup": {
      idle: "It opens by itself when the CPU reads the port (with INT 6 or IN).",
      "port-idle": "The key stays in the port until the CPU reads it with IN.",
      port: ({ address }: { address: string }) => `port ${address}`,
      waiting: "Waiting for a key…",
      "last-key": "Last key:",
      destination: ({ address, label }: { address: string; label: string | null }) =>
        `It will be stored in ${label ? `${label} (${address})` : `address ${address}`}, where BL points.`,
      "own-keyboard": "You can also use your own keyboard.",
      ascii: "ASCII code",
      show: "Show",
      hide: "Hide",
    },
    leds: {
      name: "LEDs",
      hint: "A 1 turns the light on",
      on: (n: number) => `Light ${n}: on`,
      off: (n: number) => `Light ${n}: off`,
    },
    printer: {
      name: "Printer",
      buffer: "Buffer (waiting)",
      used: ([n, size]: [n: number, size: number]) => `${n} of ${size}`,
      empty: "What the program prints comes out here.",
      speed: (ms: number) => `1 character = ${ms / 1000} s`,
      status: {
        idle: "Waiting for a character",
        printing: (char: string) => `Printing “${char}”`,
        full: "Buffer full: no room left",
      },
      wires: {
        data: "the character",
        strobe: "one is coming",
        "busy-on": "= 1 wait",
        "busy-off": "= 0 there is room",
      },
    },
    screen: "Screen",
    "screen-characters": (n: number) => (n === 1 ? "1 character" : `${n} characters`),
    "screen-empty": "What the program writes with INT 7 or OUT shows up here.",
    "screen-video-memory": "Video memory",
    switches: {
      name: "Switches",
      hint: "Tap one: up is 1, down is 0",
      switch: (n: number) => `Switch ${n}`,
    },

    handshake: {
      name: "Handshake",
      subtitle: "Links the CPU and the printer",
      char: "character",
      "no-char": "no character",
      "bit7-on": "alerts on IRQ2",
      "bit7-off": "no interrupts",
      strobe: "strobe (auto)",
      "busy-on": "busy: wait",
      "busy-off": "busy: has room",
      status: {
        ready: "Free: send a character to 40h",
        busy: "Busy: buffer full, wait",
        interrupt: "There is room: alerts on IRQ2",
      },
    },
    pic: "PIC",
    pio: {
      name: "PIO",
      subtitle: "Connects the CPU to the switches and lights",
      "bit-input": (n: number) => `Bit ${n}: input (set to 1)`,
      "bit-output": (n: number) => `Bit ${n}: output (set to 0)`,
      "status-A": (n: number) =>
        n === 8
          ? "All 8 switches come in"
          : n === 0
            ? "Switches don't come in: CA is 0"
            : `${n} of 8 switches come in`,
      "status-B": (n: number) =>
        n === 8
          ? "All 8 bits go to the lights"
          : n === 0
            ? "Nothing goes out: CB is FFh"
            : `${n} of 8 bits go out`,
      wires: { switches: "into PA", leds: "out of PB" },
    },
    timer: "Timer",
    "timer-tick": (ms: number) => `1 tick = ${ms / 1000} s`,
    "timer-count": (n: number) => `now at ${n}`,
    "timer-goal": (n: number) => `alerts at ${n}`,
    "timer-status": {
      idle: "Load COMP with OUT first",
      counting: (n: number) => (n === 1 ? "1 tick to go" : `${n} ticks to go`),
      equal: "CONT reached COMP",
      passed: "Past COMP: goes on to FFh",
      request: "Time's up! Signals IRQ0",
    },
    "traffic-light": { name: "Traffic light", red: "Red", yellow: "Yellow", green: "Green" },
    "seven-segment": { name: "7-segment display" },
    "pixel-display": { name: "Pixel display" },
    dma: { name: "DMA", subtitle: "Direct memory access" },
  },

  settings: {
    title: "Settings",

    sections: {
      display: {
        label: "What to show",
        description: "Instruction cycle, stack, bus values, statistics and flags",
      },
      devices: {
        label: "Devices",
        description: "Keyboard, screen, lights, printer, PIC, timer and DMA",
      },
      advanced: {
        label: "More options",
        description: "MASM or NASM syntax, image filters and reset",
      },
    },

    instructionCycle: {
      label: "Instruction Cycle",
    },

    stackPanel: {
      label: "Stack panel",
      description: "Shows the stack, top first, when the program uses it.",
    },

    picJourney: {
      label: "Interrupt step by step",
      description: "With the PIC, shows each step of a hardware interrupt.",
    },

    busValues: {
      label: "Values on buses",
      description: "Shows the value travelling along the bus in each animation.",
    },

    syntax: {
      label: "Assembly syntax",
      description:
        'To read a value, MASM uses "MOV AL, x" and NASM "MOV AL, [x]". When you switch, your program is converted automatically.',
      stopFirst: "Stop the execution to change it.",
      converted: (name: string) => `Now using ${name} syntax`,
      "converted-description": "The program in the editor is already converted.",
    },

    explainLines: {
      label: "Explain this line",
      description:
        "Hovering or tapping an instruction in the editor shows what it does, what it changes and an example.",
    },

    statsCPU: {
      label: "CPU statistics",
      description:
        "Shows how many cycles each instruction takes, the average (CPI) and the program time.",
    },

    flags: {
      label: "Flags",
      description: "Select which flags to display in the ALU.",
    },

    language: {
      label: "Language",
    },

    editorFontSize: {
      label: "Editor font size",
      increase: "Increase font size",
      decrease: "Decrease font size",
    },

    dataOnLoad: {
      label: "Data on load",
      description: "What to do with the memory when loading a new program.",

      randomize: "Randomize",
      clean: "Empty",
      unchanged: "Unchanged",
    },

    devices: {
      label: "Devices",
      description:
        "The simulator only shows the ones your program uses. Turn on a switch to keep another one always visible.",
      stopFirst: "Stop the execution to change them.",
      used: "Used by your program",
      alwaysShow: (name: string) => `${name}: always show`,
      needsPIC: "needs the PIC",
      groups: {
        text: "Text input and output",
        lights: "Lights and drawings",
        modules: "Connected through a module",
        interrupts: "Interrupts and data copy",
      },
      names: {
        keyboard: "Keyboard",
        screen: "Screen",
        trafficLight: "Traffic light",
        sevenSegment: "7-segment display",
        pixelDisplay: "Pixel display",
        switchesAndLeds: "Switches and lights",
        printer: "Printer",
        pic: "PIC",
        timer: "Timer and clock",
        dma: "DMA",
      },
    },

    theme: {
      label: "Light mode",
      description: "White background, good for projectors or bright rooms.",
      toLight: "Switch to light mode",
      toDark: "Switch to dark mode",
    },

    animations: {
      label: "Animations",
      description: ["Enabling animations."].join(" "),
    },

    speeds: {
      executionUnit: "Simulation speed",
      clockSpeed: "Clock speed",
      printerSpeed: "Printer speed",
    },

    filters: {
      label: "Filters",
      description: "Filters applied to the page. Useful when you're using a projector.",
      revert: "Revert to default filters",
      brightness: "Brightness",
      contrast: "Contrast",
      invert: "Invert",
      saturation: "Saturation",
    },

    reset: "Reset settings",
  },

  footer: {
    documentation: "Documentation",
    shortcuts: "Keyboard shortcuts",
    copyright: "UNLP · UNER",
    changelog: "See what's new in this version",
    source: "Source code on GitHub",

    issue: {
      report: "Report an issue",
      body: (settings: any, program: string) => dedent`
        <!-- Please describe the problem you are having in as much detail as possible. -->
        <!-- Most importantly, add the steps to reproduce the problem. -->

        <details>
          <summary>Debug info (PLEASE, DO NOT DELETE)</summary>

          **Version**: [${__COMMIT_HASH__}](https://github.com/ruiz-jose/VonSim8/commit/${__COMMIT_HASH__})

          #### Program

          \`\`\`asm
          ${program
            .split("\n")
            .map(line => line.trim())
            .join("\n")}
          \`\`\`

          #### Settings

          \`\`\`json
          ${JSON.stringify(settings, null, 2)}
          \`\`\`
          
        </details>
      `,
    },
  },
} satisfies BaseLocale;
