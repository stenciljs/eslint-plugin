import path from "node:path";
import fs from "node:fs";

import { test } from "vitest";

import { ruleTester } from "../rule-tester";
import { ruleTesterTsNoTypeInfo } from "../rule-tester-no-typeinfo";
import rule from "../../../src/rules/required-jsdoc";

const files = {
  good: path.resolve(import.meta.dirname, "required-jsdoc.good.tsx"),
  wrong: path.resolve(import.meta.dirname, "required-jsdoc.wrong.tsx"),
};

const component = (members: string) => `
@Component({ tag: 'sample-tag' })
export class SampleTag {
${members}

  render() {
    return (<div>test</div>);
  }
}
`;

const reasons = {
  type: "Stencil takes the type from TypeScript",
  memberof: "the component it belongs to is already clear from the class",
};

const validCases = [
  {
    name: "@default without an initializer documents a default set elsewhere",
    code: component(`
  /**
   * Set in componentWillLoad
   * @default 'none'
   */
  @Prop() mode?: string;`),
  },
  {
    name: "a prop with an initializer and no @default",
    code: component(`
  /**
   * The last name
   */
  @Prop({ reflect: true }) last: boolean = false;`),
  },
  {
    name: "tags Stencil uses are allowed next to an initializer",
    code: component(`
  /**
   * Old flag
   * @deprecated use \`last\` instead
   * @internal
   * @example <sample-tag first></sample-tag>
   * @since 2.0.0
   */
  @Prop() first: boolean = false;`),
  },
  {
    name: "@default is only checked on @Prop",
    code: component(`
  /**
   * Internal counter
   * @default 0
   */
  @State() count: number = 0;`),
  },
];

const invalidCases = [
  {
    name: "issue #115: @type and @default on a reflected prop with an initializer",
    code: component(`
  /**
   * The last name
   * @type {boolean}
   * @default true
   */
  @Prop({ reflect: true }) last: boolean = false;`),
    errors: [
      { messageId: "invalidTag", data: { decorator: "Prop", tag: "type", reason: reasons.type } },
      { messageId: "defaultWithInitializer", data: { decorator: "Prop", initializer: "false" } },
    ],
  },
  {
    name: "reports only the tag that is used, not the whole list",
    code: component(`
  /**
   * Some prop
   * @memberof SampleTag
   */
  @Prop() some?: string;`),
    errors: [
      {
        messageId: "invalidTag",
        data: { decorator: "Prop", tag: "memberof", reason: reasons.memberof },
      },
    ],
  },
  {
    name: "reports each invalid tag once, ignoring case",
    code: component(`
  /**
   * Some prop
   * @type {string}
   * @memberOf SampleTag
   * @TYPE string
   */
  @Prop() some?: string;`),
    errors: [
      { messageId: "invalidTag", data: { decorator: "Prop", tag: "type", reason: reasons.type } },
      {
        messageId: "invalidTag",
        data: { decorator: "Prop", tag: "memberof", reason: reasons.memberof },
      },
    ],
  },
  {
    name: "@default on a prop with an initializer, even when the value matches",
    code: component(`
  /**
   * The count
   * @default 3
   */
  @Prop() count: number = 3;`),
    errors: [
      { messageId: "defaultWithInitializer", data: { decorator: "Prop", initializer: "3" } },
    ],
  },
  {
    name: "@type on an @Event",
    code: component(`
  /**
   * Fired on change
   * @type {EventEmitter<string>}
   */
  @Event() changed!: EventEmitter<string>;`),
    errors: [
      { messageId: "invalidTag", data: { decorator: "Event", tag: "type", reason: reasons.type } },
    ],
  },
  {
    name: "@memberof on a @Method",
    code: component(`
  /**
   * Opens it
   * @memberof SampleTag
   */
  @Method()
  async open() {}`),
    errors: [
      {
        messageId: "invalidTag",
        data: { decorator: "Method", tag: "memberof", reason: reasons.memberof },
      },
    ],
  },
  {
    name: "a missing JSDoc is still reported",
    code: component(`
  @Prop() undocumented?: string;`),
    errors: [{ messageId: "missing", data: { decorator: "Prop" } }],
  },
];

test("required-jsdoc", () => {
  ruleTester.run("required-jsdoc", rule, {
    valid: [
      { code: fs.readFileSync(files.good, "utf8"), filename: files.good },
      ...validCases.map((c) => ({ ...c, filename: files.good })),
    ],
    invalid: [
      {
        code: fs.readFileSync(files.wrong, "utf8"),
        filename: files.wrong,
        errors: [
          { messageId: "missing" },
          {
            messageId: "invalidTag",
            data: { decorator: "Prop", tag: "type", reason: reasons.type },
          },
          {
            messageId: "invalidTag",
            data: { decorator: "Prop", tag: "memberof", reason: reasons.memberof },
          },
          { messageId: "missing" },
          { messageId: "missing" },
          { messageId: "missing" },
        ],
      },
      ...invalidCases.map((c) => ({ ...c, filename: files.good })),
    ],
  });
});

// oxlint runs JS plugins without TypeScript type information; the rule must not depend on it.
test("required-jsdoc works without type info", () => {
  ruleTesterTsNoTypeInfo.run("required-jsdoc", rule, {
    valid: validCases,
    invalid: invalidCases,
  });
});
