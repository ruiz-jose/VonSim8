import { vonsim } from "eslint-config-vonsim";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import tailwind from "eslint-plugin-tailwindcss";

const config = [
  ...vonsim(new URL(".gitignore", import.meta.url)),
  react.configs.flat.recommended,
  reactHooks.configs["recommended-latest"],
  ...tailwind.configs["flat/recommended"],
  {
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    settings: {
      react: { version: "detect" },
      // https://github.com/francoismassart/eslint-plugin-tailwindcss#optional-shared-settings
      tailwindcss: {
        callees: ["clsx"],
        config: "./tailwind.config.ts",
      },
    },
    rules: {
      "react/no-unknown-property": "off",
      "react/prop-types": "off",
      "react/react-in-jsx-scope": "off",
      "tailwindcss/no-custom-classname": [
        "error",
        {
          whitelist: ["text-mantis-\\d{1,3}", "icon-\\[lucide--settings\\]", "bg-mantis-\\d{1,3}"],
        },
      ],
    },
  },
];

export default config;
