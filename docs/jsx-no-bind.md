# jsx-no-bind

Ensures that JSX attributes don't get a new function on every render: inline arrow functions,
function expressions and `.bind()` calls.

Stencil compares event listener attributes (`onClick`, `onInput`, …) by reference on every re-render.
A new function each time makes Stencil remove the old listener and add the new one. A function passed as a
prop to another component is a changed prop each time, which re-renders that component.

```tsx
// ❌
render() {
  return (
    <button
      onClick={() => this.toggle()}
      onBlur={this.handleBlur.bind(this)}
    />
  );
}

// ✅ a class field keeps the same function between renders
private toggle = () => {
  this.open = !this.open;
};

render() {
  return <button onClick={this.toggle} />;
}
```

`const` variables and function declarations inside `render()` that hold a new function are reported where
they are used in JSX. `ref` callbacks are allowed by default.

The rule replaces `react/jsx-no-bind` from `eslint-plugin-react`, which the recommended config used before.
It reports the same cases and takes the same options, apart from `ignoreRefs`, which defaults to `true`.
If you referenced `react/jsx-no-bind` in your config or in `eslint-disable` comments, rename it to
`stencil/jsx-no-bind`.

## Config

An optional object:

- `allowArrowFunctions` (default `false`): allow arrow functions.
- `allowBind` (default `false`): allow `.bind()` calls.
- `allowFunctions` (default `false`): allow function expressions.
- `ignoreRefs` (default `true`): ignore `ref` attributes.
- `ignoreDOMComponents` (default `false`): ignore elements whose name starts with a lowercase letter.
  Note that Stencil components (`<my-button>`) count as DOM elements here.

## Usage

```json
{ "stencil/jsx-no-bind": "warn" }
```

```json
{ "stencil/jsx-no-bind": ["warn", { "allowArrowFunctions": true }] }
```
