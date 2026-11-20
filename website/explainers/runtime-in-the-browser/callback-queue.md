Finished async work waits in queues until the call stack is empty. Microtasks always run before the next macrotask (task).

## Two kinds of queues

- **Task queue (macrotask, often called "the callback queue"):** `setTimeout`, `setInterval`, DOM events, network and I/O callbacks, `MessageChannel`.
- **Microtask queue:** promise `.then`, `.catch` and `.finally` callbacks, code after `await`, `queueMicrotask`, `MutationObserver`.

`requestAnimationFrame` is neither. Its callbacks run in the rendering step, just before the browser paints.

## The priority rule

After each task finishes, the event loop **empties the entire microtask queue**, including microtasks added during that process. Only then does it take the next single task.

```js
setTimeout(() => console.log("timeout"), 0);
queueMicrotask(() => console.log("microtask"));
Promise.resolve().then(() => console.log("promise"));
console.log("sync");

// sync
// microtask
// promise
// timeout
```

Both microtasks run (in the order they were queued) before the timer, even though the timer was scheduled first.

## Watch out for starvation

Because microtasks drain completely, a microtask that keeps adding more microtasks will block timers, clicks and rendering forever:

```js
function loop() {
  Promise.resolve().then(loop); // the page freezes, tasks never get a turn
}
```

A recursive `setTimeout` does not have this problem, because each call goes to the back of the task queue.

> **Interview tip:** Name the two queues and their priority: run all microtasks, then one macrotask, then repeat.
