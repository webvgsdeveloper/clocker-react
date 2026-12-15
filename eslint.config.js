import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

const reactRules = {
  ...react.configs.recommended.rules,
  ...react.configs["jsx-runtime"].rules,
  ...reactHooks.configs.recommended.rules,
  "react/prop-types": "off",
  "react/display-name": "off",
  "react/no-unescaped-entities": "off",
  "react/jsx-no-target-blank": "off",
  "react-refresh/only-export-components": [
    "warn",
    { allowConstantExport: true },
  ],
};

const sharedLanguageOptions = {
  ecmaVersion: 2020,
  globals: globals.browser,
  parserOptions: {
    ecmaVersion: "latest",
    ecmaFeatures: { jsx: true },
    sourceType: "module",
  },
};

export default tseslint.config(
  { ignores: ["dist"] },

  // JavaScript / JSX (legacy, durante la migración incremental)
  {
    files: ["**/*.{js,jsx}"],
    extends: [js.configs.recommended],
    languageOptions: sharedLanguageOptions,
    settings: { react: { version: "18.3" } },
    plugins: { react, "react-hooks": reactHooks, "react-refresh": reactRefresh },
    rules: {
      ...reactRules,
      "no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },

  // TypeScript / TSX
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: sharedLanguageOptions,
    settings: { react: { version: "18.3" } },
    plugins: { react, "react-hooks": reactHooks, "react-refresh": reactRefresh },
    rules: {
      ...reactRules,
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      // Fase 6 completada: todos los `any` fueron tipados (payloads de socket,
      // reducers de clave dinámica con filas tipadas, respuestas de API con
      // DTOs). La regla queda en "error" para impedir que vuelvan a entrar.
      "@typescript-eslint/no-explicit-any": "error",
    },
  },

  // Archivos de configuración raíz (entorno Node)
  {
    files: ["*.config.{js,ts}"],
    languageOptions: { globals: globals.node },
  },

  // Contextos: permiten exports que no son componentes
  {
    files: ["src/contexts/**/*.{js,jsx,ts,tsx}"],
    rules: { "react-refresh/only-export-components": "off" },
  },
);
