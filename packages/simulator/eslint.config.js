import { vonsim } from "eslint-config-vonsim";

const config = vonsim(new URL(".gitignore", import.meta.url));

export default config;
