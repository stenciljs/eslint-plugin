import path from "node:path";

import { test } from "vitest";

import { ruleTester } from "../rule-tester";
import { ruleTesterTsNoTypeInfo } from "../rule-tester-no-typeinfo";
import rule from "../../../src/rules/jsx-no-bind";

// any file covered by the test tsconfig works; the code under test is inline
const filename = path.resolve(import.meta.dirname, "../required-jsdoc/required-jsdoc.good.tsx");

const component = (body: string, render: string) => `
@Component({ tag: 'sample-tag' })
export class SampleTag {
  @Element() el!: HTMLElement;
  private input?: HTMLInputElement;
  private toggle = () => {};
  private handle() {}
${body}
  render() {
${render}
  }
}
`;

const validCases = [
  {
    name: "a stable class field arrow function",
    code: component("", "return <button onClick={this.toggle} />;"),
  },
  {
    name: "a method reference",
    code: component("", "return <button onClick={this.handle} />;"),
  },
  {
    name: "ref callbacks are ignored by default",
    code: component("", "return <input ref={(el) => (this.input = el)} />;"),
  },
  {
    name: "non-function values",
    code: component(
      "",
      "const label = 'x'; return <button title={label} disabled={true} class={{ a: true }} />;",
    ),
  },
  {
    name: "a let variable holding an arrow function is not tracked",
    code: component("", "let h = () => {}; return <button onClick={h} />;"),
  },
  {
    name: "a const declared in another method is not in scope",
    code: component(
      "  helper() { const h = () => {}; return h; }",
      "const h = this.toggle; return <button onClick={h} />;",
    ),
  },
  {
    name: "calling a function to get the handler",
    code: component(
      "  getHandler() { return this.toggle; }",
      "return <button onClick={this.getHandler()} />;",
    ),
  },
  {
    name: "allowArrowFunctions",
    code: component("", "return <button onClick={() => this.handle()} />;"),
    options: [{ allowArrowFunctions: true }],
  },
  {
    name: "allowBind",
    code: component("", "return <button onClick={this.handle.bind(this)} />;"),
    options: [{ allowBind: true }],
  },
  {
    name: "allowFunctions",
    code: component("", "return <button onClick={function () {}} />;"),
    options: [{ allowFunctions: true }],
  },
  {
    name: "ignoreDOMComponents skips lowercase elements",
    code: component("", "return <button onClick={() => this.handle()} />;"),
    options: [{ ignoreDOMComponents: true }],
  },
  {
    name: "a functional component outside JSX attributes",
    code: "export const Item = (props: { items: string[] }) => <ul>{props.items.map((i) => <li>{i}</li>)}</ul>;",
  },
];

const invalidCases = [
  {
    name: "an inline arrow function",
    code: component("", "return <button onClick={() => this.handle()} />;"),
    errors: [{ messageId: "arrowFunc", type: "JSXAttribute" }],
  },
  {
    name: "an inline function expression",
    code: component("", "return <button onClick={function () {}} />;"),
    errors: [{ messageId: "func", type: "JSXAttribute" }],
  },
  {
    name: "an inline .bind()",
    code: component("", "return <button onClick={this.handle.bind(this)} />;"),
    errors: [{ messageId: "bindCall", type: "JSXAttribute" }],
  },
  {
    name: "a ternary with an arrow function",
    code: component(
      "  @State() open = false;",
      "return <button onClick={this.open ? () => this.handle() : undefined} />;",
    ),
    errors: [{ messageId: "arrowFunc" }],
  },
  {
    name: "a const arrow function declared in render",
    code: component("", "const h = () => this.handle(); return <button onClick={h} />;"),
    errors: [{ messageId: "arrowFunc" }],
  },
  {
    name: "a const .bind() declared in render",
    code: component("", "const h = this.handle.bind(this); return <button onClick={h} />;"),
    errors: [{ messageId: "bindCall" }],
  },
  {
    name: "a function declaration in render",
    code: component("", "function h() {} return <button onClick={h} />;"),
    errors: [{ messageId: "func" }],
  },
  {
    name: "a const from an enclosing block used in a nested map callback",
    code: component(
      "  @State() items: string[] = [];",
      "const h = () => this.handle(); return <ul>{this.items.map((i) => { return <li onClick={h}>{i}</li>; })}</ul>;",
    ),
    errors: [{ messageId: "arrowFunc" }],
  },
  {
    name: "inline arrow functions in a map callback",
    code: component(
      "  @State() items: string[] = [];",
      "return <ul>{this.items.map((i) => <li onClick={() => this.handle()}>{i}</li>)}</ul>;",
    ),
    errors: [{ messageId: "arrowFunc" }],
  },
  {
    name: "a custom element (ignoreDOMComponents only skips lowercase elements)",
    code: component("", "return <MyButton onClick={() => this.handle()} />;"),
    options: [{ ignoreDOMComponents: true }],
    errors: [{ messageId: "arrowFunc" }],
  },
  {
    name: "ref callbacks when ignoreRefs is false",
    code: component("", "return <input ref={(el) => (this.input = el)} />;"),
    options: [{ ignoreRefs: false }],
    errors: [{ messageId: "arrowFunc" }],
  },
  {
    name: "a functional component",
    code: "export const Btn = (props: { go: () => void }) => <button onClick={() => props.go()} />;",
    errors: [{ messageId: "arrowFunc" }],
  },
  {
    name: "reports every offending attribute",
    code: component(
      "",
      "return <input onInput={() => this.handle()} onBlur={this.handle.bind(this)} onFocus={function () {}} />;",
    ),
    errors: [{ messageId: "arrowFunc" }, { messageId: "bindCall" }, { messageId: "func" }],
  },
];

test("jsx-no-bind", () => {
  ruleTester.run("jsx-no-bind", rule, {
    valid: validCases.map((c) => ({ ...c, filename })),
    invalid: invalidCases.map((c) => ({ ...c, filename })),
  });
});

// oxlint runs JS plugins without TypeScript type information; the rule must not depend on it.
test("jsx-no-bind works without type info", () => {
  ruleTesterTsNoTypeInfo.run("jsx-no-bind", rule, {
    valid: validCases,
    invalid: invalidCases,
  });
});
