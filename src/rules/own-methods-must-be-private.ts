import type { Rule } from "eslint";
import {
  hasStencilDecorator,
  isPrivateESTree,
  makePrivate,
  stencilComponentContext,
  stencilLifecycle,
} from "../utils";

const rule: Rule.RuleModule = {
  meta: {
    docs: {
      description: "This rule catches own class methods marked as public.",
      category: "Possible Errors",
      recommended: true,
    },
    schema: [],
    type: "problem",
    fixable: "code",
  },

  create(context): Rule.RuleListener {
    const stencil = stencilComponentContext();

    return {
      ...stencil.rules,
      "MethodDefinition[kind=method]": (node: any) => {
        if (!stencil.isComponent()) {
          return;
        }

        const methodName = node.key.name || node.key.value;
        const isStencilCycle = stencilLifecycle.includes(methodName);

        if (!hasStencilDecorator(node) && !isStencilCycle && !isPrivateESTree(node)) {
          context.report({
            node: node,
            message: `Own class methods cannot be public`,
            fix: (fixer) => makePrivate(fixer, node, context.sourceCode),
          });
        }
      },
    };
  },
};

export default rule;
