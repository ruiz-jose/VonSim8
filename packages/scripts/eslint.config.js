import { vonsim } from "eslint-config-vonsim";
import globals from "globals";

const config = [
  ...vonsim(new URL(".gitignore", import.meta.url)),
  { languageOptions: { globals: globals.node } },
];

export default config;
