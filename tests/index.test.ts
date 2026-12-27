import { test, expect } from "vitest";

import * as stencilEslint from "../src";

test("test", () => {
  expect(stencilEslint.default.configs).toBeDefined();
  expect(stencilEslint.default.configs.flat).toBeDefined();
  expect(stencilEslint.default.configs.base).toBeDefined();
  expect(stencilEslint.default.configs.strict).toBeDefined();
  expect(stencilEslint.default.configs.recommended).toBeDefined();
  expect(stencilEslint.default.configs.flat.base).toBeDefined();
  expect(stencilEslint.default.configs.flat.recommended).toBeDefined();
  expect(stencilEslint.default.configs.flat.strict).toBeDefined();
  expect(stencilEslint.default.rules).toBeInstanceOf(Object);
});

test("jsx-no-bind comes from this plugin, not eslint-plugin-react", () => {
  const { configs, rules } = stencilEslint.default;
  expect(rules["jsx-no-bind"]).toBeDefined();
  expect(configs.recommended.rules["stencil/jsx-no-bind"]).toBeDefined();
  expect(configs.recommended.rules).not.toHaveProperty("react/jsx-no-bind");
  expect(configs.recommended.plugins ?? []).not.toContain("react");
  expect(configs.base.settings ?? {}).not.toHaveProperty("react");
  for (const name of ["base", "recommended", "strict"] as const) {
    const flat = configs.flat[name];
    expect(flat.plugins).not.toHaveProperty("react");
    expect(Object.keys(flat.rules ?? {}).filter((r) => r.startsWith("react/"))).toEqual([]);
  }
  expect(configs.flat.recommended.rules?.["stencil/jsx-no-bind"]).toBeDefined();
  expect(configs.flat.strict.rules?.["stencil/jsx-no-bind"]).toBeDefined();
});
