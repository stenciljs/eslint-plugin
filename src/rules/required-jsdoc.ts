import type { Rule } from "eslint";
import { getDecorator, getJSDocComments, stencilComponentContext } from "../utils";

const DECORATORS = ["Prop", "Method", "Event"];

/**
 * Tags that repeat what the code already says. Stencil copies them into the generated
 * typings and docs as written, so a wrong value is published to the component's users.
 */
const INVALID_TAGS: Record<string, string> = {
  type: "Stencil takes the type from TypeScript",
  memberof: "the component it belongs to is already clear from the class",
};

const rule: Rule.RuleModule = {
  meta: {
    docs: {
      description: "This rule catches Stencil Props and Methods using jsdoc.",
      category: "Possible Errors",
      recommended: true,
    },
    schema: [],
    type: "layout",
    messages: {
      missing: "The @{{decorator}} decorator must be documented.",
      invalidTag: "The @{{decorator}} JSDoc should not use @{{tag}}: {{reason}}.",
      defaultWithInitializer:
        "The @{{decorator}} JSDoc should not use @default: Stencil documents the initializer `{{initializer}}` itself, and a written @default replaces it in the generated typings.",
    },
  },

  create(context): Rule.RuleListener {
    const stencil = stencilComponentContext();

    function getJSDoc(node: any) {
      if (!stencil.isComponent()) {
        return;
      }

      DECORATORS.forEach((decorator) => {
        if (!getDecorator(node, decorator)) {
          return;
        }
        const jsDocs = getJSDocComments(node, context.sourceCode);
        if (jsDocs.length === 0) {
          context.report({ node, messageId: "missing", data: { decorator } });
          return;
        }

        const tags = new Set(
          jsDocs.flatMap((jsdoc) => jsdoc.tags.map((tag) => tag.tagName.toLowerCase())),
        );

        Object.entries(INVALID_TAGS).forEach(([tag, reason]) => {
          if (tags.has(tag)) {
            context.report({ node, messageId: "invalidTag", data: { decorator, tag, reason } });
          }
        });

        if (decorator === "Prop" && node.value && tags.has("default")) {
          context.report({
            node,
            messageId: "defaultWithInitializer",
            data: { decorator, initializer: context.sourceCode.getText(node.value) },
          });
        }
      });
    }

    return {
      ...stencil.rules,
      PropertyDefinition: getJSDoc,
      "MethodDefinition[kind=method]": getJSDoc,
    };
  },
};

export default rule;
