type Node = { range: [number, number]; type: string }

type Attribute = Node & {
  name: { name: string | { name: string }; namespace?: { name: string } }
}

type Context = {
  report: (problem: {
    fix: (fixer: {
      replaceTextRange: (range: [number, number], text: string) => unknown
    }) => unknown
    message: string
    node: Node
  }) => void
  sourceCode: { getText: () => string }
}

const compareNames = new Intl.Collator('en', { numeric: true }).compare

const nameOf = ({ name }: Attribute): string =>
  typeof name.name === 'string'
    ? name.name
    : `${name.namespace?.name ?? ''}:${name.name.name}`

const isAttribute = (node: Node): node is Attribute =>
  node.type === 'JSXAttribute'

/** The attributes between two spreads: moving one across a spread changes what wins. */
const runsOf = (attributes: Node[]): Attribute[][] => {
  const runs: Attribute[][] = [[]]

  for (const attribute of attributes) {
    if (isAttribute(attribute)) {
      runs.at(-1)?.push(attribute)
    } else {
      runs.push([])
    }
  }

  return runs
}

/** Oxlint has no rule for this order, which Biome's `useSortedAttributes` kept. */
const sortedAttributes = {
  create: (context: Context) => ({
    JSXOpeningElement: (element: { attributes: Node[] }) => {
      for (const run of runsOf(element.attributes)) {
        const sorted = run.toSorted((one, other) =>
          compareNames(nameOf(one), nameOf(other))
        )
        const misplaced = run.find((node, index) => node !== sorted[index])
        const first = run[0]
        const last = run.at(-1)

        if (!misplaced || !first || !last) {
          continue
        }

        context.report({
          fix: (fixer) => {
            const source = context.sourceCode.getText()
            // What stands between two attributes, comments included, stays put.
            const text = run
              .map((node, index) => {
                const next = run[index + 1]
                const gap = next
                  ? source.slice(node.range[1], next.range[0])
                  : ''
                const [start, end] = sorted[index]?.range ?? node.range

                return source.slice(start, end) + gap
              })
              .join('')

            return fixer.replaceTextRange([first.range[0], last.range[1]], text)
          },
          message: `Sort the attributes: \`${nameOf(misplaced)}\` is out of alphabetical order.`,
          node: misplaced
        })
      }
    }
  }),
  meta: { fixable: 'code' }
}

export default {
  meta: { name: 'melee' },
  rules: { 'sorted-attributes': sortedAttributes }
}
