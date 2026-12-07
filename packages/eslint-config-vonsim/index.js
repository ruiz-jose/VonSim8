// Configuración de ESLint compartida por los paquetes (formato "flat config" de ESLint 9)
import { fileURLToPath } from "node:url";

import { includeIgnoreFile } from "@eslint/compat";
import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import importPlugin from "eslint-plugin-import";
import regexp from "eslint-plugin-regexp";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import globals from "globals";
import tseslint from "typescript-eslint";

/** @type {import("eslint").Linter.Config[]} */
export const base = [
  // Reportes de cobertura generados (algunos paquetes los guardan en el repo)
  { ignores: ["**/coverage/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...tseslint.configs.stylistic,
  regexp.configs["flat/recommended"],
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.browser,
    },
    plugins: {
      import: importPlugin,
      "simple-import-sort": simpleImportSort,
    },
    rules: {
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/no-explicit-any": "off",
      // Como en ESLint 8: no exigir usar la variable de un catch
      "@typescript-eslint/no-unused-vars": ["error", { caughtErrors: "none" }],
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "import/first": "error",
      "import/newline-after-import": "error",
      "import/no-anonymous-default-export": "warn",
      "import/no-duplicates": "error",
      "simple-import-sort/exports": "error",
      "simple-import-sort/imports": "error",
    },
  },
  {
    files: ["test/**/*.{js,ts,tsx}"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["**/*.cjs"],
    languageOptions: { sourceType: "commonjs", globals: { ...globals.node, ...globals.commonjs } },
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  prettier,
];

/**
 * Configuración para un paquete: la base más los archivos que ignora su
 * .gitignore (lo que antes hacía `eslint --ignore-path .gitignore`).
 * @param {string | URL} gitignore Ruta o URL del .gitignore del paquete.
 */
export function vonsim(gitignore) {
  const path = gitignore instanceof URL ? fileURLToPath(gitignore) : gitignore;
  return [includeIgnoreFile(path), ...base];
}

export default base;
