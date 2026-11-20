JavaScript runs your code on one thread with one call stack, so only one piece of JavaScript runs at a time. Long work blocks everything else.

## One call stack, one task at a time

The engine has a single call stack. While a function is running, nothing else in your JavaScript can run: no click handlers, no timers, no promise callbacks. In the browser this is the main thread, which also handles rendering. A long loop therefore freezes the page.

```js
console.log("start");
setTimeout(() => console.log("timer"), 0);

const end = Date.now() + 2000;
while (Date.now() < end) {} // blocks the only thread for 2 seconds

console.log("end");
// start
// end
// timer   (it had to wait, even with a 0 ms delay)
```

## But the runtime is not single-threaded

The browser and Node.js use many threads behind the scenes for networking, timers, file access, decoding and even parts of garbage collection. JavaScript hands slow work to them and gets the result back later through the event loop. That is how one thread can still handle many requests at once.

## Getting real parallelism

- **Web Workers** (browser) and **worker_threads** (Node.js) run JavaScript on extra threads.
- Each worker has its own call stack, heap and event loop. Workers do not share variables. They talk using `postMessage` (or share raw memory with `SharedArrayBuffer`).
- Workers cannot touch the DOM.

## Why single-threaded?

It keeps things simple. There are no locks and no two threads changing the same DOM node at once. The cost is that you must keep each task short.

> **Interview tip:** Say "JavaScript execution is single-threaded, but the runtime is not", then explain how Web APIs and the event loop make async work possible.
