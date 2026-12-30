import path from "node:path";
import fs from "node:fs";

import { test } from "vitest";

import { ruleTester } from "../rule-tester";
import rule from "../../../src/rules/reserved-member-names";

test("reserved-member-names", () => {
  const files = {
    good: path.resolve(import.meta.dirname, "reserved-member-names.good.tsx"),
    wrong: path.resolve(import.meta.dirname, "reserved-member-names.wrong.tsx"),
  };
  ruleTester.run("reserved-member-names", rule, {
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
      },
      {
        code: `
          @Component({ tag: 'sample-tag' })
          export class SampleTag {
            @Prop() results?: number;
            @Prop() color?: string;
            @Prop() autocorrect?: string;
            @Prop() autosave?: string;
            @Prop() radiogroup?: string;
            @Prop() is?: string;
            @Prop() datatype?: string;
            @Prop() inlist?: string;
            @Prop() property?: string;
            @Prop() resource?: string;
            @Prop() typeof?: string;
            @Prop() vocab?: string;
            @Prop() security?: string;
            @Prop() unselectable?: boolean;
            @Prop() writingsuggestions?: string;
            @Prop() focusgroup?: string;
            @Prop() focusgroupstart?: boolean;
            @Prop() containertiming?: string;
            @Prop() containertimingignore?: boolean;
            @Prop() headingoffset?: number;
            @Prop() headingreset?: boolean;
          }
        `,
        filename: files.wrong,
        errors: 21,
      },
    ],
  });
});
