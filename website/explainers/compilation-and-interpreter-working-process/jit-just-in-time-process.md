JIT compilation lets a JavaScript engine start running bytecode quickly, then recompile hot code into fast machine code while the program runs.

## The pipeline in V8

1. **Parse**: the source text is split into tokens and checked for syntax errors.
2. **AST**: the parser builds an Abstract Syntax Tree, a tree describing the structure of your code.
3. **Bytecode (Ignition)**: the AST is turned into compact bytecode, which the Ignition interpreter runs right away.
4. **Profiling**: while running, the engine records feedback: which functions are "hot" and what types they see (for example, "`a` and `b` were always numbers").
5. **Optimized machine code (TurboFan)**: hot functions are compiled by TurboFan into machine code that assumes those types hold.
6. **Deoptimization**: if an assumption breaks, the engine throws away the optimized code and falls back to bytecode. It may optimize again later with new feedback.

The "recompile" loop in the notes is steps 4 to 6 repeating. (Newer V8 versions also add middle tiers such as Sparkplug and Maglev, but the idea is the same.)

## Deoptimization example

```js
function add(a, b) {
  return a + b;
}

for (let i = 0; i < 100000; i++) {
  add(i, 1); // always numbers: add() gets optimized for numbers
}

console.log(add("1", 2)); // "12" - a string breaks the assumption, so add() is deoptimized
```

The result is still correct; deoptimization only costs speed, never correctness.

## Why it matters for your code

Functions that always receive the same types of values (and objects with the same shape) stay optimized. Mixing types in a hot function causes repeated deoptimization.

> **Interview tip:** Walk through parse, AST, bytecode, profile, optimize, deoptimize, and stress that deoptimization happens when type assumptions turn out wrong.
