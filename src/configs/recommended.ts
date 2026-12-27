import type { Linter } from "eslint";

export default {
  extends: ["plugin:stencil/base"],
  rules: {
    "stencil/strict-boolean-conditions": 1,
    "stencil/ban-default-true": 1,
    "stencil/ban-exported-const-enums": 2,
    "stencil/ban-side-effects": 2,
    "stencil/strict-mutable": 2,
    "stencil/decorators-style": [
      "error",
      {
        prop: "inline",
        state: "inline",
        element: "inline",
        event: "inline",
        method: "multiline",
        watch: "multiline",
        listen: "multiline",
      },
    ],
    "stencil/own-methods-must-be-private": 1,
    "stencil/own-props-must-be-private": 1,
    "stencil/dependency-suggestions": 1,
    "stencil/required-jsdoc": 1,
    "stencil/enforce-slot-jsdoc": 1,
    "stencil/jsx-no-bind": 1,
  },
} satisfies Linter.BaseConfig;
