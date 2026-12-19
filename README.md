# counts

Counts the members of JavaScript built-ins (instance/static methods and props) and prints a sorted table. Includes a per-class and aggregate breakdown of `Temporal`.

## Requirements

- Node.js 26+ (`Temporal` enabled by default, native TypeScript type stripping)

## Usage

```sh
node counts.ts
```

Type-check separately (Node only strips types):

```sh
tsc --noEmit counts.ts
```

## Output

One row per type, sorted by `total` (descending).

| Column                          | Meaning                                                                  |
| ------------------------------- | ------------------------------------------------------------------------ |
| `type`                          | Global name, `Namespace.Member`, or `Temporal (total: …)`                |
| `kind`                          | `class` or `namespace`                                                   |
| `source`                        | `core` (language built-ins), `web` (web-platform globals), `node`        |
| `instMethods` / `instProps`     | Own function / non-function keys on `prototype` (getters count as props) |
| `staticMethods` / `staticProps` | Own function / non-function keys on the constructor or namespace         |
| `total`                         | Sum of the four counts                                                   |

## Counting rules

- Own keys only, no prototype-chain walk. Typed arrays inherit from `%TypedArray%`, which has its own row.
- Skipped: `constructor`, `Symbol.toStringTag`, and `length`, `name`, `prototype`, `arguments`, `caller` on constructors.
- Other well-known symbols (`Symbol.iterator`, `Symbol.species`, ...) are counted.
- Constructors nested in namespaces (`Intl.*`, `Temporal.*`) get their own class rows and are not counted as namespace methods.
- Optional globals (`Float16Array`, `DisposableStack`, ...) are skipped if the runtime lacks them.

## Notes

- The `Temporal (total)` row sums all Temporal classes plus `Temporal.Now`.
- Counts depend on the Node/V8 version.

## License

MIT — see [LICENSE](LICENSE) for details.

## Links

| Resource    | URL                                        |
| ----------- | ------------------------------------------ |
| GitHub      | https://github.com/xcfio/counter-js        |
| Bug reports | https://github.com/xcfio/counter-js/issues |
| Help        | https://dsc.gg/xcfio                       |

---

Made with ❤️ by [xcfio](https://github.com/xcfio)
