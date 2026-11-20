The heap is the large, unordered region of memory where the engine stores objects, arrays, functions and closures. The garbage collector cleans it.

## Stack vs heap

- **Call stack:** small and ordered. It holds execution contexts: local variables, arguments and where to return to. Memory is freed automatically when a function returns.
- **Heap:** big and unstructured. Anything that can outlive a function call or grow in size lives here. Memory is freed only by the garbage collector.

A variable holding an object does not contain the object. It holds a **reference** (an address) pointing into the heap.

```js
const a = { count: 1 };
const b = a;          // copies the reference, not the object
b.count = 2;
console.log(a.count); // 2  (one object, two references)

let x = 1;
let y = x;            // primitives are copied by value
y = 2;
console.log(x);       // 1
```

## A note on "primitives live on the stack"

That rule is a useful mental model but not literally true. In V8, small integers (Smis) are stored directly, while strings, big numbers and BigInts are heap objects. What actually matters is that primitives are **immutable** and behave as if copied by value, while objects are shared by reference.

## Inside V8's heap

V8 splits the heap into spaces:

- **New space (young generation):** new objects, collected often and quickly.
- **Old space:** objects that survived several collections.
- **Large object space:** objects too big to move around cheaply.
- **Code space:** compiled machine code from the JIT.

Each object also points to a **hidden class** (map) that describes its shape, which helps the JIT access properties fast.

> **Interview tip:** Use the `const a = {}; const b = a;` example to explain reference vs value, and why `const` objects can still be changed.
