import { Component, ComponentInterface, h } from "@stencil/core";

@Component({ tag: "sample-tag" })
export class SampleTag implements ComponentInterface {
  render() {
    return <div>hello</div>;
  }
}

export class NonComponentHelper {
  doSomething() {
    return 42;
  }
}
