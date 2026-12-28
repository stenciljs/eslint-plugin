@Component({ tag: 'sample-tag' })
export class SampleTag {
  private internalProp: string;

  private internalProp2 = 1;

  @OwnDecorator()
  private internalDecoratedProp: string;

  @OwnDecorator()
  private internalDecoratedProp2: string;

  @Prop() readonly test?: string;

  @Prop({ mutable: true }) testMutable?: string;


  private readonly readonlyProp = 1;

  private static staticProp = 1;

  private ['computedProp'] = 1;

  @OwnDecorator()
  private readonly decoratedReadonlyProp = 1;

  private propUsingPublic = this.public;

  render() {
    return (<div>test</div>);
  }
}
