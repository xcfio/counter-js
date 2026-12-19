type Source = "core" | "web" | "node"

interface Counts {
    instMethods: number
    instProps: number
    staticMethods: number
    staticProps: number
}

interface Row extends Counts {
    type: string
    kind: "class" | "namespace"
    source: Source
    total: number
}

const STATIC_SKIP = new Set<PropertyKey>(["length", "name", "prototype", "arguments", "caller"])
const PROTO_SKIP = new Set<PropertyKey>(["constructor", "arguments", "caller", Symbol.toStringTag])
// Function.prototype is itself a function: its own length/name are not members
const FN_PROTO_SKIP = new Set<PropertyKey>([...PROTO_SKIP, "length", "name"])

const desc = (o: object, k: PropertyKey) => Object.getOwnPropertyDescriptor(o, k)
const isFn = (o: object, k: PropertyKey): boolean => typeof desc(o, k)?.value === "function"
const isCtor = (o: object, k: PropertyKey): boolean => {
    const v: unknown = desc(o, k)?.value
    return typeof v === "function" && desc(v, "prototype") !== undefined
}
const empty = (): Counts => ({ instMethods: 0, instProps: 0, staticMethods: 0, staticProps: 0 })
const sum = (a: Counts, b: Counts): Counts => ({
    instMethods: a.instMethods + b.instMethods,
    instProps: a.instProps + b.instProps,
    staticMethods: a.staticMethods + b.staticMethods,
    staticProps: a.staticProps + b.staticProps
})

function countClass(Cls: object): Counts {
    const c = empty()
    const proto: unknown = desc(Cls, "prototype")?.value
    if ((typeof proto === "object" && proto !== null) || typeof proto === "function") {
        const skip = typeof proto === "function" ? FN_PROTO_SKIP : PROTO_SKIP
        for (const k of Reflect.ownKeys(proto)) {
            if (skip.has(k)) continue
            if (isFn(proto, k)) c.instMethods += 1
            else c.instProps += 1
        }
    }
    for (const k of Reflect.ownKeys(Cls)) {
        if (STATIC_SKIP.has(k) || k === Symbol.toStringTag) continue
        if (isFn(Cls, k)) c.staticMethods += 1
        else c.staticProps += 1
    }
    return c
}

// Namespace members that are constructors are returned separately, not counted as methods
function countNamespace(Obj: object): { counts: Counts; ctors: [string, object][] } {
    const counts = empty()
    const ctors: [string, object][] = []
    for (const k of Reflect.ownKeys(Obj)) {
        if (k === Symbol.toStringTag) continue
        if (isCtor(Obj, k) && typeof k === "string") {
            ctors.push([k, desc(Obj, k)!.value as object])
        } else if (isFn(Obj, k)) counts.staticMethods += 1
        else counts.staticProps += 1
    }
    return { counts, ctors }
}

const get = (name: string): object | undefined => {
    const v: unknown = Reflect.get(globalThis, name)
    return typeof v === "function" ? v : undefined
}

const WEB = new Set(["URL", "URLSearchParams", "TextEncoder", "TextDecoder", "AbortController", "EventTarget"])
const NODE = new Set(["Buffer"])
const sourceOf = (n: string): Source => (NODE.has(n) ? "node" : WEB.has(n) ? "web" : "core")

const names = [
    "Object",
    "Function",
    "Array",
    "String",
    "Number",
    "Boolean",
    "Symbol",
    "BigInt",
    "Date",
    "RegExp",
    "Error",
    "AggregateError",
    "Promise",
    "Map",
    "Set",
    "WeakMap",
    "WeakSet",
    "WeakRef",
    "FinalizationRegistry",
    "ArrayBuffer",
    "SharedArrayBuffer",
    "DataView",
    "Int8Array",
    "Uint8Array",
    "Uint8ClampedArray",
    "Int16Array",
    "Uint16Array",
    "Int32Array",
    "Uint32Array",
    "Float16Array",
    "Float32Array",
    "Float64Array",
    "BigInt64Array",
    "BigUint64Array",
    "DisposableStack",
    "AsyncDisposableStack",
    "Proxy",
    "Iterator",
    "Buffer",
    "URL",
    "URLSearchParams",
    "TextEncoder",
    "TextDecoder",
    "AbortController",
    "EventTarget"
]

const rows: Row[] = []
const add = (type: string, kind: Row["kind"], source: Source, c: Counts): void => {
    rows.push({ type, kind, source, ...c, total: c.instMethods + c.instProps + c.staticMethods + c.staticProps })
}

for (const n of names) {
    const Cls = get(n)
    if (Cls) add(n, "class", sourceOf(n), countClass(Cls))
}

// Shared parent of all typed arrays
add("%TypedArray%", "class", "core", countClass(Object.getPrototypeOf(Int8Array) as object))

// Plain namespaces; nested constructors (Intl.*) become their own rows
const namespaces: Record<string, object> = { Math, JSON, Reflect, Atomics, Intl }
for (const [name, Obj] of Object.entries(namespaces)) {
    const { counts, ctors } = countNamespace(Obj)
    add(name, "namespace", "core", counts)
    for (const [k, C] of ctors) add(`${name}.${k}`, "class", "core", countClass(C))
}

// Temporal: per-class rows + aggregate
let total = empty()
let classCount = 0
for (const k of Reflect.ownKeys(Temporal)) {
    if (typeof k !== "string") continue
    const v: unknown = Temporal[k as keyof typeof Temporal]
    if (typeof v === "function") {
        const c = countClass(v)
        add(`Temporal.${k}`, "class", "core", c)
        total = sum(total, c)
        classCount += 1
    } else if (typeof v === "object" && v !== null) {
        const { counts } = countNamespace(v)
        add(`Temporal.${k}`, "namespace", "core", counts)
        total = sum(total, counts)
    }
}
add(`Temporal (total: ${classCount} classes + Now)`, "namespace", "core", total)

rows.sort((a, b) => b.total - a.total)
console.table(rows)
