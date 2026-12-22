/** Names as a sentence would list them. A name never breaks in the middle. */
export function Names({ list }: { list: { name: string }[] }) {
  return list.map(({ name }, i) => (
    <span key={name}>
      <span className="whitespace-nowrap">
        {name}
        {i < list.length - 1 && ","}
      </span>{" "}
    </span>
  ));
}
