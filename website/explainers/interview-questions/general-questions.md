Short, interview-ready answers to the core questions on stack vs heap, the event loop, hoisting, scope, GC, execution contexts, `this` and copying.

### What is the difference between the Call Stack and the Heap?

The call stack is an ordered LIFO structure that tracks which function is running: each call pushes an execution context (frame), and returning pops it. The heap is a large, unstructured region where objects, arrays, functions and closures live. The stack holds primitives and references for the current frames; the heap holds the objects those references point to, and is cleaned up by the garbage collector rather than by returning.

```js
function f() {
  let n = 1;          // primitive in the frame
  let obj = { a: 1 }; // reference in the frame, object on the heap
}
```

### How does the Event Loop handle asynchronous operations?

JavaScript runs on one thread, so async work (timers, network, I/O) is handed to the host (browser Web APIs or Node's libuv). When that work finishes, its callback is queued. The event loop waits until the call stack is empty, then runs all queued microtasks, then takes one macrotask, drains microtasks again, and repeats (with rendering in between in browsers).

### What is Hoisting in JavaScript?

Hoisting is the effect of the creation phase: before code runs, the engine registers all declarations in their scope. Function declarations are fully initialized, `var` is initialized to `undefined`, and `let`/`const`/`class` are created but left uninitialized (the TDZ) until their declaration line runs.

```js
console.log(a);   // undefined
console.log(sum(1, 2)); // 3
var a = 5;
function sum(x, y) { return x + y; }
console.log(b);   // ReferenceError: Cannot access 'b' before initialization
let b = 1;
```

### Explain the Scope Chain and Lexical Environment.

A lexical environment is a record of the variables declared in a scope plus a reference to its outer (parent) environment. That outer reference is fixed by where the code is written, not where it is called. When a variable is looked up, the engine checks the current environment, then follows the outer references up to the global scope; this linked path is the scope chain, and failing at the end throws a ReferenceError.

```js
const x = "global";
function outer() {
  const y = "outer";
  function inner() { console.log(x, y); } // found via scope chain
  inner();
}
outer(); // global outer
```

### How does Garbage Collection work in JavaScript?

Memory is reclaimed automatically based on reachability: anything that cannot be reached from the roots (global object, current stack, active closures) is garbage. Engines use mark-and-sweep (mark everything reachable from roots, free the rest). V8 adds a generational scheme: a fast "scavenger" for the young generation where most objects die quickly, and an incremental/concurrent mark-compact collector for the old generation.

### What are the different types of Execution Contexts?

There are three: the Global Execution Context (created once when the script starts), a Function Execution Context (created on every function call), and the Eval Execution Context (code run inside `eval`). Modules also get their own module environment. Each context goes through a creation phase and an execution phase and is pushed on the call stack.

### What is the `this` keyword and how does its value change?

`this` is decided by how a function is called, not where it is defined. A method call `obj.fn()` sets `this` to `obj`; a plain call `fn()` gives `undefined` in strict mode (the global object otherwise); `call`/`apply`/`bind` set it explicitly; `new` sets it to the new object. Arrow functions have no own `this` and use the `this` of their enclosing lexical scope.

```js
"use strict";
const obj = {
  name: "A",
  regular() { return this.name; },
  delayed() { return [1].map(() => this.name); }, // arrow uses delayed's this
};
const fn = obj.regular;
console.log(obj.regular()); // "A"
console.log(obj.delayed()); // ["A"]
fn();                       // TypeError: Cannot read properties of undefined
```

### Explain the difference between Shallow Copy and Deep Copy.

A shallow copy duplicates only the top level; nested objects are still shared by reference. A deep copy recursively duplicates every level so the copies are fully independent. Spread and `Object.assign` are shallow; `structuredClone` is a built-in deep copy (handles Dates, Maps and cycles, but not functions or DOM nodes). `JSON.parse(JSON.stringify(x))` is a lossy deep copy that drops functions/undefined and breaks Dates.

```js
const a = { n: 1, inner: { v: 1 } };
const shallow = { ...a };
const deep = structuredClone(a);
a.inner.v = 99;
console.log(shallow.inner.v); // 99
console.log(deep.inner.v);    // 1
```
