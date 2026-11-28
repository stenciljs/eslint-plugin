# required-jsdoc

Ensures that all `Props`, `Methods` and `Events` have a valid jsdoc.

Stencil copies these comments into the generated typings (`components.d.ts`) and docs, so they are what
users of the component see in their editor. The rule therefore also reports tags that repeat what the code
already says, because a wrong value in them is published as written:

| Tag                                         | Why it is reported                                                                                                                                                                                  |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@type`                                     | Stencil takes the type from TypeScript. The tag is copied to the typings unchanged, even when it does not match.                                                                                    |
| `@memberof`                                 | The component the member belongs to is already clear from the class.                                                                                                                                |
| `@default` on a `@Prop` with an initializer | Stencil documents the initializer (`= value`) as the default itself. A written `@default` replaces it in the generated typings, while the readme still shows the initializer, so they can disagree. |

`@default` is fine on a `@Prop` without an initializer, for example when the default is set in
`componentWillLoad`.

## Config

No config is needed

## Usage

```json
{ "stencil/required-jsdoc": "error" }
```

## Examples

```tsx
// ❌ reported: @type and @default repeat the code
/**
 * The last name
 * @type {boolean}
 * @default true
 */
@Prop({ reflect: true }) last: boolean = false;

// ✅
/**
 * The last name
 */
@Prop({ reflect: true }) last: boolean = false;
```

For other tags that are redundant in TypeScript (`@readonly`, `@private`, `@access`, …) use
[`eslint-plugin-jsdoc`](https://github.com/gajus/eslint-plugin-jsdoc) with
`"jsdoc/check-tag-names": ["warn", { "typed": true }]`.
