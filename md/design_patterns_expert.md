# 设计模式系统化 (Design Patterns)

面向前端高阶面试，结合 React/Vue 和现代 JS 语境，深度解析核心设计模式的应用场景与落地。

---

## 第一章：SOLID 原则与创建型模式

### 1.1 SOLID 五大设计原则

#### 📘 深度讲解

设计模式的基石是 SOLID 原则。在前端语境下：
1. **单一职责原则 (Single Responsibility)**：一个函数/组件只做一件事。例如将数据获取与 UI 渲染分离（Container & Presentational Components）。
2. **开闭原则 (Open/Closed)**：对扩展开放，对修改封闭。高阶组件 (HOC)、Render Props、Vue 的插槽 (Slot) 都是开闭原则的体现。
3. **里氏替换原则 (Liskov Substitution)**：子类可以替换父类且程序正常工作。在前端多体现在 TypeScript 的接口实现和组件多态上。
4. **接口隔离原则 (Interface Segregation)**：组件不应依赖它不需要的 props。拆分庞大的 interface，避免 `any` 滥用。
5. **依赖倒置原则 (Dependency Inversion)**：高层模块不应依赖低层模块，两者都应依赖抽象。如通过 Context 注入依赖，而不是在组件内直接 `import` 具体的 API 实例。

### 1.2 单例模式 (Singleton Pattern)

#### 💡 大厂面试真题（腾讯）：前端领域有哪些单例模式的应用场景？如何用闭包和 ES6 class 实现？

**应用场景：**
1. 全局状态管理库（Redux/Vuex 的 Store）
2. 全局唯一的 UI 组件（Message 弹窗、Loading 遮罩）
3. 数据库连接池、Axios 实例化配置

**专家级回答与代码实现：**

```javascript
// 方式一：闭包实现（利用立即执行函数隐藏实例）
const SingletonClosure = (function () {
  let instance = null;

  function createInstance() {
    return { timestamp: Date.now() };
  }

  return {
    getInstance: function () {
      if (!instance) {
        instance = createInstance();
      }
      return instance;
    }
  };
})();

// 方式二：ES6 Class 实现（代理模式配合）
class GlobalStore {
  constructor(name) {
    this.name = name;
  }
}

// 通过 Proxy 拦截 new 操作符
const SingletonProxy = (function () {
  let instance = null;
  return new Proxy(GlobalStore, {
    construct(target, args) {
      if (!instance) {
        instance = new target(...args);
      }
      return instance;
    }
  });
})();

const s1 = new SingletonProxy('Vuex');
const s2 = new SingletonProxy('Redux');
console.log(s1 === s2); // true，s2 名字也是 Vuex
```

### 1.3 工厂模式 (Factory Pattern)

#### 🚩 面试考点
工厂模式分为简单工厂、工厂方法和抽象工厂。前端最常用的是简单工厂，用于隐藏对象创建的复杂逻辑（如根据权限或类型返回不同组件的包装）。

```javascript
// 简单工厂模式（根据类型生产实例）
class ButtonFactory {
  createButton(type) {
    switch (type) {
      case 'primary': return new PrimaryButton();
      case 'danger': return new DangerButton();
      default: return new DefaultButton();
    }
  }
}

// React 中的应用 (渲染工厂)
const ComponentFactory = ({ type, data }) => {
  const componentMap = {
    text: <TextComponent {...data} />,
    image: <ImageComponent {...data} />,
    video: <VideoComponent {...data} />
  };
  return componentMap[type] || <FallbackComponent />;
};
```

---

## 第二章：结构型模式

### 2.1 装饰器模式 (Decorator Pattern)

#### 📘 深度讲解

装饰器模式在不改变原有对象结构的前提下，动态地给对象增加一些额外的职责。
- **与继承的对比**：继承是静态的，装饰器是动态的，更加灵活。
- **与代理模式的对比**：代理模式通常控制对原始对象的访问（权限拦截），而装饰器模式主要是增强对象的功能。

#### 💡 大厂面试真题（阿里巴巴）：Babel 中的 `@Decorator` 语法和高阶组件 (HOC) 是装饰器模式吗？请分别举例说明。

**专家级回答：**
两者都是典型的装饰器模式。
1. **ES Next 装饰器**：常用于类的方法拦截（如防抖、日志埋点、计算属性缓存）。Mobx 的 `@observable`、NestJS 的路由装饰器都是这种体现。
2. **React HOC**：高阶组件本质上是一个函数，接收一个组件，返回一个增强后的新组件。

```javascript
// 1. ES Decorator (方法装饰器示例：日志收集)
function log(target, name, descriptor) {
  const originalMethod = descriptor.value;
  descriptor.value = function (...args) {
    console.log(`[Log] Calling ${name} with`, args);
    return originalMethod.apply(this, args);
  };
  return descriptor;
}

class MathOps {
  @log
  add(a, b) { return a + b; }
}

// 2. React HOC (装饰器模式在组件上的应用：注入权限状态)
const withAuth = (WrappedComponent) => {
  return function EnhancedComponent(props) {
    const isLogin = checkAuthStatus();
    if (!isLogin) return <div>Please Login</div>;
    return <WrappedComponent {...props} userRole="admin" />;
  };
};

const AdminPanel = (props) => <div>Welcome Admin</div>;
const ProtectedAdminPanel = withAuth(AdminPanel);
```

### 2.2 代理模式 (Proxy Pattern)

#### 🚩 面试考点
保护代理、虚拟代理、缓存代理。前端应用最广的是缓存代理和 ES6 `Proxy` 对象拦截。Vue3 的响应式系统就是基于 Proxy 实现的。

```javascript
// 缓存代理示例：计算斐波那契数列
const getFib = (n) => (n <= 2 ? 1 : getFib(n - 1) + getFib(n - 2));

const proxyFib = (function () {
  const cache = {}; // 闭包存储缓存
  return function (n) {
    if (cache[n] !== undefined) {
      return cache[n];
    }
    return (cache[n] = getFib(n));
  };
})();

console.log(proxyFib(40)); // 首次计算很慢
console.log(proxyFib(40)); // 瞬间返回
```

### 2.3 适配器模式 (Adapter Pattern)

用于解决两个接口不兼容的问题。常见场景：重构老代码时替换第三方库（如从 jQuery 迁移到 Axios，但业务代码不改）、抹平不同浏览器的 API 差异、前后端数据格式转换。

```javascript
// 后端返回的数据格式： { res_code: 200, user_info: { nm: 'Tom', ag: 18 } }
// 前端需要的格式： { code: 200, data: { name: 'Tom', age: 18 } }

// 适配器函数
function dataAdapter(backendData) {
  return {
    code: backendData.res_code,
    data: {
      name: backendData.user_info.nm,
      age: backendData.user_info.ag
    }
  };
}
```

---

## 第三章：行为型模式

### 3.1 观察者模式 vs 发布订阅模式

#### 💡 大厂面试真题（字节跳动）：详细比较观察者模式和发布订阅模式的异同，并分别手写实现。

**专家级回答：**
- **观察者模式**：Subject（目标）和 Observer（观察者）直接相互依赖。目标状态变化时，直接调用观察者的 update 方法。Vue 2 的数据劫持（Dep 和 Watcher）就是典型的观察者模式。
- **发布订阅模式**：在发布者和订阅者之间存在一个**事件调度中心（Event Bus/Broker）**，双方互不关心，完全解耦。Node.js 的 `EventEmitter`、Vue 的 `$on/$emit`、Redux 的原理都是发布订阅。

```javascript
// 1. 观察者模式实现
class Subject {
  constructor() {
    this.observers = [];
  }
  addObserver(observer) {
    this.observers.push(observer);
  }
  notify(data) {
    this.observers.forEach(obs => obs.update(data)); // 直接通信
  }
}

class Observer {
  constructor(name) { this.name = name; }
  update(data) {
    console.log(`${this.name} received: ${data}`);
  }
}

// 2. 发布订阅模式实现 (Event Bus)
class EventEmitter {
  constructor() {
    this.events = {}; // 调度中心
  }

  on(eventName, callback) {
    if (!this.events[eventName]) this.events[eventName] = [];
    this.events[eventName].push(callback);
  }

  emit(eventName, ...args) {
    if (!this.events[eventName]) return;
    this.events[eventName].forEach(cb => cb.apply(this, args)); // 通过中介通信
  }

  off(eventName, callback) {
    if (!this.events[eventName]) return;
    this.events[eventName] = this.events[eventName].filter(cb => cb !== callback);
  }

  once(eventName, callback) {
    const fn = (...args) => {
      callback.apply(this, args);
      this.off(eventName, fn);
    };
    this.on(eventName, fn);
  }
}
```

### 3.2 策略模式 (Strategy Pattern)

#### 📘 深度讲解
策略模式定义了一系列算法，把它们一个个封装起来，并且使它们可以相互替换。**主要用于消除代码中大量的 `if-else` 或 `switch-case`。**

```javascript
// ❌ 坏代码：违反开闭原则
function calculateBonus(level, salary) {
  if (level === 'S') return salary * 4;
  if (level === 'A') return salary * 3;
  if (level === 'B') return salary * 2;
  return salary;
}

// ✅ 好代码：策略模式
const strategies = {
  S: (salary) => salary * 4,
  A: (salary) => salary * 3,
  B: (salary) => salary * 2,
  default: (salary) => salary
};

function calculateBonusProxy(level, salary) {
  const strategy = strategies[level] || strategies.default;
  return strategy(salary);
}
// 如果新增级别 C，只需在 strategies 对象中增加一行即可，不需要修改主逻辑。
```

### 3.3 状态模式 (State Pattern)

#### 🚩 面试考点
状态机（FSM, Finite State Machine）。和策略模式相似，但状态模式中，状态之间是可以互相转换的，且对象行为随内部状态变化而改变。

**前端应用场景**：Promise (Pending/Fulfilled/Rejected)、游戏角色状态、复杂表单流转。

```javascript
// Promise 就是典型的状态机模式
class StateMachine {
  constructor() {
    this.state = 'pending'; // 初始状态
  }

  resolve() {
    if (this.state === 'pending') {
      this.state = 'fulfilled';
      this.executeFulfilledLogic();
    }
  }

  reject() {
    if (this.state === 'pending') {
      this.state = 'rejected';
      this.executeRejectedLogic();
    }
  }
}
```
