# TypeScript 高级面试题集 (TypeScript Expert)

面向前端高阶面试，深入探索类型体操、编译原理及在 React 中的最佳实践。

---

## 第一章：类型系统基础

### 1.1 基本类型与联合交叉

- **联合类型 (Union Types `|`)**：表示一个值可以是几种类型之一（类似于 OR 逻辑）。
- **交叉类型 (Intersection Types `&`)**：将多个类型合并为一个类型（类似于 AND 逻辑）。

```typescript
type A = { a: number };
type B = { b: string };

type Union = A | B; // 可以是 A 或 B 或 AB 都有
type Intersection = A & B; // 必须同时拥有 a 和 b 属性
```

### 1.2 never / unknown / any 的核心区别

#### 📘 深度讲解

1. `any`：**逃生舱**，放弃了所有的类型检查。任何类型都可以赋给 `any`，`any` 也能赋给任何类型。
2. `unknown`：**安全的 any**。任何类型都可以赋给 `unknown`，但 `unknown` 只能赋给 `unknown` 或 `any`。**在对 unknown 类型的值执行操作之前，必须先进行类型收窄。**
3. `never`：**底端类型 (Bottom Type)**。表示那些永不存在的值的类型（如总是抛出异常或死循环的函数返回值）。任何类型都不能赋给 `never`（除了 `never` 本身）。

#### 💡 大厂面试真题（字节跳动）：如何利用 never 实现穷尽检查 (Exhaustive Check)？

**专家级回答：**
在 switch-case 语句或 if-else 链中，利用 `never` 类型可以确保我们处理了联合类型的所有可能情况。

```typescript
type Shape = 'circle' | 'square';

function getArea(shape: Shape) {
  switch (shape) {
    case 'circle': return Math.PI * 1 * 1;
    case 'square': return 1 * 1;
    default:
      // 如果将来 Shape 增加了一种类型 (如 'triangle')，
      // 但这里没有处理，TS 编译器会在这里报错，因为 'triangle' 不能赋给 never。
      const _exhaustiveCheck: never = shape;
      return _exhaustiveCheck;
  }
}
```

### 1.3 类型守卫与收窄

TS 如何在运行时安全地缩小类型范围？
1. **`typeof`**：用于基本类型 (`string`, `number`, `boolean`, `symbol`)。
2. **`instanceof`**：用于类实例。
3. **`in`**：用于检查对象是否包含特定属性。
4. **自定义类型守卫 (Type Predicate)**：返回值类型为 `parameterName is Type`。

```typescript
// 自定义类型守卫示例
function isStringArray(arr: unknown[]): arr is string[] {
  return arr.length > 0 && typeof arr[0] === 'string';
}

function processArray(data: unknown[]) {
  if (isStringArray(data)) {
    // 这里 data 被收窄为 string[]
    console.log(data.join(','));
  }
}
```

---

## 第二章：泛型与条件类型

### 2.1 泛型约束与默认值

泛型允许我们在定义函数、接口或类时不预先指定具体的类型，而在使用的时候再指定类型。

```typescript
// extends 关键字用于约束泛型
interface HasLength {
  length: number;
}

// T 必须包含 length 属性
function logLength<T extends HasLength>(arg: T): T {
  console.log(arg.length);
  return arg;
}
logLength([1, 2, 3]); // ✅ OK
logLength("hello"); // ✅ OK
// logLength(123); // ❌ 报错，number 没有 length
```

### 2.2 条件类型 (Conditional Types)

#### 📘 深度讲解

条件类型的语法类似于三元运算符：`T extends U ? X : Y`。
如果类型 `T` 能够赋值给类型 `U`，则类型为 `X`，否则为 `Y`。

```typescript
// 简单示例
type IsString<T> = T extends string ? true : false;
type A = IsString<"hello">; // true
type B = IsString<number>; // false
```

#### 💡 大厂面试真题（腾讯）：解释分布式条件类型 (Distributive Conditional Types)，并说明如何阻止其分发？

**专家级回答：**
当条件类型作用于**裸类型参数 (Naked Type Parameter)**，并且该参数是**联合类型**时，条件类型会自动分发。

```typescript
type ToArray<T> = T extends any ? T[] : never;
// 分发过程：ToArray<string | number> -> ToArray<string> | ToArray<number>
type ArrType = ToArray<string | number>; // 结果是 string[] | number[]

// 阻止分发的方法：用方括号将泛型参数包裹起来（不再是裸类型）
type ToArrayNonDistributive<T> = [T] extends [any] ? T[] : never;
// 结果是 (string | number)[]
type ArrType2 = ToArrayNonDistributive<string | number>; 
```

### 2.3 infer 关键字提取类型

`infer` 只能在条件类型的 `extends` 子句中使用，用于声明一个类型变量并推断其类型。

```typescript
// 获取函数返回值的类型 (内置 ReturnType 的原理)
type MyReturnType<T> = T extends (...args: any[]) => infer R ? R : any;

type Fn = () => boolean;
type R = MyReturnType<Fn>; // boolean
```

---

## 第三章：类型体操实战 (Type Challenges)

#### 💡 大厂面试真题（美团）：手写内置工具类型 `Pick`, `Omit`, `Exclude`, `Extract`。

```typescript
// 1. Exclude：从联合类型 T 中排除 U
// 利用分布式条件类型
type MyExclude<T, U> = T extends U ? never : T;
type T0 = MyExclude<"a" | "b" | "c", "a">; // "b" | "c"

// 2. Extract：提取联合类型 T 中可以赋值给 U 的类型
type MyExtract<T, U> = T extends U ? T : never;
type T1 = MyExtract<"a" | "b" | "c", "a" | "f">; // "a"

// 3. Pick：从对象类型 T 中挑选一组属性 K
// 必须约束 K 是 T 的 key
type MyPick<T, K extends keyof T> = {
  [P in K]: T[P];
};

// 4. Omit：从对象类型 T 中剔除属性 K
// 先用 Exclude 获取剩余的 key，再用 Pick 构建对象
type MyOmit<T, K extends keyof any> = MyPick<T, MyExclude<keyof T, K>>;
```

#### 💡 高级体操：深度遍历操作

```typescript
// 1. DeepPartial：深度将所有属性转为可选
type DeepPartial<T> = T extends Function
  ? T
  : T extends Array<infer U>
  ? _DeepPartialArray<U>
  : T extends object
  ? _DeepPartialObject<T>
  : T | undefined;

interface _DeepPartialArray<T> extends Array<DeepPartial<T>> {}
type _DeepPartialObject<T> = {
  [P in keyof T]?: DeepPartial<T[P]>;
};

// 2. TupleToUnion：元组转联合类型
type Tuple = ['a', 'b', 'c'];
// 写法1：索引访问
type TupleToUnion1<T extends any[]> = T[number]; 
// 写法2：infer
type TupleToUnion2<T extends any[]> = T extends Array<infer U> ? U : never;

// 3. Awaited：获取 Promise 的泛型类型 (深度解包)
type MyAwaited<T> = T extends null | undefined
  ? T
  : T extends object & { then(onfulfilled: infer F, ...args: infer _): any }
  ? F extends (value: infer V, ...args: infer _) => any
    ? MyAwaited<V>
    : never
  : T;
```

---

## 第四章：React + TypeScript 最佳实践

### 4.1 组件类型定义

#### 📘 深度讲解

React 组件主要有两种定义方式：
1. **直接标注参数**（推荐）：`const Comp = (props: Props) => {}`
2. **`React.FC` (FunctionComponent)**：`const Comp: React.FC<Props> = (props) => {}`

**为什么现在不推荐使用 `React.FC`？**
1. 它隐式地包含了 `children`，即使你的组件不接受 `children`，使用时传了也不会报错（React 18 修复了这个问题，移除了隐式的 children）。
2. 不支持泛型组件（Generic Components）。

#### 💡 大厂面试真题（阿里巴巴）：如何编写一个类型安全的泛型组件 (如一个通用的 List 组件)？

```tsx
import React from 'react';

// 泛型接口
interface ListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
}

// 泛型箭头函数组件 (需要加个尾部逗号 <T,>，否则会被解析为 JSX 标签)
const List = <T,>({ items, renderItem }: ListProps<T>) => {
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>{renderItem(item, index)}</li>
      ))}
    </ul>
  );
};

// 使用：类型会自动推导
export default function App() {
  const users = [{ id: 1, name: 'Tom' }, { id: 2, name: 'Jerry' }];
  
  return (
    <List 
      items={users}
      renderItem={(user) => <span>{user.name.toUpperCase()}</span>} 
    />
  );
}
```

### 4.2 Hooks 类型定义

- `useState`：通常依靠类型推导，如果初始值为 null 或空数组，需要显式指定：`useState<User | null>(null)`。
- `useRef`：
  - 如果用于存储可变值，且不需要引发重渲染：`useRef<number>(0)`。
  - 如果用于获取 DOM 元素引用：`useRef<HTMLDivElement>(null)`。初始值必须传 `null`，这样 ref 对象的 current 就是只读的。

---

## 第五章：类型系统深度概念

### 5.1 协变与逆变 (Covariance and Contravariance)

#### 📘 深度讲解

- **协变**：允许子类型被赋值给父类型。（对象属性、数组、函数返回值通常是协变的）。
- **逆变**：允许父类型被赋值给子类型。（在 TS 中，只有**函数的参数**是逆变的）。
- **双变**：既允许协变也允许逆变。（早期 TS 中函数参数是双变的，如果开启 `strictFunctionTypes: true`，则强制变为逆变）。

#### 💡 大厂面试真题（百度）：解释为什么函数参数必须是逆变的，返回值必须是协变的？

**专家级回答：**

假设有类 `Animal` 和它的子类 `Dog` (Dog 拥有额外方法 bark)。

```typescript
class Animal { name: string; }
class Dog extends Animal { bark() {} }

type Callback = (dog: Dog) => Animal;

// 1. 返回值是协变的（安全）：
// 如果实际传入的函数返回 Dog（子类），由于外部期待的是 Animal（父类），
// 父类需要的属性 name 在子类中一定存在，所以是安全的。

// 2. 参数是逆变的（安全）：
// 如果实际传入的函数接收的是 Animal（父类），由于外部会传入 Dog（子类），
// 函数内部只会调用 Animal 的属性（如 name），传入的 Dog 完全满足要求，所以安全。
// 反之，如果参数是协变（传入接收 Dog 的函数），外部可能传入 Cat，
// 函数内部调用 dog.bark() 时就会报错！因此，函数参数必须是逆变或双变（严格模式下逆变）。
```
