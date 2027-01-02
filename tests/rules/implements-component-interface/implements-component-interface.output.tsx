import { Component, h, ComponentInterface } from "@stencil/core";

@Component({ tag: "sample-tag" })
export class SampleTag implements ComponentInterface {
  render() {
    return <div>hello</div>;
  }
}
