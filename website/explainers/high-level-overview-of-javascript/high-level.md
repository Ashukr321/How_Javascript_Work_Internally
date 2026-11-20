JavaScript is high-level: you describe what you want, and the engine deals with memory, CPU registers and machine code for you.

## What "high-level" really means

"High-level" is about abstraction, not difficulty. In JavaScript you never pick a register, compute a memory address or free a block of memory. You work with values like objects, arrays and functions, and the engine turns them into machine instructions.

The same code runs on an Intel laptop, an ARM phone or a server, because the engine (for example V8) is the part that is built for each kind of hardware. Your script is not.

## It is a spectrum

Languages are not just "high" or "low". Assembly is the lowest. C and C++ are higher, but you still manage memory yourself with `malloc`/`free` or `new`/`delete`. Java, Python and JavaScript go further and add automatic garbage collection. So C++ is usually called a "mid-level" language compared with JavaScript.

```js
// No malloc, no free, no pointer math
const scores = [90, 85];
scores.push(77);            // the engine grows the array in memory for you
console.log(scores.length); // 3
```

## The trade-off

Abstraction costs control. You cannot decide exactly where an object lives or when its memory is freed, and very hot code may run a bit slower than hand-tuned C. Modern engines close most of that gap with Just-In-Time (JIT) compilation, which turns your code into optimized machine code while it runs.

The "translator" from the notes is therefore not a separate step you run. It is built into the engine and works every time the page loads.

> **Interview tip:** Say that "high-level" means abstraction from hardware and memory management, and give a concrete example: JavaScript has no pointers and frees memory with a garbage collector.
