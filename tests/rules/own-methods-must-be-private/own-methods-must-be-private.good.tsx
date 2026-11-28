@Component({ tag: 'sample-tag' })
export class SampleTag {
  @Prop() readonly test?: string;
  @Prop({ mutable: true }) testMutable?: string;

  private internalMethod() {
    return 'ok';
  }

  @OwnDecorator()
  private internalDecoratedMethod() {
    return 'ok';
  };

  // ES private identifiers (#) are already private; see #125
  #privateMethod() {
    return 'ok';
  }

  async #privateAsyncMethod() {
    return 'ok';
  }

  static #privateStaticMethod() {
    return 'ok';
  }

  @OwnDecorator()
  #privateDecoratedMethod() {
    return 'ok';
  }

  render() {
    return (<div>test</div>);
  }
}
