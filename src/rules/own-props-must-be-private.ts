import type { Rule } from "eslint";
import {
  hasStencilDecorator,
  isPrivateESTree,
  makePrivate,
  stencilComponentContext,
} from "../utils";

const rule: Rule.RuleModule = {
  meta: {
    docs: {
      description: "This rule catches own class attributes marked as public.",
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
      PropertyDefinition: (node: any) => {
        if (!stencil.isComponent()) {
          return;
        }

        if (!hasStencilDecorator(node) && !isPrivateESTree(node)) {
          context.report({
            node: node,
            message: `Own class properties cannot be public`,
            fix: (fixer) => makePrivate(fixer, node, context.sourceCode),
          });
        }
      },
    };
  },
};

export default rule;
