The Global Execution Context is the first context created when a script runs. It holds top-level variables and stays at the bottom of the call stack.

## What it contains

- **Variable environment**: top-level `var` declarations and function declarations, plus `let`/`const` in a separate declarative record.
- **Scope chain**: just the global scope itself, because there is nothing outside it.
- **this**: in a browser script it is `window`; in Node.js CommonJS modules it is `module.exports` (`{}`); in ES modules it is `undefined`.

There is no `arguments` object, because no function was called to create this context.

## var vs let at the top level

In a classic browser script, top-level `var` and function declarations become properties of the global object. `let` and `const` do not.

```js
// classic <script> in a browser (not a module)
var a = 1;
let b = 2;
function greet() {}

console.log(window.a);     // 1
console.log(window.b);     // undefined
console.log(window.greet); // function greet() {}
console.log(this === window); // true
```

## Lifetime

The GEC is created in two phases like any context: memory creation (hoisting) first, then code execution. It is pushed onto the call stack first and is only removed when the program ends, which in a browser means when the page is closed. Every function call pushes a new context on top of it.

> **Interview tip:** Mention that only one GEC exists per program, and that `this` at the top level depends on the environment (browser script, Node CommonJS, or ES module).
