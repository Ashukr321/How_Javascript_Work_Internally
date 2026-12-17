## Garbage collection ( gc ) : 
  mark and sweep algorithm : 
- Garbage Collection is the process of automatically finding and removing memory that is no longer needed.


```bash

let user = {
  name: "Ashu"
};

user = null;

```

```bash
{
  name: "Ashu"
};


The object is now unreachable.
Garbage Collector will remove it from memory
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../website/public/diagrams/memory-life-cycle-dark.svg">
  <img src="../website/public/diagrams/memory-life-cycle-light.svg" alt="Memory life cycle: allocation, use, deallocation">
</picture>

<details>
<summary>Text version</summary>

```
 memory life cycle :
  allocation 
  use 
  Deallocation 
```

</details>
