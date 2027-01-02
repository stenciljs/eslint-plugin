import path from "node:path";
import fs from "node:fs";

import { test } from "vitest";

import { ruleTester } from "../rule-tester";
import { ruleTesterTsNoTypeInfo } from "../rule-tester-no-typeinfo";
import rule from "../../../src/rules/implements-component-interface";

test("implements-component-interface", () => {
  const files = {
    good: path.resolve(import.meta.dirname, "implements-component-interface.good.tsx"),
    wrong: path.resolve(import.meta.dirname, "implements-component-interface.wrong.tsx"),
    output: path.resolve(import.meta.dirname, "implements-component-interface.output.tsx"),
  };

  ruleTester.run("implements-component-interface", rule, {
    valid: [
      {
        code: fs.readFileSync(files.good, "utf8"),
        filename: files.good,
      },
      {
        code: `@Component({ tag: "my-cmp" }) export class MyCmp implements OtherInterface, ComponentInterface {}`,
        filename: files.good,
      },
      {
        code: `import * as Stencil from "@stencil/core"; @Component({ tag: "my-cmp" }) export class MyCmp implements Stencil.ComponentInterface {}`,
        filename: files.good,
      },
      {
        code: `import { Component, ComponentInterface as CI } from "@stencil/core"; @Component({ tag: "my-cmp" }) export class MyCmp implements CI {}`,
        filename: files.good,
      },
    ],

    invalid: [
      {
        code: fs.readFileSync(files.wrong, "utf8"),
        filename: files.wrong,
        errors: 1,
        output: fs.readFileSync(files.output, "utf8"),
      },
      {
        code: `@Component({ tag: "my-cmp" }) export class MyCmp implements OtherInterface {}`,
        filename: files.wrong,
        errors: 1,
        output: `@Component({ tag: "my-cmp" }) export class MyCmp implements OtherInterface, ComponentInterface {}`,
      },
      {
        code: `@Component({ tag: "my-cmp" }) export class MyCmp<T> extends BaseClass<T> {}`,
        filename: files.wrong,
        errors: 1,
        output: `@Component({ tag: "my-cmp" }) export class MyCmp<T> extends BaseClass<T> implements ComponentInterface {}`,
      },
      {
        code: `@Component({ tag: "my-cmp" }) export default class {}`,
        filename: files.wrong,
        errors: 1,
        output: `@Component({ tag: "my-cmp" }) export default class implements ComponentInterface {}`,
      },
      {
        code: `import { Component, ComponentInterface } from "@stencil/core"; @Component({ tag: "my-cmp" }) export class MyCmp {}`,
        filename: files.wrong,
        errors: 1,
        output: `import { Component, ComponentInterface } from "@stencil/core"; @Component({ tag: "my-cmp" }) export class MyCmp implements ComponentInterface {}`,
      },
      {
        code: `import { Component, ComponentInterface as CI } from "@stencil/core"; @Component({ tag: "my-cmp" }) export class MyCmp {}`,
        filename: files.wrong,
        errors: 1,
        output: `import { Component, ComponentInterface as CI } from "@stencil/core"; @Component({ tag: "my-cmp" }) export class MyCmp implements CI {}`,
      },
    ],
  });
});

test("implements-component-interface works without type info", () => {
  ruleTesterTsNoTypeInfo.run("implements-component-interface", rule, {
    valid: [
      {
        code: `@Component({ tag: "my-cmp" }) export class MyCmp implements ComponentInterface {}`,
      },
    ],
    invalid: [
      {
        code: `@Component({ tag: "my-cmp" }) export class MyCmp {}`,
        errors: 1,
        output: `@Component({ tag: "my-cmp" }) export class MyCmp implements ComponentInterface {}`,
      },
    ],
  });
});
