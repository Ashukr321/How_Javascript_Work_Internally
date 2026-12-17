The event loop is the runtime's scheduler. When the call stack is empty, it decides which queued callback runs next and when the page gets repainted.

## One turn of the loop

In the browser, each turn looks roughly like this:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="/website/public/diagrams/event-loop-dark.svg">
  <img src="/website/public/diagrams/event-loop-light.svg" alt="One turn of the event loop: take one task, run all microtasks, render if it is time, then repeat">
</picture>

<details>
<summary>Text version</summary>

1. Take **one** task from the task queue (a timer, a click, a network callback) and run it until the call stack is empty.
2. Run **all** microtasks (promise callbacks, `queueMicrotask`), including any added during this step.
3. If it is time to render: run `requestAnimationFrame` callbacks, recalculate styles and layout, and paint.
4. Repeat.

</details>

Running your whole script for the first time counts as the first task.

## Predicting the order

```js
console.log("script start");

setTimeout(() => console.log("setTimeout"), 0);

Promise.resolve()
  .then(() => console.log("promise 1"))
  .then(() => console.log("promise 2"));

console.log("script end");

// script start
// script end
// promise 1
// promise 2
// setTimeout
```

The script is the current task, so both `console.log` lines run first. Then the microtask queue drains: `promise 1` runs and queues `promise 2`, which also runs in the same step. Only then does the loop pick the next task, the timer.

## Why it matters

- The browser can only paint **between** tasks. A long task (over about 50 ms) makes the page feel frozen.
- `setTimeout(fn, 0)` means "run after the current task and its microtasks", not "run now".
- Node.js has its own event loop (libuv) with phases such as timers, poll and check, but the same idea applies: microtasks run between callbacks.

> **Interview tip:** Describe the loop as "one task, all microtasks, maybe render, repeat", then use it to explain any output-order puzzle.
