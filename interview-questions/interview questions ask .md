# Interview Questions

This file contains common JavaScript interview questions related to the internal workings of the language.

## General Questions

- **What is the difference between the Call Stack and the Heap?**
- **How does the Event Loop handle asynchronous operations?**
- **What is Hoisting in JavaScript?**
- **Explain the Scope Chain and Lexical Environment.**
- **How does Garbage Collection work in JavaScript?**
- **What are the different types of Execution Contexts?**
- **What is the `this` keyword and how does its value change?**
- **Explain the difference between Shallow Copy and Deep Copy.**

## JavaScript Engine & Runtime

- **What are the main components of a JavaScript Engine?**
- **What is JIT (Just-In-Time) Compilation?**
- **What is the difference between the JS Engine and the JS Runtime?**
- **What are Web APIs, and are they part of JavaScript itself?**
- **What is the difference between the Microtask Queue and the Macrotask Queue?**

## Execution Context & Scope

- **What is the Global Execution Context (GEC), and when is it created?**
- **What does the Global Execution Context create — the global object (`window`/`globalThis`) and `this`?**
- **What is the difference between the Global Execution Context and a Function Execution Context?**
- **How many Global Execution Contexts can exist during a program's run?**
- **What happens during the two phases of an Execution Context?**
- **What are the types of Scope in JavaScript?**
- **What is the Temporal Dead Zone (TDZ)?**
- **What is the difference between `call()`, `apply()`, and `bind()`?**
- **Why does `this` never point to itself or the variable environment?**
- **What is Method Borrowing in JavaScript?**
- **What is Lexical Scope?**

## Event Loop & Callback Queues

- **What is the Event Loop and why does JavaScript need it?**
- **What is the Call Stack's role in the Event Loop?**
- **What are the different types of callback/task queues, and which callbacks go into each?**
- **What is the Microtask Queue, and which callbacks are queued there (Promise `.then`/`.catch`/`.finally`, `queueMicrotask`, `async/await`)?**
- **What is the Macrotask (Callback/Task) Queue, and which callbacks are queued there (`setTimeout`, `setInterval`, `setImmediate`, I/O, UI rendering)?**
- **Between a Macrotask and a Microtask, which one does the Event Loop always process first, and how many microtasks are drained per loop tick?**
- **Why does `setTimeout(fn, 0)` still run after a `Promise.resolve().then(fn)`?**
- **What queue does `process.nextTick()` use in Node.js, and how does it differ from the Microtask Queue?**
- **What is the difference between `setTimeout` and `setInterval` in terms of the Event Loop?**
- **What are Animation Frame callbacks (`requestAnimationFrame`), and where do they fit relative to microtasks and macrotasks?**
- **Can microtasks starve macrotasks? What happens if a microtask keeps queuing more microtasks?**
- **Given a code snippet mixing `console.log`, `setTimeout`, and `Promise.then`, can you predict the exact output order?**

## Memory Management

- **What are the two locations where JavaScript allocates memory?**
- **What is the Mark-and-Sweep algorithm?**
- **What can cause a memory leak in JavaScript?**
