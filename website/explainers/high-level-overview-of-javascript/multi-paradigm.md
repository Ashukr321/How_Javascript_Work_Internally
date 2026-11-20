JavaScript does not force one programming style. You can write procedural, functional or object-oriented code, and mix them in one file.

## One problem, three styles

```js
const nums = [1, 2, 3, 4];

// Procedural: step-by-step instructions that change state
let total = 0;
for (let i = 0; i < nums.length; i++) total += nums[i];
console.log(total); // 10

// Functional: pure functions, no mutation
console.log(nums.reduce((sum, n) => sum + n, 0)); // 10

// Object-oriented: data and behaviour together
class Cart {
  constructor(items) { this.items = items; }
  total() { return this.items.reduce((sum, n) => sum + n, 0); }
}
console.log(new Cart(nums).total()); // 10
```

## How the four OOP pillars look in JavaScript

- **Abstraction:** expose a simple method (`cart.total()`) and hide the details.
- **Encapsulation:** hide state with closures or real private fields (`#count`), which are enforced by the language, not just a naming habit.
- **Inheritance:** prototypal. `class ... extends` is syntax on top of the prototype chain, not classical class copying.
- **Polymorphism:** different objects answer the same method call in their own way. Thanks to duck typing, they do not even need a shared parent.

## Why it is possible

Functions are first-class values (which enables the functional style), every object has a prototype (which enables OOP), and plain statements still work (procedural). JavaScript is also often called **event-driven**, since most browser code reacts to events.

> **Interview tip:** Mention that `class` in JavaScript is mostly syntax over prototypes, and show `#private` fields as true encapsulation.
