Answers on the global and function execution contexts, their two phases, scope types, the TDZ, `this` binding, call/apply/bind and lexical scope.

### What is the Global Execution Context (GEC), and when is it created?

The GEC is the base execution context for all top-level code that is not inside a function. It is created as soon as the script starts running, before any line executes, and is the first context pushed onto the call stack. It stays at the bottom of the stack until the program ends (or the page is closed).

### What does the Global Execution Context create — the global object (`window`/`globalThis`) and `this`?

During its creation phase the GEC sets up the global object (`window` in browsers, `global` in Node, uniformly `globalThis`), binds top-level `this`, and creates memory for top-level declarations. In a browser script top-level `this` is `window`; in an ES module it is `undefined`, and in a Node CommonJS file it is `module.exports`. Top-level `var` and function declarations become properties of the global object, while `let`/`const`/`class` do not.

```js
var a = 1;
let b = 2;
console.log(window.a);        // 1
console.log(window.b);        // undefined
console.log(this === window); // true (classic browser script)
```

### What is the difference between the Global Execution Context and a Function Execution Context?

There is one GEC per program, created at startup, and it creates the global object and the global `this`. A Function Execution Context is created on every function call, gets its own variable environment, an `arguments` object (for non-arrow functions), a `this` determined by the call, and an outer reference to the scope where the function was defined. It is popped off the stack when the function returns.

### How many Global Execution Contexts can exist during a program's run?

Exactly one per JavaScript realm, so a normal script/program has a single GEC. Even if a page loads several script files, they all share that one global context. Separate realms such as an iframe or a Web Worker have their own global object and global context.

### What happens during the two phases of an Execution Context?

In the creation (memory) phase the engine scans the code and allocates memory: function declarations are stored in full, `var` is set to `undefined`, `let`/`const` are created but uninitialized, and `this` and the outer environment are determined. In the execution phase code runs line by line, assigning values and invoking functions, which creates new function contexts on the stack.

```js
console.log(x); // undefined (created in memory phase)
var x = 10;
console.log(x); // 10 (assigned in execution phase)
```

### What are the types of Scope in JavaScript?

Global scope (visible everywhere), function scope (variables inside a function, including `var`), and block scope (`let`, `const` and `class` inside `{}`). Module scope is another level: top-level variables in an ES module are private to that module. `var` ignores blocks and is only function- or global-scoped.

```js
if (true) {
  var a = 1;
  let b = 2;
}
console.log(a); // 1
console.log(b); // ReferenceError: b is not defined
```

### What is the Temporal Dead Zone (TDZ)?

The TDZ is the period between entering a scope and the line where a `let`, `const` or `class` binding is declared. The binding is hoisted but uninitialized, so any access in that window throws a ReferenceError instead of returning `undefined`. It also applies inside the declaration's own initializer and to `typeof`.

```js
{
  console.log(typeof x); // ReferenceError: Cannot access 'x' before initialization
  let x = 1;
}
let y = y + 1;           // ReferenceError: Cannot access 'y' before initialization
```

### What is the difference between `call()`, `apply()`, and `bind()`?

All three set `this` explicitly. `call` invokes the function immediately with arguments listed individually; `apply` invokes immediately with arguments as an array; `bind` does not invoke, it returns a new function with `this` (and optionally leading arguments) permanently fixed.

```js
function greet(greeting, mark) { return greeting + " " + this.name + mark; }
const user = { name: "Ana" };
console.log(greet.call(user, "Hi", "!"));    // Hi Ana!
console.log(greet.apply(user, ["Hey", "?"])); // Hey Ana?
const bound = greet.bind(user, "Yo");
console.log(bound("."));                     // Yo Ana.
```

### Why does `this` never point to itself or the variable environment?

`this` is not a variable stored in the scope chain; it is a separate binding set per call based on how the function is invoked (the call site). A function's local variables live in its environment record, which is never exposed as an object, so `this` cannot refer to it. And `this` refers to the function itself only if you explicitly call it that way (for example `fn.call(fn)`).

```js
function counter() {
  this.count = (this.count || 0) + 1; // not counter.count, not a local
}
counter.count = 0;
counter();                  // sloppy mode: this is the global object
console.log(counter.count); // 0
```

### What is Method Borrowing in JavaScript?

Method borrowing is using a method that belongs to one object on another object by setting `this` with `call`, `apply` or `bind`, without copying the method. A classic case is using array methods on array-like objects such as `arguments` or a NodeList.

```js
const person = { name: "Ana", hi() { return "Hi " + this.name; } };
const other = { name: "Raj" };
console.log(person.hi.call(other)); // Hi Raj

function f() { return Array.prototype.slice.call(arguments); }
console.log(f(1, 2)); // [1, 2]
```

### What is Lexical Scope?

Lexical (static) scope means a function's access to variables is determined by where it is written in the source, not where it is called. Each function captures a reference to its outer environment at definition time, which is what makes closures work.

```js
const x = "global";
function printX() { console.log(x); }
function run() {
  const x = "local";
  printX();
}
run(); // global
```
