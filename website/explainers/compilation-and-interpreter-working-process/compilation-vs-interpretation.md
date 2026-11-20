A compiler translates all of your code before it runs; an interpreter translates and runs it line by line. Modern JavaScript engines do both.

## Compilation

A compiler reads the whole program up front and turns it into machine code (or another lower-level format). Only after that step finishes does the program run. Languages like C and Rust work this way.

- Pro: the output is fast, because the translation work is already done.
- Con: you wait for the build, and the compiler can't know how the code will actually be used at runtime.

## Interpretation

An interpreter reads the source and executes it piece by piece, with no separate build step. Early JavaScript engines worked like this.

- Pro: code starts running almost immediately.
- Con: the same code is translated again every time it runs, which is slow in hot loops.

```js
function add(a, b) {
  return a + b;
}

for (let i = 0; i < 1000000; i++) {
  add(i, 1); // a pure interpreter re-translates this call a million times
}
```

## Where JavaScript fits

JavaScript is often called "interpreted", but that is outdated. Engines like V8 (Chrome, Node.js) use Just-In-Time (JIT) compilation: they first interpret quick-to-make bytecode so the page starts fast, then compile the hot parts (like `add` above) into optimized machine code while the program is running. You get fast startup and fast long-running code.

Note that even before running, the engine parses the whole script once. That is why a syntax error anywhere in a file stops the entire file from running, even the lines above the error.

> **Interview tip:** Say "JavaScript is JIT-compiled" rather than "interpreted", and explain that the engine mixes an interpreter (fast start) with an optimizing compiler (fast hot code).
