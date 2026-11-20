The garbage collector frees objects your program can no longer reach. Reachability, not "is it still needed", decides what gets removed.

## Reachability is the real rule

The GC starts from roots: the global object, the variables on the current call stack and active closures. Anything it can reach by following references from a root is kept. Everything else is garbage.

Setting a variable to `null` does not delete an object. It only removes one reference to it:

```js
let user = { name: "Ashu" };
let admin = user;        // a second reference to the same object
user = null;
console.log(admin.name); // Ashu  (still reachable, so not collected)

admin = null;            // no references left, so the object can be collected
```

## How V8 does it

V8's collector (called Orinoco) is generational, because most objects die young:

- **Young generation:** new objects go here. A fast "scavenger" copies the survivors out and throws the rest away.
- **Old generation:** objects that survive a few rounds move here. They are cleaned by **mark-sweep-compact**: mark everything reachable, sweep the unmarked memory, then compact to reduce fragmentation.

Much of this work runs incrementally or on helper threads, so the page pauses less.

## What you cannot control

You cannot force or schedule a collection, and you cannot know exactly when an object is freed. Leaks still happen when something stays reachable by accident: forgotten `setInterval` callbacks, event listeners that were never removed, growing global caches, or closures holding large objects.

> **Interview tip:** Explain that mark-and-sweep handles circular references (two objects pointing at each other but unreachable from a root), which simple reference counting cannot.
