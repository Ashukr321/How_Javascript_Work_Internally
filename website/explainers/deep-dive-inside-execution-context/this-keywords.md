`this` is set by how a function is called, not where it is written. Arrow functions are the exception: they take `this` from their outer scope.

## The main rules

```js
"use strict";

function show() {
  return this;
}

const user = {
  name: "Asha",
  getName() {
    return this.name;
  },
  later() {
    const inner = () => this.name; // arrow: borrows this from later()
    return inner();
  },
};

console.log(show());         // undefined (sloppy mode: the global object)
console.log(user.getName()); // "Asha" - this is the object before the dot
console.log(user.later());   // "Asha" - the arrow inherited this

const fn = user.getName;
fn(); // TypeError: Cannot read properties of undefined (reading 'name')
```

- **Plain call** `show()`: `undefined` in strict mode, the global object in sloppy mode.
- **Method call** `obj.method()`: the object to the left of the dot.
- **Arrow function**: no own `this`; it uses the `this` of the surrounding scope, and `call`/`bind` cannot change it.
- **Event listener** with a regular function: the element the listener is attached to (`event.currentTarget`). With an arrow function, the outer `this` instead.

`this` never refers to the function itself or to its variable environment.

## Method borrowing: call, apply, bind

```js
const admin = { name: "Ravi" };

function intro(greeting, mark) {
  return greeting + ", " + this.name + mark;
}

console.log(intro.call(admin, "Hi", "!"));    // "Hi, Ravi!"
console.log(intro.apply(admin, ["Hey", "?"])); // "Hey, Ravi?"
const bound = intro.bind(admin, "Hello");
console.log(bound("."));                      // "Hello, Ravi."
```

`call` takes arguments one by one, `apply` takes an array, and `bind` returns a new function with `this` fixed permanently.

> **Interview tip:** When asked "what is `this`?", answer "look at the call site", then name the exceptions: arrow functions, `bind`, and `new`.
