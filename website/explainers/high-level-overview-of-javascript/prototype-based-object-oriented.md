In JavaScript, objects inherit directly from other objects through a hidden link called the prototype. Classes are built on top of this.

## The prototype chain

Every object has an internal `[[Prototype]]` link to another object (or `null`). When you read a property the object does not have, the engine follows that link, and keeps going up the chain until it finds the property or reaches `null`.

```js
const animal = {
  speak() { return this.name + " makes a sound"; }
};

const dog = Object.create(animal); // dog's prototype is animal
dog.name = "Rex";

console.log(dog.speak());                           // Rex makes a sound
console.log(dog.hasOwnProperty("speak"));           // false (found on the prototype)
console.log(Object.getPrototypeOf(dog) === animal); // true
```

Methods are shared, not copied. A thousand dogs can use one `speak` function.

## Classes are prototypes underneath

```js
class User {
  greet() { return "hi"; }
}

const u = new User();
console.log(typeof User);                        // function
console.log(u.greet === User.prototype.greet);   // true
console.log(Object.getPrototypeOf(u) === User.prototype); // true
```

`new User()` creates an object whose prototype is `User.prototype`. `extends` simply links one prototype object to another.

## prototype vs __proto__

- `Fn.prototype` is a normal property on functions. It becomes the prototype of objects made with `new Fn()`.
- `obj.__proto__` is an old accessor for an object's actual prototype. Prefer `Object.getPrototypeOf` and `Object.create`.

> **Interview tip:** Walk through the lookup of `dog.toString()`: not on `dog`, not on `animal`, found on `Object.prototype`, and the chain ends at `null`.
