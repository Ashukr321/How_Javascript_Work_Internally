In JavaScript, types belong to values, not variables, and are checked while the code runs. A variable can hold a number now and a string later.

## Dynamic typing

You never declare a type. The engine looks at the value at runtime:

```js
let value = 42;
console.log(typeof value); // number

value = "forty-two";
console.log(typeof value); // string

console.log(typeof null);  // object (a well-known bug kept for backward compatibility)
console.log(typeof []);    // object (use Array.isArray to check for arrays)
```

## Dynamic is not the same as weak

"Dynamic" means types are checked at runtime. "Weak" means the language converts types for you without being asked. JavaScript is both, which is where the surprises come from:

```js
console.log("5" * 2); // 10  (string converted to number)
console.log("5" + 2); // 52  (number converted to string)
console.log(1 == "1"); // true  (use === to skip conversion)
```

Python, for comparison, is dynamic but strong: `"5" + 2` throws an error.

## Where TypeScript fits

"Type inference" is really a TypeScript feature: the compiler guesses types from your code and reports mismatches before the code runs. TypeScript types are then erased. The browser still runs plain, dynamically typed JavaScript.

## What the engine does about it

Because types can change at any moment, V8 tracks the "shape" of objects (hidden classes) and the types it actually sees, then optimizes for them. Keeping a variable's type stable helps the JIT produce faster code.

> **Interview tip:** Explain the difference between dynamic vs static typing (when types are checked) and weak vs strong typing (whether types are converted for you).
