# implements-component-interface

Enforce that Stencil components implement `ComponentInterface`.

Implementing `ComponentInterface` ensures Stencil lifecycle methods (such as `componentWillLoad`, `componentDidLoad`, `render`, etc.) are recognized by TypeScript and IDEs, preventing false-positive "unused method" warnings.

## Config

No config is needed

## Usage

```json
{ "stencil/implements-component-interface": "error" }
```

## Examples

### Incorrect

```tsx
import { Component, h } from "@stencil/core";

@Component({
  tag: "my-component",
})
export class MyComponent {
  componentWillLoad() {
    console.log("loading");
  }

  render() {
    return <div>Hello</div>;
  }
}
```

### Correct

```tsx
import { Component, ComponentInterface, h } from "@stencil/core";

@Component({
  tag: "my-component",
})
export class MyComponent implements ComponentInterface {
  componentWillLoad() {
    console.log("loading");
  }

  render() {
    return <div>Hello</div>;
  }
}
```
