# JavaScript 基础手写题集

深入掌握 JavaScript 核心原理与手写实现，面向大厂 P7+/T7 级别前端面试。每一道题都从底层机制出发，给出专家级回答。

---

## 第一章：原型与继承

### 1.1 原型链完整机制

#### 📘 深度讲解

JavaScript 中每个对象都有一个内部属性 `[[Prototype]]`（可通过 `__proto__` 或 `Object.getPrototypeOf()` 访问），指向其原型对象。原型链的终点是 `null`。

```javascript
// 原型链关系图
// instance -> Constructor.prototype -> Object.prototype -> null

function Person(name) {
  this.name = name;
}
Person.prototype.sayHi = function () {
  return `Hi, I'm ${this.name}`;
};

const p = new Person('张三');

console.log(p.__proto__ === Person.prototype); // true
console.log(Person.prototype.__proto__ === Object.prototype); // true
console.log(Object.prototype.__proto__ === null); // true

// 函数本身也是对象
console.log(Person.__proto__ === Function.prototype); // true
console.log(Function.prototype.__proto__ === Object.prototype); // true
```

#### 🚩 面试考点
- `__proto__` 与 `prototype` 的区别：`prototype` 是函数独有的属性，`__proto__` 是每个对象都有的
- `Function.__proto__ === Function.prototype` 为 `true`（鸡生蛋问题）
- `Object.create(null)` 创建的对象没有原型链

### 1.2 Object.create vs new

```javascript
// Object.create 手写实现
function myObjectCreate(proto, propertiesObject) {
  if (typeof proto !== 'object' && typeof proto !== 'function' && proto !== null) {
    throw new TypeError('Object prototype may only be an Object or null');
  }
  function F() {}
  F.prototype = proto;
  const obj = new F();
  if (propertiesObject !== undefined) {
    Object.defineProperties(obj, propertiesObject);
  }
  return obj;
}

// 区别演示
function Animal(type) {
  this.type = type;
}
Animal.prototype.speak = function () {
  return `${this.type} speaks`;
};

// new: 执行构造函数 + 设置原型
const a1 = new Animal('Cat');
console.log(a1.type); // 'Cat'
console.log(a1.speak()); // 'Cat speaks'

// Object.create: 仅设置原型，不执行构造函数
const a2 = Object.create(Animal.prototype);
console.log(a2.type); // undefined（构造函数未执行）
console.log(a2.speak()); // 'undefined speaks'
```

### 1.3 继承方式对比

#### 💡 大厂面试真题（字节跳动）：请实现寄生组合继承，并解释为什么它是最优方案

```javascript
// ❌ 原型链继承 — 引用类型共享问题
function Parent1() {
  this.colors = ['red', 'blue'];
}
function Child1() {}
Child1.prototype = new Parent1();

const c1 = new Child1();
const c2 = new Child1();
c1.colors.push('green');
console.log(c2.colors); // ['red', 'blue', 'green'] — 被污染！

// ❌ 组合继承 — 父构造函数调用两次
function Parent2(name) {
  this.name = name;
  this.colors = ['red', 'blue'];
}
Parent2.prototype.getName = function () {
  return this.name;
};
function Child2(name, age) {
  Parent2.call(this, name); // 第一次调用
  this.age = age;
}
Child2.prototype = new Parent2(); // 第二次调用（多余）
Child2.prototype.constructor = Child2;

// ✅ 寄生组合继承 — 最优方案
function Parent(name) {
  this.name = name;
  this.colors = ['red', 'blue'];
}
Parent.prototype.getName = function () {
  return this.name;
};

function Child(name, age) {
  Parent.call(this, name); // 继承实例属性
  this.age = age;
}

// 核心：用 Object.create 避免多调一次父构造函数
Child.prototype = Object.create(Parent.prototype);
Child.prototype.constructor = Child;

const child = new Child('李四', 25);
console.log(child.getName()); // '李四'
console.log(child instanceof Parent); // true
console.log(child instanceof Child); // true
```

**专家级回答**：寄生组合继承是 ES5 时代最优解，因为它只调用一次父构造函数，避免了组合继承在原型上创建多余属性的问题。ES6 的 `class extends` 本质上就是寄生组合继承的语法糖。

### 1.4 手写 instanceof

#### 💡 大厂面试真题（腾讯）：手写 instanceof 并解释其原理

```javascript
function myInstanceof(left, right) {
  // 基本类型直接返回 false
  if (left === null || (typeof left !== 'object' && typeof left !== 'function')) {
    return false;
  }
  let proto = Object.getPrototypeOf(left);
  const prototype = right.prototype;
  while (proto !== null) {
    if (proto === prototype) return true;
    proto = Object.getPrototypeOf(proto);
  }
  return false;
}

// 测试
console.log(myInstanceof([], Array)); // true
console.log(myInstanceof([], Object)); // true
console.log(myInstanceof('str', String)); // false（基本类型）
console.log(myInstanceof(new String('str'), String)); // true（包装对象）
```

### 1.5 class 语法糖本质

```javascript
// ES6 class
class Person {
  constructor(name) {
    this.name = name;
  }
  sayHi() {
    return `Hi, ${this.name}`;
  }
  static create(name) {
    return new Person(name);
  }
}

// 等价的 ES5 代码
function PersonES5(name) {
  this.name = name;
}
PersonES5.prototype.sayHi = function () {
  return `Hi, ${this.name}`;
};
PersonES5.create = function (name) {
  return new PersonES5(name);
};

// 区别：class 中的方法不可枚举
console.log(Object.keys(Person.prototype)); // []
console.log(Object.keys(PersonES5.prototype)); // ['sayHi']

// 区别：class 必须用 new 调用
// Person() // TypeError: Class constructor Person cannot be invoked without 'new'
```

---

## 第二章：this 绑定

### 2.1 四种绑定规则

#### 📘 深度讲解

```javascript
// 1. 默认绑定（非严格模式指向 window，严格模式 undefined）
function showThis() {
  console.log(this);
}
showThis(); // window（非严格模式）

// 2. 隐式绑定（被对象调用时，this 指向该对象）
const obj = {
  name: '王五',
  greet() {
    console.log(this.name);
  },
};
obj.greet(); // '王五'

// 隐式丢失（常见陷阱！）
const fn = obj.greet;
fn(); // undefined（this 指向 window）

// 3. 显式绑定（call/apply/bind）
function greet(greeting) {
  console.log(`${greeting}, ${this.name}`);
}
greet.call({ name: '赵六' }, '你好'); // '你好, 赵六'

// 4. new 绑定
function User(name) {
  this.name = name;
}
const u = new User('钱七'); // this 指向新创建的对象
```

#### 🚩 面试考点
- 优先级：new > 显式(call/apply/bind) > 隐式(obj.fn) > 默认(window)
- 箭头函数没有自己的 this，继承外层词法作用域的 this

### 2.2 手写 call / apply / bind

#### 💡 大厂面试真题（阿里巴巴）：手写 call、apply、bind，要求处理所有边界情况

```javascript
// 手写 call
Function.prototype.myCall = function (context, ...args) {
  // null 或 undefined 时指向 window
  context = context == null ? globalThis : Object(context);
  const key = Symbol('fn');
  context[key] = this;
  const result = context[key](...args);
  delete context[key];
  return result;
};

// 手写 apply
Function.prototype.myApply = function (context, argsArray) {
  context = context == null ? globalThis : Object(context);
  const key = Symbol('fn');
  context[key] = this;
  const result = argsArray ? context[key](...argsArray) : context[key]();
  delete context[key];
  return result;
};

// 手写 bind（完整版，支持 new 调用）
Function.prototype.myBind = function (context, ...outerArgs) {
  const originalFn = this;
  const boundFn = function (...innerArgs) {
    // 判断是否作为构造函数调用（new 绑定优先级高于显式绑定）
    const isNew = this instanceof boundFn;
    return originalFn.apply(isNew ? this : context, [...outerArgs, ...innerArgs]);
  };
  // 维护原型链，使 instanceof 正常工作
  if (originalFn.prototype) {
    boundFn.prototype = Object.create(originalFn.prototype);
  }
  return boundFn;
};

// 测试
function greet(greeting, punctuation) {
  return `${greeting}, ${this.name}${punctuation}`;
}
const result = greet.myCall({ name: '测试' }, '你好', '！');
console.log(result); // '你好, 测试！'

const bound = greet.myBind({ name: '绑定' }, '嗨');
console.log(bound('~')); // '嗨, 绑定~'
```

### 2.3 箭头函数 this

```javascript
const obj = {
  name: '箭头函数',
  // 普通方法：this 指向 obj
  regular() {
    console.log(this.name); // '箭头函数'
    // 箭头函数：继承 regular 的 this（即 obj）
    const inner = () => console.log(this.name);
    inner(); // '箭头函数'
  },
  // 箭头方法：this 继承定义时外层的 this（window）
  arrow: () => {
    console.log(this.name); // undefined（指向 window）
  },
};

obj.regular();
obj.arrow();

// 箭头函数不能用作构造函数
// const Foo = () => {};
// new Foo(); // TypeError: Foo is not a constructor
```

---

## 第三章：闭包与作用域

### 3.1 闭包内存模型

#### 📘 深度讲解

闭包是指函数能够访问其词法作用域中的变量，即使该函数在作用域之外执行。V8 引擎中，闭包引用的变量存储在堆内存的 `[[Scopes]]` 中的 `Closure` 对象里。

```javascript
function createCounter() {
  let count = 0; // 被闭包捕获，存储在堆上
  return {
    increment() {
      return ++count;
    },
    getCount() {
      return count;
    },
  };
}

const counter = createCounter();
console.log(counter.increment()); // 1
console.log(counter.increment()); // 2
console.log(counter.getCount()); // 2
// count 变量不会被 GC，因为 counter 持有对闭包的引用
```

### 3.2 经典闭包陷阱

#### 💡 大厂面试真题（美团）：以下代码输出什么？如何修复？

```javascript
// 经典问题：for 循环中的闭包
for (var i = 0; i < 5; i++) {
  setTimeout(function () {
    console.log(i);
  }, i * 1000);
}
// 输出：5 5 5 5 5（全部是 5）

// 修复方案1：IIFE 创建独立作用域
for (var i = 0; i < 5; i++) {
  (function (j) {
    setTimeout(function () {
      console.log(j);
    }, j * 1000);
  })(i);
}

// 修复方案2：使用 let（块级作用域）
for (let i = 0; i < 5; i++) {
  setTimeout(function () {
    console.log(i);
  }, i * 1000);
}

// 修复方案3：setTimeout 第三个参数
for (var i = 0; i < 5; i++) {
  setTimeout(
    function (j) {
      console.log(j);
    },
    i * 1000,
    i
  );
}
```

### 3.3 闭包应用：防抖与节流

#### 💡 大厂面试真题（快手）：手写防抖和节流，要求支持 leading/trailing 选项

```javascript
// 防抖（debounce）：最后一次触发后等待 delay 执行
function debounce(fn, delay, options = {}) {
  let timer = null;
  const { leading = false } = options;

  const debounced = function (...args) {
    const isFirstCall = !timer && leading;

    clearTimeout(timer);

    if (isFirstCall) {
      fn.apply(this, args);
    }

    timer = setTimeout(() => {
      if (!leading) {
        fn.apply(this, args);
      }
      timer = null;
    }, delay);
  };

  debounced.cancel = function () {
    clearTimeout(timer);
    timer = null;
  };

  return debounced;
}

// 节流（throttle）：固定间隔执行一次
function throttle(fn, interval, options = {}) {
  let lastTime = 0;
  let timer = null;
  const { leading = true, trailing = true } = options;

  const throttled = function (...args) {
    const now = Date.now();

    if (!leading && lastTime === 0) {
      lastTime = now;
    }

    const remaining = interval - (now - lastTime);

    if (remaining <= 0) {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      lastTime = now;
      fn.apply(this, args);
    } else if (!timer && trailing) {
      timer = setTimeout(() => {
        lastTime = leading ? Date.now() : 0;
        timer = null;
        fn.apply(this, args);
      }, remaining);
    }
  };

  throttled.cancel = function () {
    clearTimeout(timer);
    timer = null;
    lastTime = 0;
  };

  return throttled;
}
```

### 3.4 柯里化

```javascript
// 通用柯里化函数
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }
    return function (...args2) {
      return curried.apply(this, [...args, ...args2]);
    };
  };
}

// 测试
function add(a, b, c) {
  return a + b + c;
}

const curriedAdd = curry(add);
console.log(curriedAdd(1)(2)(3)); // 6
console.log(curriedAdd(1, 2)(3)); // 6
console.log(curriedAdd(1)(2, 3)); // 6
```

---

## 第四章：手写 Promise

### 4.1 完整 Promise/A+ 实现

#### 💡 大厂面试真题（字节跳动）：手写一个符合 Promise/A+ 规范的 Promise

```javascript
const PENDING = 'pending';
const FULFILLED = 'fulfilled';
const REJECTED = 'rejected';

class MyPromise {
  constructor(executor) {
    this.status = PENDING;
    this.value = undefined;
    this.reason = undefined;
    this.onFulfilledCallbacks = [];
    this.onRejectedCallbacks = [];

    const resolve = (value) => {
      // resolve 一个 Promise 时需要展开
      if (value instanceof MyPromise) {
        return value.then(resolve, reject);
      }
      if (this.status === PENDING) {
        this.status = FULFILLED;
        this.value = value;
        this.onFulfilledCallbacks.forEach((fn) => fn());
      }
    };

    const reject = (reason) => {
      if (this.status === PENDING) {
        this.status = REJECTED;
        this.reason = reason;
        this.onRejectedCallbacks.forEach((fn) => fn());
      }
    };

    try {
      executor(resolve, reject);
    } catch (e) {
      reject(e);
    }
  }

  then(onFulfilled, onRejected) {
    // 值穿透处理
    onFulfilled = typeof onFulfilled === 'function' ? onFulfilled : (v) => v;
    onRejected =
      typeof onRejected === 'function'
        ? onRejected
        : (e) => {
            throw e;
          };

    const promise2 = new MyPromise((resolve, reject) => {
      const handleFulfilled = () => {
        queueMicrotask(() => {
          try {
            const x = onFulfilled(this.value);
            resolvePromise(promise2, x, resolve, reject);
          } catch (e) {
            reject(e);
          }
        });
      };

      const handleRejected = () => {
        queueMicrotask(() => {
          try {
            const x = onRejected(this.reason);
            resolvePromise(promise2, x, resolve, reject);
          } catch (e) {
            reject(e);
          }
        });
      };

      if (this.status === FULFILLED) {
        handleFulfilled();
      } else if (this.status === REJECTED) {
        handleRejected();
      } else {
        this.onFulfilledCallbacks.push(handleFulfilled);
        this.onRejectedCallbacks.push(handleRejected);
      }
    });

    return promise2;
  }

  catch(onRejected) {
    return this.then(null, onRejected);
  }

  finally(callback) {
    return this.then(
      (value) => MyPromise.resolve(callback()).then(() => value),
      (reason) =>
        MyPromise.resolve(callback()).then(() => {
          throw reason;
        })
    );
  }

  static resolve(value) {
    if (value instanceof MyPromise) return value;
    return new MyPromise((resolve) => resolve(value));
  }

  static reject(reason) {
    return new MyPromise((_, reject) => reject(reason));
  }
}

// A+ 规范核心：resolvePromise 解析过程
function resolvePromise(promise2, x, resolve, reject) {
  if (promise2 === x) {
    return reject(new TypeError('Chaining cycle detected'));
  }

  if (x instanceof MyPromise) {
    x.then(resolve, reject);
    return;
  }

  if (x !== null && (typeof x === 'object' || typeof x === 'function')) {
    let called = false;
    try {
      const then = x.then;
      if (typeof then === 'function') {
        then.call(
          x,
          (y) => {
            if (called) return;
            called = true;
            resolvePromise(promise2, y, resolve, reject);
          },
          (r) => {
            if (called) return;
            called = true;
            reject(r);
          }
        );
      } else {
        resolve(x);
      }
    } catch (e) {
      if (called) return;
      called = true;
      reject(e);
    }
  } else {
    resolve(x);
  }
}
```

### 4.2 Promise 静态方法

#### 💡 大厂面试真题（腾讯）：手写 Promise.all / race / allSettled / any

```javascript
// Promise.all：全部成功才成功，一个失败就失败
MyPromise.all = function (promises) {
  return new MyPromise((resolve, reject) => {
    const results = [];
    let count = 0;
    const iterable = Array.from(promises);
    if (iterable.length === 0) return resolve([]);

    iterable.forEach((p, i) => {
      MyPromise.resolve(p).then(
        (value) => {
          results[i] = value;
          if (++count === iterable.length) resolve(results);
        },
        (reason) => reject(reason)
      );
    });
  });
};

// Promise.race：最快的那个决定结果
MyPromise.race = function (promises) {
  return new MyPromise((resolve, reject) => {
    for (const p of promises) {
      MyPromise.resolve(p).then(resolve, reject);
    }
  });
};

// Promise.allSettled：等待全部完成，不管成功失败
MyPromise.allSettled = function (promises) {
  return new MyPromise((resolve) => {
    const results = [];
    let count = 0;
    const iterable = Array.from(promises);
    if (iterable.length === 0) return resolve([]);

    iterable.forEach((p, i) => {
      MyPromise.resolve(p).then(
        (value) => {
          results[i] = { status: 'fulfilled', value };
          if (++count === iterable.length) resolve(results);
        },
        (reason) => {
          results[i] = { status: 'rejected', reason };
          if (++count === iterable.length) resolve(results);
        }
      );
    });
  });
};

// Promise.any：任一成功就成功，全部失败才失败
MyPromise.any = function (promises) {
  return new MyPromise((resolve, reject) => {
    const errors = [];
    let count = 0;
    const iterable = Array.from(promises);
    if (iterable.length === 0) {
      return reject(new AggregateError([], 'All promises were rejected'));
    }

    iterable.forEach((p, i) => {
      MyPromise.resolve(p).then(resolve, (reason) => {
        errors[i] = reason;
        if (++count === iterable.length) {
          reject(new AggregateError(errors, 'All promises were rejected'));
        }
      });
    });
  });
};
```

### 4.3 async/await 原理

```javascript
// async/await 本质是 Generator + 自动执行器
function asyncToGenerator(generatorFn) {
  return function (...args) {
    const gen = generatorFn.apply(this, args);
    return new Promise((resolve, reject) => {
      function step(key, arg) {
        let result;
        try {
          result = gen[key](arg);
        } catch (error) {
          return reject(error);
        }
        const { value, done } = result;
        if (done) {
          return resolve(value);
        }
        return Promise.resolve(value).then(
          (val) => step('next', val),
          (err) => step('throw', err)
        );
      }
      step('next');
    });
  };
}

// 使用示例
function* fetchDataGen() {
  const user = yield fetch('/api/user').then((r) => r.json());
  const posts = yield fetch(`/api/posts?userId=${user.id}`).then((r) => r.json());
  return posts;
}

const fetchData = asyncToGenerator(fetchDataGen);
// 等价于：
// async function fetchData() {
//   const user = await fetch('/api/user').then(r => r.json());
//   const posts = await fetch(`/api/posts?userId=${user.id}`).then(r => r.json());
//   return posts;
// }
```

---

## 第五章：事件循环

### 5.1 浏览器 EventLoop 完整流程

#### 📘 深度讲解

浏览器事件循环的一轮流程：
1. 从**宏任务队列**中取出一个宏任务执行（首次是 `<script>` 整体代码）
2. 执行完毕后，清空**微任务队列**（包括执行过程中新产生的微任务）
3. 进行**渲染更新**（如果需要，浏览器判断是否到了刷新时机，通常 16.6ms）
   - 执行 `requestAnimationFrame` 回调
   - 执行 Style/Layout/Paint
4. 如果空闲，执行 `requestIdleCallback` 回调
5. 回到步骤1

**宏任务**：setTimeout、setInterval、I/O、UI 渲染、MessageChannel、postMessage
**微任务**：Promise.then/catch/finally、MutationObserver、queueMicrotask

#### 💡 大厂面试真题（字节跳动）：写出以下代码的输出顺序

```javascript
console.log('1');

setTimeout(() => {
  console.log('2');
  Promise.resolve().then(() => console.log('3'));
}, 0);

new Promise((resolve) => {
  console.log('4');
  resolve();
})
  .then(() => {
    console.log('5');
  })
  .then(() => {
    console.log('6');
  });

setTimeout(() => {
  console.log('7');
}, 0);

console.log('8');

// 输出顺序：1 → 4 → 8 → 5 → 6 → 2 → 3 → 7
// 解析：
// 同步：1, 4（Promise构造函数同步执行）, 8
// 微任务：5, 6
// 宏任务1：2, 然后微任务3
// 宏任务2：7
```

### 5.2 Node.js EventLoop 差异

```javascript
// Node.js 事件循环有 6 个阶段：
// ┌───────────────────────────┐
// │         timers            │ — setTimeout / setInterval 回调
// │     pending callbacks     │ — I/O 相关回调
// │       idle, prepare       │ — 内部使用
// │          poll             │ — 获取新的 I/O 事件
// │          check            │ — setImmediate 回调
// │     close callbacks       │ — socket.on('close') 等
// └───────────────────────────┘

// Node 中的 setTimeout vs setImmediate
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
// 顺序不确定（取决于进程启动耗时）

// 但在 I/O 回调内，setImmediate 总是先执行
const fs = require('fs');
fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
});
// 始终输出：immediate → timeout

// process.nextTick 优先于所有微任务
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('nextTick'));
// 输出：nextTick → promise
```

---

## 第六章：深拷贝

### 6.1 完整深拷贝实现

#### 💡 大厂面试真题（百度）：实现一个深拷贝函数，处理循环引用和特殊对象

```javascript
function deepClone(target, map = new WeakMap()) {
  // 基本类型直接返回
  if (target === null || typeof target !== 'object') {
    return target;
  }

  // 处理循环引用
  if (map.has(target)) {
    return map.get(target);
  }

  // 处理特殊对象
  if (target instanceof Date) return new Date(target);
  if (target instanceof RegExp) return new RegExp(target.source, target.flags);
  if (target instanceof Error) return new Error(target.message);

  // 处理 Map
  if (target instanceof Map) {
    const cloneMap = new Map();
    map.set(target, cloneMap);
    target.forEach((value, key) => {
      cloneMap.set(deepClone(key, map), deepClone(value, map));
    });
    return cloneMap;
  }

  // 处理 Set
  if (target instanceof Set) {
    const cloneSet = new Set();
    map.set(target, cloneSet);
    target.forEach((value) => {
      cloneSet.add(deepClone(value, map));
    });
    return cloneSet;
  }

  // 处理数组和普通对象
  const cloneTarget = Array.isArray(target) ? [] : Object.create(Object.getPrototypeOf(target));
  map.set(target, cloneTarget);

  // 处理 Symbol 属性
  const symbolKeys = Object.getOwnPropertySymbols(target);
  symbolKeys.forEach((symKey) => {
    cloneTarget[symKey] = deepClone(target[symKey], map);
  });

  // 处理普通属性
  for (const key in target) {
    if (Object.prototype.hasOwnProperty.call(target, key)) {
      cloneTarget[key] = deepClone(target[key], map);
    }
  }

  return cloneTarget;
}

// 测试
const sym = Symbol('test');
const original = {
  num: 1,
  str: 'hello',
  bool: true,
  nul: null,
  undef: undefined,
  date: new Date(),
  regex: /test/gi,
  arr: [1, [2, 3]],
  map: new Map([['key', 'value']]),
  set: new Set([1, 2, 3]),
  [sym]: 'symbol value',
};
original.self = original; // 循环引用

const cloned = deepClone(original);
console.log(cloned.self === cloned); // true（正确处理循环引用）
console.log(cloned.date !== original.date); // true
console.log(cloned[sym]); // 'symbol value'
```

#### 🚩 面试考点
- `JSON.parse(JSON.stringify())` 的缺陷：丢失 `undefined`、函数、Symbol，不处理循环引用，Date 变字符串，RegExp 变空对象
- `structuredClone()` 是浏览器原生 API，可处理循环引用和大部分内置类型，但不支持函数和 DOM 节点
- WeakMap 用于解决循环引用，且不会阻止垃圾回收

---

## 第七章：手写核心函数

### 7.1 手写 new 操作符

#### 💡 大厂面试真题（阿里巴巴）：手写 new 的实现过程

```javascript
function myNew(Constructor, ...args) {
  // 1. 创建新对象，原型指向构造函数的 prototype
  const obj = Object.create(Constructor.prototype);
  // 2. 执行构造函数，this 指向新对象
  const result = Constructor.apply(obj, args);
  // 3. 如果构造函数返回对象，则使用该对象；否则返回新对象
  return result !== null && (typeof result === 'object' || typeof result === 'function')
    ? result
    : obj;
}

// 测试
function Person(name, age) {
  this.name = name;
  this.age = age;
}
Person.prototype.say = function () {
  return `${this.name}, ${this.age}`;
};

const p = myNew(Person, '张三', 30);
console.log(p.say()); // '张三, 30'
console.log(p instanceof Person); // true
```

### 7.2 compose 与 pipe

```javascript
// compose：从右到左组合函数
function compose(...fns) {
  if (fns.length === 0) return (v) => v;
  if (fns.length === 1) return fns[0];
  return fns.reduce(
    (a, b) =>
      (...args) =>
        a(b(...args))
  );
}

// pipe：从左到右组合函数
function pipe(...fns) {
  if (fns.length === 0) return (v) => v;
  if (fns.length === 1) return fns[0];
  return fns.reduce(
    (a, b) =>
      (...args) =>
        b(a(...args))
  );
}

// 测试
const add1 = (x) => x + 1;
const mul2 = (x) => x * 2;
const square = (x) => x * x;

console.log(compose(square, mul2, add1)(2)); // (2+1)*2 = 6, 6^2 = 36
console.log(pipe(add1, mul2, square)(2)); // 同上 = 36
```

### 7.3 数组扁平化

#### 💡 大厂面试真题（美团）：实现 Array.prototype.flat，支持指定深度

```javascript
// 递归实现
function flatten(arr, depth = 1) {
  if (depth <= 0) return arr.slice();
  return arr.reduce((acc, item) => {
    return acc.concat(Array.isArray(item) ? flatten(item, depth - 1) : item);
  }, []);
}

// 迭代实现（用栈）
function flattenIterative(arr, depth = 1) {
  const stack = arr.map((item) => [item, depth]);
  const result = [];

  while (stack.length) {
    const [item, d] = stack.pop();
    if (Array.isArray(item) && d > 0) {
      stack.push(...item.map((i) => [i, d - 1]));
    } else {
      result.push(item);
    }
  }

  return result.reverse();
}

// Infinity 深度展平
function flattenDeep(arr) {
  return arr.reduce(
    (acc, item) => acc.concat(Array.isArray(item) ? flattenDeep(item) : item),
    []
  );
}

// 测试
const nested = [1, [2, [3, [4, [5]]]]];
console.log(flatten(nested, 1)); // [1, 2, [3, [4, [5]]]]
console.log(flatten(nested, Infinity)); // [1, 2, 3, 4, 5]
```

### 7.4 数组去重

```javascript
// 方法1：Set（最简洁）
const unique1 = (arr) => [...new Set(arr)];

// 方法2：filter + indexOf
const unique2 = (arr) => arr.filter((item, index) => arr.indexOf(item) === index);

// 方法3：reduce
const unique3 = (arr) =>
  arr.reduce((acc, item) => (acc.includes(item) ? acc : [...acc, item]), []);

// 方法4：处理对象和 NaN 的完整版
function uniqueComplete(arr) {
  const seen = new Map();
  return arr.filter((item) => {
    // 特殊处理 NaN（NaN !== NaN）
    const key = Number.isNaN(item) ? 'NaN' : item;
    if (seen.has(key)) return false;
    seen.set(key, true);
    return true;
  });
}

// 测试
console.log(unique1([1, 2, 2, 3, NaN, NaN])); // [1, 2, 3, NaN]
```

---

## 第八章：类型转换

### 8.1 ToPrimitive 与隐式转换

#### 📘 深度讲解

对象转换为原始值时遵循 ToPrimitive 规则：
1. 如果有 `[Symbol.toPrimitive]` 方法，优先调用
2. hint 为 `"number"` 时：先 `valueOf()`，再 `toString()`
3. hint 为 `"string"` 时：先 `toString()`，再 `valueOf()`
4. hint 为 `"default"` 时（`==` 和 `+` 运算符）：同 `"number"`

```javascript
const obj = {
  [Symbol.toPrimitive](hint) {
    if (hint === 'number') return 42;
    if (hint === 'string') return 'hello';
    return true; // default
  },
};

console.log(+obj); // 42（hint: "number"）
console.log(`${obj}`); // 'hello'（hint: "string"）
console.log(obj + ''); // 'true'（hint: "default"）
```

### 8.2 经典面试题：[] == ![]

#### 💡 大厂面试真题（字节跳动）：解释 `[] == ![]` 为什么是 true

```javascript
console.log([] == ![]); // true

// 解析过程：
// 1. ![] → false（[] 是对象，为 truthy，取反为 false）
// 2. 变成 [] == false
// 3. false 转为 Number → 0，变成 [] == 0
// 4. [] 转原始值 → [].toString() → ""，变成 "" == 0
// 5. "" 转为 Number → 0，变成 0 == 0
// 6. 结果：true

// 更多经典类型转换题
console.log('' == false); // true（都转为 0）
console.log(null == undefined); // true（特殊规则）
console.log(null == 0); // false（null 不做类型转换）
console.log(NaN == NaN); // false（NaN 不等于任何值）

// 让 a == 1 && a == 2 && a == 3 为 true
const a = {
  value: 1,
  valueOf() {
    return this.value++;
  },
};
console.log(a == 1 && a == 2 && a == 3); // true
```

#### 🚩 面试考点
- `==` 的隐式转换规则：null 和 undefined 只互等，其他走 ToNumber
- `===` 不做类型转换，推荐始终使用
- `+` 运算符：有字符串则拼接，否则转数字
- 面试中出现 `==` 相关题目时，展示你对 ToPrimitive 完整流程的理解

---

## 附录：高频手写函数速查表

| 函数 | 核心要点 | 考察频率 |
| --- | --- | --- |
| Promise 完整实现 | resolvePromise、微任务、值穿透 | ⭐⭐⭐⭐⭐ |
| call/apply/bind | Symbol 避免覆盖、bind 支持 new | ⭐⭐⭐⭐⭐ |
| 防抖/节流 | leading/trailing 选项、cancel | ⭐⭐⭐⭐⭐ |
| 深拷贝 | 循环引用、特殊类型、WeakMap | ⭐⭐⭐⭐⭐ |
| new 操作符 | Object.create、返回值判断 | ⭐⭐⭐⭐ |
| instanceof | 原型链遍历 | ⭐⭐⭐⭐ |
| 柯里化 | 参数收集、fn.length | ⭐⭐⭐⭐ |
| EventEmitter | on/off/emit/once | ⭐⭐⭐⭐ |
| 数组扁平化 | 递归/迭代、指定深度 | ⭐⭐⭐ |
| compose/pipe | reduce 组合 | ⭐⭐⭐ |


Function.prototype.myCall = function (context, ...arge) {
	context = context == null ? globalThis : Object(context);
	const fn = Symbol("fn");
	context[fn] = this;

	const res = context[fn](...arge);
	delete context[fn];
	return res;
};

Function.prototype.myApply = function (context, ...arge) {
	context = context == null ? globalThis : Object(context);
	const fn = Symbol("fn");
	context[fn] = this;

	const res = context[fn](arge);
	delete context[fn];
	return res;
};

Function.prototype.myBind = function (context) {
	const self = this;

	return function fbind() {
		return self.apply(
			this instanceof fbind ? this : context,
			Windows.arguments,
		);
	};
};

function debounce(fn) {
	let timer = null;
	return function () {
		clearTimeout(timer);
		timer = setTimeout(() => {
			fn.apply(this, arguments);
		}, 500);
	};
}

function throttle() {
	let canRun = true;
	return function () {
		if (!canRun) return;
		canRun = false;
		setTimeout(() => {
			fn.apply(this, arguments);
			canRun = true;
		}, 500);
	};
}

function deepClone(target, map = new Map()) {
	if (typeof target === "object") {
		const cloneTarget = Array.isArray(target) ? [] : {};

		if (map.get(target)) return map.get(target);

		map.set(target, cloneTarget);

		for (const key in target) {
			cloneTarget[key] = deepClone(target[key], map);
		}
		return cloneTarget;
	}
	return target;
}

function dfsIterative(node) {
	if (!node) return [];

	const result = [];
	const stack = [node];

	while (stack.length > 0) {
		const current = stack.pop();

		result.push(current.value);

		if (current.children && current.children.length > 0) {
			for (let i = current.children.length - 1; i >= 0; i--) {
				stack.push(current.children[i]);
			}
		}
	}
	return result;
}

function bfs(node) {
	if (!node) return [];

	const result = [];
	const queue = [node];

	while (queue.length > 0) {
		const current = queue.shift();

		result.push(current.value);

		if (current.children && current.children.length > 0) {
			for (const child of current.children) {
				queue.push(child);
			}
		}
	}
	return result;
}

function _new(fn, ...args) {
	const obj = Object.create(fn.prototype);
	const result = fn.apply(obj, args);
	return result instanceof Object ? result : obj;
}

function fibonacciRecursive(n) {
	if (n <= 0) return 0;
	if (n === 1) return 1;

	return fibonacciRecursive(n - 1) + fibonacciRecursive(n - 2);
}

const PENDING = "pending";
const FULFILLED = "fulfilled";
const REJECTED = "rejected";

function MyPromise(executor) {
	this.status = PENDING;
	this.value = undefined;
	this.reason = undefined;
	this.onResolvedCallbacks = [];
	this.onRejectedCallbacks = [];

	const resolve = (value) => {
		if (this.status === PENDING) {
			this.status = FULFILLED;
			this.value = value;
			this.onResolvedCallbacks.forEach((fn) => fn());
		}
	};

	const reject = (reason) => {
		if (this.status === PENDING) {
			this.status = REJECTED;
			this.reason = reason;
			this.onRejectedCallbacks.forEach((fn) => fn());
		}
	};

	try {
		executor(resolve, reject);
	} catch (e) {
		reject(e);
	}
}

MyPromise.prototype.then = function (onFulfilled, onRejected) {
	onFulfilled = typeof onFulfilled === "function" ? onFulfilled : (v) => v;
	onRejected =
		typeof onRejected === "function"
			? onRejected
			: (e) => {
					throw e;
				};

	const promise2 = new MyPromise((resolve, reject) => {
		if (this.status === FULFILLED) {
			queueMicrotask(() => {
				try {
					const x = onFulfilled(this.value);
					resolvePromise(promise2, x, resolve, reject);
				} catch (e) {
					reject(e);
				}
			});
		} else if (this.status === REJECTED) {
			queueMicrotask(() => {
				try {
					const x = onRejected(this.reason);
					resolvePromise(promise2, x, resolve, reject);
				} catch (e) {
					reject(e);
				}
			});
		} else if (this.status === PENDING) {
			this.onResolvedCallbacks.push(() => {
				queueMicrotask(() => {
					try {
						const x = onFulfilled(this.value);
						resolvePromise(promise2, x, resolve, reject);
					} catch (e) {
						reject(e);
					}
				});
			});
			this.onRejectedCallbacks.push(() => {
				queueMicrotask(() => {
					try {
						const x = onRejected(this.reason);
						resolvePromise(promise2, x, resolve, reject);
					} catch (e) {
						reject(e);
					}
				});
			});
		}
	});

	return promise2;
};

// --- 新增方法 ---

// catch 方法：本质就是 then 的第二个参数
MyPromise.prototype.catch = function (onRejected) {
	return this.then(undefined, onRejected);
};

// 辅助函数：判断是否是 PromiseLike (Thenable)
function isPromiseLike(obj) {
	return obj && typeof obj.then === "function";
}

// 静态 resolve 方法
MyPromise.resolve = (value) => {
	// 1. 如果本身就是 MyPromise 实例，直接返回
	if (value instanceof MyPromise) return value;

	// 2. 如果是 Thenable 对象
	if (isPromiseLike(value)) {
		return new MyPromise((resolve, reject) => {
			value.then(resolve, reject);
		});
	}

	// 3. 普通值
	return new MyPromise((resolve) => {
		resolve(value);
	});
};

// 静态 reject 方法
MyPromise.reject = (reason) =>
	new MyPromise((resolve, reject) => {
		reject(reason);
	});

// --- 原有逻辑 ---

function resolvePromise(promise2, x, resolve, reject) {
	if (promise2 === x) {
		return reject(new TypeError("Chaining cycle detected for promise"));
	}

	let called = false;
	if ((typeof x === "object" && x !== null) || typeof x === "function") {
		try {
			const then = x.then;
			if (typeof then === "function") {
				then.call(
					x,
					(y) => {
						if (called) return;
						called = true;
						resolvePromise(promise2, y, resolve, reject);
					},
					(r) => {
						if (called) return;
						called = true;
						reject(r);
					},
				);
			} else {
				resolve(x);
			}
		} catch (e) {
			if (called) return;
			called = true;
			reject(e);
		}
	} else {
		resolve(x);
	}
}

// 1. 接收一个 Promise 数组（或迭代器）。
// 2. 返回一个新的 Promise。
// 3. 只有当数组中**所有** Promise 都成功时，才 resolve 结果数组。
// 4. 只要有一个失败，立即 reject。
function myPromiseAll(promises) {
	return new Promise((resolve, reject) => {
		const items = Array.from(promises);
		const len = items.length;
		if (len === 0) return resolve([]);

		const results = new Array(len);
		let resolvedCount = 0;

		items.forEach((p, i) => {
			Promise.resolve(p).then(
				(value) => {
					results[i] = value;
					resolvedCount++;
					if (resolvedCount === len) resolve(results);
				},
				(err) => reject(err),
			);
		});
	});
}

// **原理**：返回最先改变状态（成功或失败）的那个 Promise 的结果。
// - **场景**：超时控制（如请求 5s 没返回则提示超时）。

function myPromiseRace(promises) {
	return new Promise((resolve, reject) => {
		for (const p of promises) {
			Promise.resolve(p).then(resolve, reject);
		}
	});
}

// Promise 限制并发数

async function promisePool(tasks, limit) {
	if (limit <= 0) throw new TypeError("limit must be >= 1");

	const results = [];
	const executing = new Set();

	for (const task of tasks) {
		const p = Promise.resolve().then(() => task());
		results.push(p);

		executing.add(p);
		const clean = () => executing.delete(p);
		p.finally(clean);

		if (executing.size >= limit) {
			// 不让单个 reject 中断调度：捕获 race 的拒绝
			await Promise.race(executing).catch(() => {});
		}
	}
	return Promise.all(results);
}

class MyEventEmitter {
	constructor() {
		this._events = {};
		this.maxListeners = 10; // 资深开发必加：防止内存泄漏
	}

	on(event, listener) {
		if (!this._events[event]) this._events[event] = [];

		// 监控监听器数量
		if (this._events[event].length >= this.maxListeners) {
			console.warn(
				`[Warning] MaxListenersExceededWarning: ${event} 监听器超过 ${this.maxListeners} 个`,
			);
		}

		this._events[event].push(listener);
	}

	emit(event, ...args) {
		// 资深开发细节：如果触发 error 且没监听器，Node.js 必须崩溃
		if (
			event === "error" &&
			(!this._events.error || this._events.error.length === 0)
		) {
			throw args[0] instanceof Error ? args[0] : new Error("Unhandled error");
		}

		if (this._events[event]) {
			// 浅拷贝数组执行，防止在执行过程中数组被修改（如 once 场景）
			[...this._events[event]].forEach((fn) => fn.apply(this, args));
		}
	}

	once(event, listener) {
		const wrapper = (...args) => {
			listener.apply(this, args);
			this.off(event, wrapper);
		};
		// 核心修正：挂载原始引用，让 off 能找到它
		wrapper.origin = listener;
		this.on(event, wrapper);
	}

	off(event, listener) {
		if (this._events[event]) {
			this._events[event] = this._events[event].filter(
				(l) => l !== listener && l.origin !== listener, // 同时匹配 wrapper 和原函数
			);
		}
	}
}