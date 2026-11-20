The scope chain is the list of scopes JavaScript searches, from inner to outer, to find a variable. It is fixed by where code is written.

## Lexical scope

JavaScript uses lexical (static) scope: a function's outer scope is where the function is defined, not where it is called.

```js
const name = "global";

function show() {
  console.log(name);
}

function run() {
  const name = "local";
  show();
}

run(); // "global" - show() was written in the global scope
```

## How lookup works

When code reads a variable, the engine checks the current scope first. If it is not there, it moves to the parent scope, then the next, up to the global scope. If it is still not found, you get a `ReferenceError`. Lookup only ever goes outward, never into inner or sibling scopes.

```js
let a = 1;
function outer() {
  let b = 2;
  if (true) {
    let c = 3;
    console.log(a + b + c); // 6 - finds c, then b, then a
  }
  console.log(typeof c); // "undefined" - c is block-scoped and not visible here
}
outer();
```

Remember that the scope chain is used for variable lookup only. Object properties and `this` are resolved by different rules.

## Closures

Because a function keeps a reference to the scope it was created in, it can still use those variables after the outer function has returned. That is a closure.

```js
function counter() {
  let count = 0;
  return () => ++count;
}
const next = counter();
console.log(next()); // 1
console.log(next()); // 2
```

`count` survives because `next` still references `counter`'s scope.

> **Interview tip:** Use the `show()`/`run()` example to show that scope depends on where a function is written, not where it is called.
