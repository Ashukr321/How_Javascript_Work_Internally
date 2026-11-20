A shallow copy duplicates only the top level, so nested objects are still shared. A deep copy duplicates every level.

## Shallow copy

Spread (`{...obj}`, `[...arr]`) and `Object.assign` create a new outer object, but nested objects are copied by reference.

```js
const original = { name: "Kiran", address: { city: "Pune" } };
const copy = { ...original }; // same as Object.assign({}, original)

copy.name = "Dev";
copy.address.city = "Delhi";

console.log(original.name);         // "Kiran" - top level is independent
console.log(original.address.city); // "Delhi" - nested object is shared
```

## Deep copy with structuredClone

`structuredClone` is built into modern browsers and Node.js 17+. It copies every level and handles `Date`, `Map`, `Set` and circular references.

```js
const deep = structuredClone(original);
deep.address.city = "Mumbai";
console.log(original.address.city); // "Delhi" - unaffected
```

It cannot clone functions or DOM nodes (it throws a `DataCloneError`), and class instances come back as plain objects.

## JSON pitfalls

`JSON.parse(JSON.stringify(obj))` was the old trick, but it silently loses data:

```js
const data = { when: new Date(0), fn() {}, missing: undefined, big: NaN };
console.log(JSON.parse(JSON.stringify(data)));
// { when: "1970-01-01T00:00:00.000Z", big: null }
```

Dates become strings, functions and `undefined` disappear, `NaN` and `Infinity` become `null`, and circular references throw a `TypeError`.

> **Interview tip:** Explain that spread is shallow, then recommend `structuredClone` for deep copies and list what the JSON trick loses.
