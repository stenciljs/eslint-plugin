import type { Rule } from "eslint";
import { getDecorator } from "../utils";

const COMPONENT_INTERFACE = "ComponentInterface";

function implementsComponentInterface(node: any, localNames: Set<string>): boolean {
  if (!Array.isArray(node.implements)) {
    return false;
  }

  return node.implements.some((impl: any) => {
    const expr = impl?.expression;
    if (!expr) {
      return false;
    }
    if (expr.type === "Identifier") {
      return localNames.has(expr.name);
    }
    if (expr.type === "TSQualifiedName") {
      return expr.right?.type === "Identifier" && expr.right.name === COMPONENT_INTERFACE;
    }
    if (expr.type === "MemberExpression") {
      return (
        !expr.computed &&
        expr.property?.type === "Identifier" &&
        expr.property.name === COMPONENT_INTERFACE
      );
    }
    return false;
  });
}

const rule: Rule.RuleModule = {
  meta: {
    docs: {
      description: "Enforce that Stencil components implement `ComponentInterface`.",
      category: "Best Practices",
      recommended: true,
    },
    schema: [],
    type: "suggestion",
    fixable: "code",
  },

  create(context): Rule.RuleListener {
    const componentInterfaceLocalNames = new Set<string>([COMPONENT_INTERFACE]);
    let importedLocalName: string | null = null;
    let stencilCoreNamedImport: any = null;

    return {
      ImportDeclaration: (node: any) => {
        if (!Array.isArray(node.specifiers)) {
          return;
        }
        for (const specifier of node.specifiers) {
          if (specifier.type !== "ImportSpecifier") {
            continue;
          }
          if (specifier.imported?.name === COMPONENT_INTERFACE) {
            const localName = specifier.local?.name ?? COMPONENT_INTERFACE;
            componentInterfaceLocalNames.add(localName);
            if (!importedLocalName) {
              importedLocalName = localName;
            }
          } else if (specifier.local?.name === COMPONENT_INTERFACE && !importedLocalName) {
            importedLocalName = COMPONENT_INTERFACE;
          }
        }
        if (
          node.source?.value === "@stencil/core" &&
          !stencilCoreNamedImport &&
          node.specifiers.some((specifier: any) => specifier.type === "ImportSpecifier")
        ) {
          stencilCoreNamedImport = node;
        }
      },

      ClassDeclaration: (node: any) => {
        if (!getDecorator(node, "Component")) {
          return;
        }
        if (implementsComponentInterface(node, componentInterfaceLocalNames)) {
          return;
        }

        context.report({
          node,
          message: "Stencil components must implement ComponentInterface.",
          fix(fixer) {
            const fixes: Rule.Fix[] = [];
            const sourceCode = context.sourceCode;
            const targetInterface = importedLocalName ?? COMPONENT_INTERFACE;

            if (Array.isArray(node.implements) && node.implements.length > 0) {
              const lastImpl = node.implements[node.implements.length - 1];
              fixes.push(fixer.insertTextAfter(lastImpl, `, ${targetInterface}`));
            } else {
              const tokenBeforeBody = sourceCode.getTokenBefore(node.body);
              if (!tokenBeforeBody) {
                return null;
              }
              fixes.push(fixer.insertTextAfter(tokenBeforeBody, ` implements ${targetInterface}`));
            }

            if (!importedLocalName && stencilCoreNamedImport) {
              const namedSpecifiers = stencilCoreNamedImport.specifiers.filter(
                (specifier: any) => specifier.type === "ImportSpecifier",
              );
              const lastSpecifier = namedSpecifiers[namedSpecifiers.length - 1];
              if (lastSpecifier) {
                fixes.push(fixer.insertTextAfter(lastSpecifier, `, ${COMPONENT_INTERFACE}`));
              }
            }

            return fixes;
          },
        });
      },
    };
  },
};

export default rule;
