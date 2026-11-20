The call stack tracks which function is running right now. Each call pushes an execution context, and each return pops it off (last in, first out).

## Execution contexts on the stack

When a script starts, the **global execution context** goes on the bottom of the stack. Every function call creates a new **function execution context** (its variables, `this`, and where to return) and pushes it on top. When the function returns, its context is popped and control goes back to the one below.

```js
function first() {
  second();
  console.log("first done");
}
function second() {
  third();
  console.log("second done");
}
function third() {
  console.log("third done");
}

first();
// third done
// second done
// first done
```

Stack over time: `global` then `global, first` then `global, first, second` then `global, first, second, third`, and then it unwinds in reverse.

## Stack overflow

The stack has a fixed size. Recursion without a base case keeps pushing frames until there is no room left:

```js
function forever() {
  forever();
}
forever(); // RangeError: Maximum call stack size exceeded
```

## Why it matters

- **Error stack traces** are a snapshot of the call stack at the moment of the error.
- **One stack means one thing at a time.** Async callbacks wait in a queue until the stack is empty, which is the event loop's job.
- In DevTools, pause on a breakpoint and look at the "Call Stack" panel to see this live.

> **Interview tip:** Explain that async callbacks never interrupt running code. They run only after the call stack is empty.
