Garbage collection automatically frees heap memory that your program can no longer reach. Most engines use mark-and-sweep with generations.

## Reachability and roots

The garbage collector starts from **roots**: global variables, the variables of functions currently on the call stack, and a few engine internals. Anything that can be reached by following references from a root is alive. Everything else is garbage.

```js
let user = { name: "Neha" };
let alias = user;

user = null;  // object still reachable through alias
alias = null; // now unreachable: eligible for collection
```

## Mark and sweep

1. **Mark**: walk from the roots and mark every object reached.
2. **Sweep**: free every object that was not marked.

Because it works on reachability, mark-and-sweep handles circular references: two objects pointing to each other are both freed if no root reaches them. (Old reference-counting collectors leaked in that case.)

## Generational GC

Most objects die young. V8 splits the heap into a **young generation**, collected often and cheaply, and an **old generation** for objects that survived a few collections, collected less often. Much of the work runs incrementally or on background threads to avoid long pauses. You cannot trigger or control GC from normal code.

## Common memory leaks

- Accidental globals (assigning to an undeclared variable in sloppy mode).
- Timers or `setInterval` callbacks that are never cleared.
- Event listeners left on elements you no longer use.
- Caches (arrays, objects, `Map`) that only grow. A `WeakMap` lets keys be collected.
- Closures or detached DOM nodes kept alive by stray references.

> **Interview tip:** Say GC is based on reachability from roots, not on "is this variable used", and give one leak example such as an uncleared interval.
