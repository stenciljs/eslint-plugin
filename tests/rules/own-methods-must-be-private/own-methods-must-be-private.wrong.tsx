@Component({ tag: 'sample-tag' })
export class SampleTag {
  @Prop() readonly test?: string;
  @Prop({ mutable: true }) testMutable?: string;

  internalMethod() {
    return 'ok';
  }

  public internalMethod2() {
    return 'ok';
  }

  @OwnDecorator()
  internalDecoratedMethod() {
    return 'ok';
  };

  @OwnDecorator()
  public internalDecoratedMethod2() {
    return 'ok';
  };

  async asyncMethod() {
    return 'ok';
  }

  static staticMethod() {
    return 'ok';
  }

  *generatorMethod() {
    yield 'ok';
  }

  ['computedMethod']() {
    return 'ok';
  }

  @OwnDecorator()
  async decoratedAsyncMethod() {
    return 'ok';
  }

  methodUsingPublic() {
    return this.public;
  }

  render() {
    return (<div>test</div>);
  }
}
