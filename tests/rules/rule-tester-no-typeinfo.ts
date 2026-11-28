import parser from "@typescript-eslint/parser";
import { RuleTester } from "eslint";

/**
 * RuleTester without typescript-eslint parser services.
 * Simulates environments (e.g. oxlint JS plugin runtime) where
 * esTreeNodeToTSNodeMap and program are unavailable.
 */
export const ruleTesterNoTypeInfo = new RuleTester({
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: "module",
    parserOptions: {
      ecmaFeatures: {
        jsx: true,
      },
    },
  },
});

/**
 * RuleTester that parses TypeScript but has no type information
 * (no `parserOptions.project`), like oxlint's JS plugin runtime.
 */
export const ruleTesterTsNoTypeInfo = new RuleTester({
  languageOptions: {
    parser,
    parserOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      ecmaFeatures: {
        jsx: true,
      },
    },
  },
});
