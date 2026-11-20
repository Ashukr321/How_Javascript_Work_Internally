Answers on where JavaScript stores data, how mark-and-sweep garbage collection works, and the common causes of memory leaks.

### What are the two locations where JavaScript allocates memory?

The stack and the heap. The stack holds execution context frames with primitives and references; it is fast, fixed-size per frame and freed automatically when a function returns. The heap holds objects, arrays, functions and closures, which can grow dynamically and are reclaimed by the garbage collector once unreachable. (Engines may optimize, for example V8 stores small integers directly and can keep captured variables on the heap.)

```js
let age = 30;              // primitive value in the frame
let user = { name: "A" };  // reference in the frame -> object in the heap
let copy = user;           // copies the reference, same heap object
copy.name = "B";
console.log(user.name);    // B
```

### What is the Mark-and-Sweep algorithm?

It is the garbage collection algorithm used by modern engines. Starting from the roots (global object, the current call stack, active closures), the collector marks every object it can reach by following references; then it sweeps the heap and frees every unmarked object. Because it is based on reachability, circular references that are no longer reachable are collected, unlike with simple reference counting. V8 additionally compacts memory and runs marking incrementally and concurrently to reduce pauses.

```js
let a = { };
let b = { };
a.ref = b;
b.ref = a;   // cycle
a = b = null; // cycle unreachable from roots -> collected
```

### What can cause a memory leak in JavaScript?

A leak happens when memory is still reachable even though the program no longer needs it. Common causes: accidental globals (assigning to an undeclared variable in sloppy mode), timers or intervals that are never cleared, event listeners never removed, closures holding on to large objects, detached DOM nodes still referenced from JS, and caches or Maps that grow forever (a `WeakMap` or `WeakRef` can help).

```js
function start() {
  const big = new Array(1e6).fill("x");
  setInterval(() => console.log(big.length), 1000); // never cleared: big lives forever
}
```
