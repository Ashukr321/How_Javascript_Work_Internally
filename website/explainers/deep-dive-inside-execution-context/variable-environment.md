The variable environment is where an execution context stores its variables and functions. How each is stored explains hoisting and the TDZ.

## What gets stored during memory creation

| Declaration | Stored as | Usable before its line? |
| --- | --- | --- |
| `var` | `undefined` | Yes, reads `undefined` |
| function declaration | the whole function | Yes, can be called |
| `let` / `const` / `class` | uninitialized | No, throws `ReferenceError` |

So all declarations are hoisted; they just start in different states.

## var and function hoisting

```js
console.log(count); // undefined
hello();            // "hi"

var count = 5;
function hello() {
  console.log("hi");
}
```

Function expressions follow the rule of their variable, not of functions:

```js
greet(); // TypeError: greet is not a function (greet is undefined here)
var greet = function () {};
```

## let, const and the Temporal Dead Zone

The time between entering the scope and reaching the `let`/`const` line is the Temporal Dead Zone (TDZ). Touching the variable there throws.

```js
console.log(score); // ReferenceError: Cannot access 'score' before initialization
let score = 10;
```

The TDZ applies even when an outer variable has the same name, which proves `let` is hoisted inside its block:

```js
let level = 1;
{
  console.log(level); // ReferenceError, not 1
  let level = 2;
}
```

Also note that `var` is function-scoped, while `let` and `const` are block-scoped, so each block gets its own record for them.

> **Interview tip:** Say "let and const are hoisted but not initialized", then use the shadowing example above to prove it.
