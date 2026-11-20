An execution context is the environment in which a piece of JavaScript runs: its variables, its scope chain and its `this` value.

## Two kinds

- **Global Execution Context (GEC)**: created once when the script starts.
- **Function Execution Context (FEC)**: created every time a function is called. Calling the same function twice creates two separate contexts.

(Code passed to `eval` also gets its own context, but you rarely need to think about it.)

## Two phases

Every context is set up in two phases:

1. **Memory creation phase**: the engine scans the code and reserves memory. `var` variables are set to `undefined`, function declarations are stored in full, and `let`/`const` are registered but left uninitialized.
2. **Code execution phase**: the code runs line by line, assigning real values and calling functions.

```js
console.log(x);      // undefined (memory phase set it)
console.log(sum(2)); // 4 (function was stored in full)

var x = 10;
function sum(n) {
  return n + n;
}
console.log(x);      // 10 (execution phase assigned it)
```

## The call stack

The engine tracks contexts with the call stack, a last-in, first-out list:

```js
function first() {
  second();
  console.log("first done");
}
function second() {
  console.log("second done");
}
first();
// second done
// first done
```

The stack grows as GEC, then `first`, then `second`. When `second` returns, its context is popped and `first` continues. When the stack holds only the GEC, the script's synchronous work is finished. Too many nested calls without returning causes "Maximum call stack size exceeded".

> **Interview tip:** Explain that a new execution context is created per call, not per function definition, and that each one goes through memory creation before execution.
