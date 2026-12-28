import path from "node:path";
import fs from "node:fs";

import { test } from "vitest";

import { ruleTester } from "../rule-tester";
import rule from "../../../src/rules/own-methods-must-be-private";

test("own-methods-must-be-private", () => {
  const files = {
    good: path.resolve(import.meta.dirname, "own-methods-must-be-private.good.tsx"),
    wrong: path.resolve(import.meta.dirname, "own-methods-must-be-private.wrong.tsx"),
    output: path.resolve(import.meta.dirname, "own-methods-must-be-private.output.tsx"),
  };
  ruleTester.run("own-methods-must-be-private", rule, {
    valid: [
      {
        code: fs.readFileSync(files.good, "utf8"),
        filename: files.good,
      },
    ],

    invalid: [
      {
        code: fs.readFileSync(files.wrong, "utf8"),
        filename: files.wrong,
        errors: 10,
        output: fs.readFileSync(files.output, "utf8"),
      },
    ],
  });
});
