Every value in JavaScript goes through three steps: memory is allocated, used, then released. The engine does the first and last steps for you.

## 1. Allocate

Memory is reserved automatically when you create a value. Engines use two areas:

- **Stack**: small, fast, fixed-size data tied to a function call, such as primitive locals and references (pointers) to objects.
- **Heap**: a large, flexible area for objects, arrays and functions, whose size can grow and whose lifetime may outlast the call that created them.

```js
function makeUser() {
  const age = 25;                 // primitive: lives with the call's frame
  const user = { name: "Mina" };  // object: stored in the heap, `user` holds a reference
  return user;
}

const u = makeUser(); // makeUser's frame is gone, but the object lives on via `u`
```

(This stack/heap split is a mental model; engines may move values around for optimization, and closure variables live in the heap.)

## 2. Use

Reading and writing variables and properties is the "use" step. Because objects are accessed by reference, two variables can share one heap object:

```js
const a = { count: 1 };
const b = a;
b.count = 2;
console.log(a.count); // 2 - same object
```

## 3. Release

When a function returns, its stack frame is popped immediately. Heap objects are freed later by the garbage collector, once nothing can reach them anymore. You cannot free memory manually; you can only drop references (for example, set a variable to `null`).

Memory leaks happen when you keep references you no longer need, so step 3 never happens for those objects.

> **Interview tip:** Name the three steps and explain that JavaScript automates allocation and release, but leaks still occur when references are kept alive by mistake.
