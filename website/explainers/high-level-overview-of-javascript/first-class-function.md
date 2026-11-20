First-class functions means functions are ordinary values: you can store them, pass them as arguments, return them and give them properties.

## What "first-class" actually means

Declarations, expressions and arrow functions are just ways to create a function. "First-class" describes what you can do with it afterwards: treat it like any other value.

```js
const greet = function (name) { return "Hi " + name; }; // stored in a variable

function run(fn, value) { return fn(value); }           // passed as an argument

function multiplier(x) { return (n) => n * x; }          // returned from a function

console.log(run(greet, "Ashu")); // Hi Ashu

const double = multiplier(2);
console.log(double(5));          // 10

greet.lang = "en";               // functions are objects, so they can have properties
console.log(greet.lang);         // en
```

A function that takes or returns another function is a **higher-order function**. `map`, `filter`, `reduce`, `setTimeout` and `addEventListener` are everyday examples. `multiplier` also shows a **closure**: the returned arrow remembers `x`.

## The three syntaxes differ in real ways

- **Declaration** (`function f() {}`): fully hoisted, so you can call it before the line where it is written.
- **Expression** (`const f = function () {}`): the variable is hoisted, the function is not. Calling it early throws an error.
- **Arrow** (`const f = () => {}`): like an expression, plus no own `this`, no `arguments`, and it cannot be used with `new`.

> **Interview tip:** Do not confuse "first-class function" (functions are values) with "higher-order function" (a function that takes or returns a function). The first makes the second possible.
