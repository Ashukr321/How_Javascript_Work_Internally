Web APIs are features the browser gives JavaScript, like timers, fetch and the DOM. They are not part of the language, and they run outside the engine.

## Common Web APIs

- **DOM:** `document`, `querySelector`, `addEventListener`
- **Timers:** `setTimeout`, `setInterval`
- **Network:** `fetch`, `XMLHttpRequest`, `WebSocket`
- **Storage:** `localStorage`, `sessionStorage`, IndexedDB
- **Others:** `console`, geolocation, Web Workers, `requestAnimationFrame`

They are available as globals on `window`, which is why they feel like part of JavaScript.

## How they work with the engine

When you call a Web API, the engine just starts the request and moves on. The browser does the real work (counting the timer, waiting for the network) on its own threads. When the work is done, the browser queues your callback, and the event loop runs it once the call stack is empty.

```js
console.log("A");

setTimeout(() => {
  console.log("C"); // the browser counted the 1 second, not the engine
}, 1000);

console.log("B");
// A
// B
// C  (about 1 second later)
```

The engine never paused. Line 3 handed the timer to the browser, and `"B"` printed right away.

## Outside the browser

Node.js does not have the DOM or `localStorage`. It provides its own host APIs instead, such as `fs`, `http` and `process`, backed by the libuv library. Some APIs like `setTimeout`, `fetch` and `console` exist in both, but they are separate implementations.

> **Interview tip:** If asked "is `setTimeout` part of JavaScript?", answer no: it is a Web API provided by the browser (and separately by Node.js).
