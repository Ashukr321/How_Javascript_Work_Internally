<div align="center">
  <h1>🟨 How JavaScript Works Internally</h1>
</div>

This repository provides a deep dive into how JavaScript works under the hood. It includes detailed diagrams (created using tldraw) and code examples.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./website/public/diagrams/mind-map-dark.svg">
  <img src="./website/public/diagrams/mind-map-light.svg" alt="Mind map of the seven sections listed in the table of contents below">
</picture>

## Table of Contents
[How js work pdf ](./HOW%20JAVASCRIPT%20WORK%20INTERNALLY.pdf)

1. [High level overview of JavaScript](./Main/)
     1. High level 
     2. Garbage collected
     3. Interpreted just in time 
     4. multi paradigm
     5. Prototype based object oriented
     6. First class function 
     7. Dynamic  in nature
     8. Single threaded 
     9. non blocking event loop 

2. [JavaScript Engine](./javascript-engine/)
     1. Heap ( object memory storage )
     2. callstack
        1. execution context. 


3. [Runtime in the  Browser](./javascript-engine/)
     1. js engine 
     2. web apis 
     3. callback queue  
        1. microTask  queue
        2. macroTask  queue
     4. event loop

4. [Compilation and Interpreter Working Process](./javascript-engine/)
   1. compilation vs interpretation 
   2. jit (just in time process);

      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="./website/public/diagrams/jit-dark.svg">
        <img src="./website/public/diagrams/jit-light.svg" alt="JIT flow: src, parsing, AST, compilation, execution, then recompile goes back to compilation">
      </picture>

      <details>
      <summary>Text version</summary>

      ```
      1.src -> parsing -> ast -> compilation -> execution  ( * again recompile go to compilation );
      ```

      </details>

5. [Call Stack Deep Dive](./call-stack/)
    1. [Global Execution Context](./execution-context/)
        1. Variable Environment
        2. [Scope Chain](./scope-chain/)
        3. [This Keyword](./this-keyword/)
        4. No agrugument (array like object ) present inside GEC 
    2. [Execution Context](./execution-context/)
6. Deep dive inside [Execution Context](./execution-context/)
    1. Variable Environment 
    2. [Scope Chain](./scope-chain/)
        1. Type Scope
            1. Global Scope 
            2. Function Scope 
            3. Block Scope
            
            *Only variable lookup scope chain is allowed*
            
    3. [This Keywords](./this-keyword/)
        1. `this` in normal function calling 
        2. `this` in methods calling 
        3. `this` in arrow function 
        4. `this` in event listener 
        
        *`this` never points to itself or the variable environment*
  
        methods Borrowing 
        1. `call()`
        2. `apply()`
        3. `bind()`
    
    1. Arguments keywords in Execution Context 
        - it's array like object not exaclty array
    2. [Memory Management](./memory-management/) Life Cycle
        1. Memory Allocation 
            1. [Call Stack](./call-stack/)
            2. Heap Memory 
    3. Shallow copy and Deep copy 
    4. Garbage Collection 
        1. Mark and Sweep algorithms
<<<<<<< HEAD
7. [Interview Questions](./interview-questions/interview%20questions%20ask%20.md)
    1. General Questions
        1. What is the difference between the Call Stack and the Heap?
        2. How does the Event Loop handle asynchronous operations?
        3. What is Hoisting in JavaScript?
        4. Explain the Scope Chain and Lexical Environment.
        5. How does Garbage Collection work in JavaScript?
        6. What are the different types of Execution Contexts?
        7. What is the `this` keyword and how does its value change?
        8. Explain the difference between Shallow Copy and Deep Copy.
    2. JavaScript Engine & Runtime
        1. What are the main components of a JavaScript Engine?
        2. What is JIT (Just-In-Time) Compilation?
        3. What is the difference between the JS Engine and the JS Runtime?
        4. What are Web APIs, and are they part of JavaScript itself?
        5. What is the difference between the Microtask Queue and the Macrotask Queue?
    3. Execution Context & Scope
        1. What happens during the two phases of an Execution Context?
        2. What are the types of Scope in JavaScript?
        3. What is the Temporal Dead Zone (TDZ)?
        4. What is the difference between `call()`, `apply()`, and `bind()`?
        5. Why does `this` never point to itself or the variable environment?
        6. What is Method Borrowing in JavaScript?
        7. What is Lexical Scope?
    4. Memory Management
        1. What are the two locations where JavaScript allocates memory?
        2. What is the Mark-and-Sweep algorithm?
        3. What can cause a memory leak in JavaScript?
=======

7. string interning :
      store it string pool , ( heap memeory ) 
8. [Interview Questions](./interview-questions/interview%20questions%20ask%20.md)
>>>>>>> 0702839c208e0ae5d3b4b9e21c1bff2dc31b4113

## Resources

- [Event Loop](./event-loop/)
- [Hoisting](./hoisting/)
- [Main Diagram](./Main/)
- [JavaScript Engine](./javascript-engine/)
- [Call Stack](./call-stack/)
- [Execution Context](./execution-context/)
- [Scope Chain](./scope-chain/)
- [This Keyword](./this-keyword/)
- [Memory Management](./memory-management/)
- [Interview Questions](./interview-questions/interview%20questions%20ask%20.md)

## Credits

The flow diagrams and the mind map are made with [Archify](https://github.com/tt-a1i/archify) (Apache-2.0, see its [LICENSE](./website/public/diagrams/LICENSE) and [NOTICE](./website/public/diagrams/NOTICE)).
