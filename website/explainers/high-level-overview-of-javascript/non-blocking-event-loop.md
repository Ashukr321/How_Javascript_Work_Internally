JavaScript stays responsive by passing slow work like timers and network calls to the runtime, then running callbacks later through the event loop.

## Non-blocking, step by step

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="/website/public/diagrams/async-callback-dark.svg">
  <img src="/website/public/diagrams/async-callback-light.svg" alt="Async API call, the runtime waits, the callback is queued, then it runs on the call stack once the stack is empty">
</picture>

<details>
<summary>Text version</summary>

1. Your code calls an async API such as `setTimeout` or `fetch`.
2. The runtime (browser or Node.js) does the waiting off the main thread.
3. When the work is done, a callback is put in a queue.
4. The event loop moves the callback onto the call stack once the stack is empty.

</details>

So the single thread never sits idle waiting for a network reply. It keeps running other code.

## Microtasks run before tasks

There are two main queues. **Microtasks** (promise callbacks, `queueMicrotask`) are all processed as soon as the current code finishes. **Tasks** (`setTimeout`, events, I/O) run one at a time after that.

```js
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");

// 1
// 4
// 3   (microtask)
// 2   (task)
```

The synchronous code runs first, then the promise callback, then the timer, even though the timer delay is 0.

## What non-blocking does not mean

It only applies to I/O and waiting. CPU-heavy JavaScript (a huge loop, parsing a giant JSON string) still blocks the thread, because it runs on the call stack. For that, split the work into chunks or move it to a Web Worker.

A timer delay is also a minimum, not a guarantee. The callback runs only when the stack is free.

> **Interview tip:** Practice predicting output order for mixes of sync code, `setTimeout` and promises. It is one of the most common JavaScript interview questions.
