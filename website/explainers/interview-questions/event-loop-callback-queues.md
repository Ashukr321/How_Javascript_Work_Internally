Answers on the event loop, the call stack, microtask and macrotask queues, nextTick, timers, requestAnimationFrame and output-order puzzles.

### What is the Event Loop and why does JavaScript need it?

JavaScript executes on a single thread with one call stack, so it cannot block while waiting for timers, network or I/O. The event loop is the runtime mechanism that lets slow work happen in the background and then schedules the callbacks back onto the thread. It repeatedly checks: if the call stack is empty, run all microtasks, then take the next macrotask, and (in browsers) render when needed.

### What is the Call Stack's role in the Event Loop?

The call stack is where code actually runs. The event loop only moves a queued callback onto the stack when the stack is completely empty, so synchronous code always finishes first. A long synchronous task therefore blocks every callback, rendering and user input until it finishes.

```js
setTimeout(() => console.log("timer"), 0);
const end = Date.now() + 1000;
while (Date.now() < end) {} // blocks the stack for 1s
console.log("done");
// done
// timer   (only after the loop finishes)
```

### What are the different types of callback/task queues, and which callbacks go into each?

The microtask queue holds Promise reactions (`.then`/`.catch`/`.finally`), `await` continuations, `queueMicrotask` and `MutationObserver` callbacks. The macrotask (task) queue holds `setTimeout`, `setInterval`, I/O, UI events, `MessageChannel` and network callbacks. Browsers also have an animation frame list for `requestAnimationFrame`. Node.js splits macrotasks into event loop phases (timers, poll/I/O, check for `setImmediate`, close) and has a separate `process.nextTick` queue.

### What is the Microtask Queue, and which callbacks are queued there (Promise `.then`/`.catch`/`.finally`, `queueMicrotask`, `async/await`)?

The microtask queue is a high-priority queue that is drained completely whenever the call stack empties, before the next macrotask or render. Promise handlers are queued when their promise settles, `queueMicrotask(fn)` queues `fn` directly, and the code after an `await` resumes as a microtask. Code before the first `await` in an async function runs synchronously.

```js
async function run() {
  console.log("1");
  await null;
  console.log("3"); // microtask
}
run();
queueMicrotask(() => console.log("4"));
console.log("2");
// 1
// 2
// 3
// 4
```

### What is the Macrotask (Callback/Task) Queue, and which callbacks are queued there (`setTimeout`, `setInterval`, `setImmediate`, I/O, UI rendering)?

The macrotask queue holds callbacks for discrete units of work: `setTimeout` and `setInterval` timers, `setImmediate` (Node only), I/O completions, DOM events and messages. The event loop takes only one macrotask per iteration, then drains microtasks. Rendering (style, layout, paint) is not a queued task but a separate step the browser performs between tasks, usually around 60 times per second.

### Between a Macrotask and a Microtask, which one does the Event Loop always process first, and how many microtasks are drained per loop tick?

Once the current synchronous code (itself a macrotask, such as the main script) finishes, all pending microtasks run before the next macrotask. The entire microtask queue is drained per tick, including microtasks added while draining, while only one macrotask is taken per iteration.

```js
setTimeout(() => console.log("T1"), 0);
setTimeout(() => console.log("T2"), 0);
Promise.resolve().then(() => {
  console.log("M1");
  Promise.resolve().then(() => console.log("M2"));
});
// M1
// M2
// T1
// T2
```

### Why does `setTimeout(fn, 0)` still run after a `Promise.resolve().then(fn)`?

`setTimeout` puts its callback in the macrotask queue, and a delay of 0 is only a minimum (browsers also clamp nested timers to about 4ms). `Promise.resolve().then` queues a microtask, and the microtask queue is fully drained as soon as the stack empties, before the loop ever picks the next macrotask. So the promise callback always wins, regardless of which line comes first.

```js
setTimeout(() => console.log("timeout"), 0);
Promise.resolve().then(() => console.log("promise"));
// promise
// timeout
```

### What queue does `process.nextTick()` use in Node.js, and how does it differ from the Microtask Queue?

`process.nextTick` uses Node's own nextTick queue, which is separate from the V8 Promise microtask queue. In CommonJS, Node drains the whole nextTick queue first, then the Promise microtask queue, after each callback/phase operation. So nextTick callbacks run before Promise callbacks, and recursive nextTick calls can starve I/O. (In an ES module the main code itself runs as a microtask, so a top-level Promise can run before a top-level nextTick.)

```js
// Node.js, CommonJS
Promise.resolve().then(() => console.log("promise"));
process.nextTick(() => console.log("nextTick"));
console.log("sync");
// sync
// nextTick
// promise
```

### What is the difference between `setTimeout` and `setInterval` in terms of the Event Loop?

`setTimeout` schedules one macrotask after at least the given delay. `setInterval` keeps scheduling a macrotask every interval until cleared; the delay is measured between scheduled starts, so if callbacks run long they bunch up (missed ticks are not queued repeatedly). A recursive `setTimeout` guarantees a fixed gap after each run finishes, which is safer for slow work.

```js
const id = setInterval(() => console.log("tick"), 1000); // every ~1s until cleared
setTimeout(() => clearInterval(id), 3500);               // tick, tick, tick
```

### What are Animation Frame callbacks (`requestAnimationFrame`), and where do they fit relative to microtasks and macrotasks?

`requestAnimationFrame` callbacks run once per frame, right before the browser recalculates style, lays out and paints, and only when a render is due (about every 16.7ms at 60Hz, paused in background tabs). They are not part of the macrotask queue: they run in the rendering step that happens between tasks, after the microtask queue has been drained. Microtasks queued inside a rAF callback run right after that callback, before the paint. Relative to a `setTimeout(fn, 0)`, the order is not guaranteed because it depends on when the next frame falls.

```js
setTimeout(() => console.log("timeout"), 0);
requestAnimationFrame(() => console.log("rAF"));
Promise.resolve().then(() => console.log("micro"));
// micro
// then "timeout" and "rAF" in either order (usually timeout first)
```

### Can microtasks starve macrotasks? What happens if a microtask keeps queuing more microtasks?

Yes. Because the event loop drains the microtask queue completely, including newly added microtasks, a microtask that keeps scheduling another never lets the loop reach the next macrotask or a render. Timers never fire, the page freezes and stops responding, without a stack overflow since each call finishes. The same applies to recursive `process.nextTick` in Node.

```js
function loop() { queueMicrotask(loop); }
setTimeout(() => console.log("never runs"), 0);
loop(); // page hangs, the timeout never fires
```

### Given a code snippet mixing `console.log`, `setTimeout`, and `Promise.then`, can you predict the exact output order?

Run all synchronous code first (including Promise executors and code before the first `await`), then drain microtasks in the order they were queued, then run one macrotask and drain its microtasks, and so on.

```js
console.log("1");
setTimeout(() => {
  console.log("2");
  Promise.resolve().then(() => console.log("3"));
}, 0);
new Promise((resolve) => {
  console.log("4"); // executor runs synchronously
  resolve();
}).then(() => {
  console.log("5");
  setTimeout(() => console.log("6"), 0);
});
Promise.resolve().then(() => console.log("7"));
console.log("8");
// 1
// 4
// 8
// 5
// 7
// 2
// 3
// 6
```
