import type { Rule } from "eslint";

type Violation = "bindCall" | "arrowFunc" | "func";

interface Options {
  allowArrowFunctions?: boolean;
  allowBind?: boolean;
  allowFunctions?: boolean;
  ignoreRefs?: boolean;
  ignoreDOMComponents?: boolean;
}

const rule: Rule.RuleModule = {
  meta: {
    docs: {
      description:
        "This rule catches JSX attributes that get a new function on every render (arrow functions, function expressions and .bind()).",
      category: "Possible Errors",
      recommended: true,
    },
    schema: [
      {
        type: "object",
        properties: {
          allowArrowFunctions: { type: "boolean", default: false },
          allowBind: { type: "boolean", default: false },
          allowFunctions: { type: "boolean", default: false },
          ignoreRefs: { type: "boolean", default: true },
          ignoreDOMComponents: { type: "boolean", default: false },
        },
        additionalProperties: false,
      },
    ],
    type: "suggestion",
    messages: {
      bindCall: "JSX props should not use .bind()",
      arrowFunc: "JSX props should not use arrow functions",
      func: "JSX props should not use functions",
    },
  },

  create(context): Rule.RuleListener {
    const options: Options = { ignoreRefs: true, ...context.options[0] };

    // Names of `const` variables and function declarations that hold a new function,
    // per enclosing block (keyed by the block node).
    const blockViolations = new Map<any, Map<string, Violation>>();

    function getViolation(node: any): Violation | undefined {
      if (
        !options.allowBind &&
        node.type === "CallExpression" &&
        node.callee.type === "MemberExpression" &&
        node.callee.property.type === "Identifier" &&
        node.callee.property.name === "bind"
      ) {
        return "bindCall";
      }
      if (node.type === "ConditionalExpression") {
        return (
          getViolation(node.test) ?? getViolation(node.consequent) ?? getViolation(node.alternate)
        );
      }
      if (!options.allowArrowFunctions && node.type === "ArrowFunctionExpression") {
        return "arrowFunc";
      }
      if (
        !options.allowFunctions &&
        (node.type === "FunctionExpression" || node.type === "FunctionDeclaration")
      ) {
        return "func";
      }
      return undefined;
    }

    function* enclosingBlocks(node: any) {
      for (let current = node.parent; current; current = current.parent) {
        if (current.type === "BlockStatement") {
          yield current;
        }
      }
    }

    function remember(node: any, name: string | undefined, violation: Violation | undefined) {
      const [block] = enclosingBlocks(node);
      if (!block || !name || !violation) {
        return;
      }
      const names = blockViolations.get(block) ?? new Map<string, Violation>();
      names.set(name, violation);
      blockViolations.set(block, names);
    }

    function isDOMComponent(openingElement: any): boolean {
      const name = openingElement.name;
      return name.type === "JSXIdentifier" && /^[a-z]/.test(name.name);
    }

    return {
      FunctionDeclaration(node: any) {
        remember(node, node.id?.name, getViolation(node));
      },

      VariableDeclarator(node: any) {
        if (node.init && node.parent.kind === "const" && node.id.type === "Identifier") {
          remember(node, node.id.name, getViolation(node.init));
        }
      },

      JSXAttribute(node: any) {
        const attributeName = node.name.type === "JSXIdentifier" ? node.name.name : undefined;
        if (options.ignoreRefs && attributeName === "ref") {
          return;
        }
        const value =
          node.value?.type === "JSXExpressionContainer" ? node.value.expression : undefined;
        if (!value || value.type === "JSXEmptyExpression") {
          return;
        }
        if (options.ignoreDOMComponents && isDOMComponent(node.parent)) {
          return;
        }

        let violation: Violation | undefined;
        if (value.type === "Identifier") {
          for (const block of enclosingBlocks(node)) {
            violation = blockViolations.get(block)?.get(value.name);
            if (violation) {
              break;
            }
          }
        } else {
          violation = getViolation(value);
        }

        if (violation) {
          context.report({ node, messageId: violation });
        }
      },
    };
  },
};

export default rule;
