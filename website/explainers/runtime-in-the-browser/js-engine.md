A JavaScript engine is the program that parses and runs your code. It provides the heap and call stack, and follows the ECMAScript specification.

## The major engines

- **V8:** Chrome, Edge, Node.js, Deno
- **SpiderMonkey:** Firefox
- **JavaScriptCore:** Safari, Bun

They all implement the same **ECMAScript** standard, so the core language behaves the same everywhere. They differ in internals and performance tricks.

## What is inside

- **Heap:** where objects, arrays and functions are stored.
- **Call stack:** tracks execution contexts while functions run.
- **Pipeline:** parser (source to AST), interpreter (V8's Ignition, which produces bytecode), and optimizing JIT compilers (V8's TurboFan) for hot code.
- **Garbage collector:** frees heap memory that is no longer reachable.

## What is not inside

The engine knows nothing about the web page. `setTimeout`, `fetch`, `document` and even `console` come from the host environment (the browser or Node.js), not from ECMAScript.

```js
// Part of the language: works in every engine
console.log(Math.max(3, 1, 2)); // 3

// Provided by the host, not the engine
console.log(typeof setTimeout); // function   (browser and Node.js)
console.log(typeof document);   // object in a browser, undefined in Node.js
```

## Engine vs runtime

**Runtime = engine + host APIs + event loop.** Chrome and Node.js share V8, but they are different runtimes: Chrome adds the DOM and Web APIs, while Node.js adds `fs`, `process` and libuv for I/O.

> **Interview tip:** Be clear that the engine only runs ECMAScript. Timers, the DOM and the event loop are provided by the runtime around it.
