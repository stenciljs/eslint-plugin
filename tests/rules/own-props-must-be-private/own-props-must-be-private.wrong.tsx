@Component({ tag: 'sample-tag' })
export class SampleTag {
  internalProp: string;

  public internalProp2 = 1;

  @OwnDecorator()
  public internalDecoratedProp: string;

  @OwnDecorator()
  internalDecoratedProp2: string;

  @Prop() readonly test?: string;

  @Prop({ mutable: true }) testMutable?: string;


  readonly readonlyProp = 1;

  static staticProp = 1;

  ['computedProp'] = 1;

  @OwnDecorator()
  readonly decoratedReadonlyProp = 1;

  propUsingPublic = this.public;

  render() {
    return (<div>test</div>);
  }
}
