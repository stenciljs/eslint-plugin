@Component({ tag: 'sample-tag' })
export class SampleTag {
  @Prop() readonly test?: string;
  @Prop({ mutable: true }) testMutable?: string;

  private internalMethod() {
    return 'ok';
  }

  private internalMethod2() {
    return 'ok';
  }

  @OwnDecorator()
  private internalDecoratedMethod() {
    return 'ok';
  };

  @OwnDecorator()
  private internalDecoratedMethod2() {
    return 'ok';
  };

  private async asyncMethod() {
    return 'ok';
  }

  private static staticMethod() {
    return 'ok';
  }

  private *generatorMethod() {
    yield 'ok';
  }

  private ['computedMethod']() {
    return 'ok';
  }

  @OwnDecorator()
  private async decoratedAsyncMethod() {
    return 'ok';
  }

  private methodUsingPublic() {
    return this.public;
  }

  render() {
    return (<div>test</div>);
  }
}
