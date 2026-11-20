`arguments` is an array-like object available in regular functions that holds every value passed in. Arrow functions don't have it; use rest parameters.

## Array-like, not an array

`arguments` has numbered indexes and a `length`, but it is not a real array, so array methods like `map` or `reduce` are missing.

```js
function total() {
  console.log(arguments.length);         // 3
  console.log(arguments[0]);             // 10
  console.log(Array.isArray(arguments)); // false
  // arguments.reduce(...)               // TypeError: arguments.reduce is not a function
  return Array.from(arguments).reduce((sum, n) => sum + n, 0);
}

console.log(total(10, 20, 30)); // 60
```

`Array.from(arguments)` or `[...arguments]` converts it into a real array.

## Not in arrow functions

Arrow functions have no `arguments` of their own. Inside one, `arguments` refers to the nearest outer regular function's object (or throws a `ReferenceError` if there is none).

```js
function outer() {
  const arrow = () => arguments[0];
  return arrow("ignored");
}
console.log(outer("from outer")); // "from outer"
```

## Prefer rest parameters

Rest parameters give you a real array, work in arrow functions and make the function's signature clearer:

```js
const sum = (...nums) => nums.reduce((a, b) => a + b, 0);
console.log(sum(1, 2, 3)); // 6
```

Also note: `arguments` is created per function call as part of that function's execution context. The global execution context has no `arguments` object.

> **Interview tip:** Say `arguments` is array-like (has `length` and indexes but no array methods), missing in arrow functions, and replaced in modern code by `...rest`.
