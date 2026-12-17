Modern engines start running JavaScript right away with an interpreter, then compile hot code to fast machine code while it runs. That mix is JIT.

## Interpretation vs compilation

- **Interpreter:** reads code and runs it immediately. Fast to start, slower to run.
- **Ahead-of-time compiler (like C):** turns all the code into machine code before it runs. Slow to start, fast to run.

JavaScript is shipped as source text and must start quickly, so engines combine both approaches. This is **Just-In-Time (JIT) compilation**.

## How V8 runs your code

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="/website/public/diagrams/v8-tiers-dark.svg">
  <img src="/website/public/diagrams/v8-tiers-light.svg" alt="How V8 runs your code: parse, Ignition, Sparkplug and Maglev, TurboFan, with deoptimization going back to Ignition">
</picture>

<details>
<summary>Text version</summary>

1. **Parse:** the source becomes an Abstract Syntax Tree (AST).
2. **Ignition:** the interpreter turns the AST into bytecode and runs it, collecting type feedback as it goes.
3. **Sparkplug and Maglev:** quick compilers for code that runs often.
4. **TurboFan:** the optimizing compiler. It uses the type feedback to produce fast machine code for very hot functions.
5. **Deoptimization:** if an assumption breaks (say a function that always got numbers now gets strings), V8 throws away the optimized code and goes back to bytecode.

</details>

```js
function add(a, b) {
  return a + b;
}

for (let i = 0; i < 1e6; i++) add(i, 1); // hot and always numbers, so it gets optimized
console.log(add(2, 3));                  // 5
console.log(add("a", "b"));              // ab  (new types can trigger a deopt)
```

## Why it matters to you

Code that keeps the same types and object shapes is easier to optimize. Functions that receive wildly different types stay in the slower tiers.

> **Interview tip:** If asked "is JavaScript interpreted or compiled?", answer "both": it is interpreted to bytecode first, and hot code is JIT-compiled to machine code.
