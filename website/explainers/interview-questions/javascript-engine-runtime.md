Answers on what a JavaScript engine is made of, how JIT compilation works, and how the engine relates to the runtime, Web APIs and task queues.

### What are the main components of a JavaScript Engine?

An engine has a parser that turns source into an Abstract Syntax Tree, an interpreter that compiles the AST to bytecode and runs it, and an optimizing compiler that turns hot code into machine code. It also owns the call stack and the memory heap with its garbage collector. In V8 these are the parser, Ignition (interpreter), TurboFan (optimizing compiler, with Sparkplug/Maglev as faster intermediate tiers) and Orinoco (GC).

### What is JIT (Just-In-Time) Compilation?

JIT compilation compiles code while the program runs instead of fully ahead of time. The engine starts by interpreting bytecode for a fast startup, collects type feedback on hot functions, and then compiles those to optimized machine code based on the observed types. If an assumption breaks (for example a function that always got numbers suddenly gets a string), the engine deoptimizes back to bytecode.

```js
function add(a, b) { return a + b; }
for (let i = 0; i < 1e6; i++) add(i, 1); // hot, optimized for numbers
add("x", "y"); // type changed -> may trigger deoptimization
```

### What is the difference between the JS Engine and the JS Runtime?

The engine (V8, SpiderMonkey, JavaScriptCore) only executes ECMAScript: it parses, compiles, runs code and manages the stack and heap. The runtime is the environment that embeds the engine and adds everything else: host APIs (DOM, `fetch`, timers, or `fs` in Node), the task queues and the event loop. Chrome and Node both use V8 but are different runtimes.

### What are Web APIs, and are they part of JavaScript itself?

Web APIs are features the browser provides to JavaScript, such as the DOM, `setTimeout`, `fetch`, `localStorage` and `XMLHttpRequest`. They are not part of the ECMAScript language; they are implemented by the browser (often in C++) and exposed as globals. That is why `document` exists in the browser but not in Node, which provides its own APIs like `fs` and `process` instead.

### What is the difference between the Microtask Queue and the Macrotask Queue?

Microtasks come from Promise reactions (`.then`/`.catch`/`.finally`, `await` continuations), `queueMicrotask` and `MutationObserver`. Macrotasks come from `setTimeout`, `setInterval`, I/O, UI events and message events. After each macrotask (and whenever the stack empties) the event loop drains the entire microtask queue before taking the next macrotask, so microtasks always have higher priority.

```js
setTimeout(() => console.log("macro"), 0);
Promise.resolve().then(() => console.log("micro"));
console.log("sync");
// sync
// micro
// macro
```
