# 算法复习

算法指南。我们不只是刷题，而是深入理解算法背后的思维逻辑，并将其与前端实际场景（如 Virtual DOM、React Fiber、Lighthouse 性能分析）相结合。

---

## 第一章：核心数据结构——前端高频场景解析

### 1.1 链表 (Linked List)：React Fiber 的脊梁

#### 📘 深度讲解：为什么 Fiber 选择链表？
React 16+ 的 Fiber 架构将渲染过程从递归改为循环。为了支持“可中断”和“优先级调度”，React 将组件树转换成了链表结构。
-   **child**: 指向第一个子节点。
-   **sibling**: 指向下一个兄弟节点。
-   **return**: 指向父节点。

**优势**：在遍历过程中，如果时间片用完，React 只需要保存当前 Fiber 节点的指针，下次恢复时可以直接从该节点继续，而无需像递归那样重新开始。

#### 💡 手写代码：LRU (Least Recently Used) 缓存算法
LRU 是大厂面试最爱考察的算法之一，常用于浏览器缓存、Vue 的 `keep-alive` 缓存管理。

```javascript
/**
 * LRU 缓存 (哈希表 + 双向链表)
 * 复杂度：get O(1), put O(1)
 */
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map(); // 用于快速定位
    this.head = { key: 0, value: 0 }; // 哨兵头节点
    this.tail = { key: 0, value: 0 }; // 哨兵尾节点
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  get(key) {
    if (!this.map.has(key)) return -1;
    const node = this.map.get(key);
    this._moveToHead(node); // 访问后移动到头部，表示最新使用
    return node.value;
  }

  put(key, value) {
    if (this.map.has(key)) {
      const node = this.map.get(key);
      node.value = value;
      this._moveToHead(node);
    } else {
      const newNode = { key, value };
      this.map.set(key, newNode);
      this._addToHead(newNode);
      if (this.map.size > this.capacity) {
        const removed = this._removeTail();
        this.map.delete(removed.key);
      }
    }
  }

  _addToHead(node) {
    node.prev = this.head;
    node.next = this.head.next;
    this.head.next.prev = node;
    this.head.next = node;
  }

  _removeNode(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  _moveToHead(node) {
    this._removeNode(node);
    this._addToHead(node);
  }

  _removeTail() {
    const node = this.tail.prev;
    this._removeNode(node);
    return node;
  }
}
```

### 1.2 树 (Tree)：从 DOM 到虚拟 DOM

#### 📘 深度讲解：DOM 树的深度优先遍历 (DFS) 与 广度优先遍历 (BFS)
前端开发中，树结构无处不在（DOM 树、File Tree、AST）。

1.  **DFS (常用作递归处理组件)**：
    -   **场景**：React 的渲染过程、文件夹扫描。
    -   **手写要点**：使用栈（Stack）或递归。
2.  **BFS (常用作查找最近节点)**：
    -   **场景**：计算 DOM 树的最大宽度、寻找最近的公共父节点。
    -   **手写要点**：使用队列（Queue）。

#### 💡 手写代码：非递归实现 DOM 树遍历

```javascript
// DFS 非递归 (栈)
function traverseDFS(root) {
  if (!root) return;
  const stack = [root];
  while (stack.length) {
    const node = stack.pop();
    console.log(node.tagName);
    // 先压入右边子节点，后压入左边，保证左边先弹出
    for (let i = node.children.length - 1; i >= 0; i--) {
      stack.push(node.children[i]);
    }
  }
}

// BFS 非递归 (队列)
function traverseBFS(root) {
  if (!root) return;
  const queue = [root];
  while (queue.length) {
    const node = queue.shift();
    console.log(node.tagName);
    for (let i = 0; i < node.children.length; i++) {
      queue.push(node.children[i]);
    }
  }
}
```

### 1.3 堆 (Heap) 与 优先级队列 (Priority Queue)

#### 📘 深度讲解：Scheduler 调度的核心
React 的 `Scheduler` 模块为了实现优先级调度，内部维护了一个 **最小堆 (Min-Heap)**。
-   **原理**：将所有待执行的任务按过期时间（Expiration Time）存入堆中。
-   **价值**：每次调度时，只需要以 $O(1)$ 的复杂度取出堆顶元素，即当前最紧急的任务。插入新任务的复杂度为 $O(\log N)$。

#### 🚩 面试考点 (Key Highlights)
-   **链表反转**：基础题，考察指针操作熟练度。
-   **二叉树的最大深度/路径总和**：考察递归思维。
-   **合法的括号序列**：考察栈（Stack）的经典应用。
-   **堆排序与前 K 个高频元素**：考察对复杂数据结构的理解。

#### 💡 大厂面试真题 (字节跳动/美团)
**Q1: 如何判断一个单链表是否有环？**

**专家级回答 (快慢指针)**：
使用两个指针，`slow` 每次走一步，`fast` 每次走两步。如果链表有环，`fast` 最终一定会追上 `slow`（套圈原理）；如果链表无环，`fast` 会先到达 `null`。该算法的空间复杂度为 $O(1)$。

**Q2: 介绍一下 Diff 算法中如何利用 Key 优化树的对比？**

**专家级回答**：
在 Vue 或 React 的 Diff 算法中，`key` 的本质是 **哈希索引**。如果没有 `key`，算法只能按顺序比较。有了 `key`，我们可以通过 Map 建立旧节点的映射关系，从而将查找旧节点的复杂度从 $O(N)$ 降至 $O(1)$。这使得算法能够准确判断出节点是移动了、删除了还是新增了，极大地减少了不必要的 DOM 操作。

## 第二章：核心算法思想——从暴力到优雅

### 2.1 排序与搜索：效率的基石

#### 📘 深度讲解：快速排序 (Quick Sort) 的分治思想
快排是面试中手写频率最高的排序算法。它的核心是 **分治 (Divide and Conquer)**：
1.  **选择基准 (Pivot)**：通常选择中间元素。
2.  **分区 (Partition)**：将比基准小的移到左边，大的移到右边。
3.  **递归**：对左右子序列重复上述过程。

**复杂度**：平均 $O(N \log N)$，最坏 $O(N^2)$（当数组已经有序且基准选择不当时）。

#### 💡 手写代码：快速排序 (简洁版)

```javascript
function quickSort(arr) {
  if (arr.length <= 1) return arr;
  const pivot = arr[Math.floor(arr.length / 2)];
  const left = [];
  const right = [];
  const middle = [];

  for (let item of arr) {
    if (item < pivot) left.push(item);
    else if (item > pivot) right.push(item);
    else middle.push(item);
  }

  return [...quickSort(left), ...middle, ...quickSort(right)];
}
```

#### 📘 深度讲解：二分查找 (Binary Search) 的边界艺术
二分查找不仅用于在有序数组中找数，更是一种“排除法”思维。

**注意细节**：
-   **循环条件**：`left <= right` 还是 `left < right`？
-   **中点计算**：`Math.floor((left + right) / 2)` 可能会溢出，专家建议使用 `left + Math.floor((right - left) / 2)`。

### 2.2 动态规划 (Dynamic Programming)：化繁为简

#### 📘 深度讲解：DP 的三个步骤
动态规划是解决“最优子结构”和“重叠子问题”的神器。
1.  **定义状态**：`dp[i]` 代表什么意思？
2.  **状态转移方程**：`dp[i]` 如何由 `dp[i-1]`、`dp[i-2]` 推导出来？
3.  **初始化与边界**：设置初始值（如 `dp[0] = 0`）。

**典型场景**：爬楼梯、最长递增子序列、背包问题。

### 2.3 滑动窗口与双指针：空间效率的极致

#### 📘 深度讲解：滑动窗口 (Sliding Window)
常用于处理“子串”或“子数组”问题。
-   **思想**：维护一个窗口，通过移动左右边界来减少不必要的重复计算。

#### 💡 手写代码：无重复字符的最长子串 (LeetCode 3)

```javascript
function lengthOfLongestSubstring(s) {
  let left = 0;
  let res = 0;
  const map = new Map(); // 存储字符及其最后出现的索引

  for (let right = 0; right < s.length; right++) {
    const char = s[right];
    if (map.has(char) && map.get(char) >= left) {
      left = map.get(char) + 1; // 窗口左边界跳过重复字符
    }
    res = Math.max(res, right - left + 1);
    map.set(char, right);
  }
  return res;
}
```

#### 🚩 面试考点 (Key Highlights)
-   **回溯算法 (Backtracking)**：全排列、组合总和（本质是 DFS + 剪枝）。
-   **贪心算法 (Greedy)**：跳跃游戏、分发饼干（每步选择当前最优）。
-   **分治算法**：归并排序、大数乘法。

#### 💡 大厂面试真题 (腾讯/美团)
**Q1: 如何找到数组中第 K 个最大的元素？**

**专家级回答**：
1.  **方法一：堆排序**。维护一个大小为 K 的最小堆，遍历数组。最后堆顶元素即为答案。复杂度 $O(N \log K)$。
2.  **方法二：快速选择 (Quick Select)**。借鉴快排的分区思想。每次分区后，判断基准点的位置：如果正好是第 K 个位置，直接返回；否则只在可能的一侧继续分区。平均复杂度 $O(N)$。

**Q2: 动态规划和递归加备忘录有什么区别？**

**专家级回答**：
-   **递归 + 备忘录**：是 **自顶向下 (Top-down)**。从大问题开始，拆分成小问题，利用缓存避免重复计算。
-   **动态规划**：是 **自底向上 (Bottom-up)**。从小问题开始计算，逐步推导出大问题的解。通常 DP 的空间优化上限更高（如使用滚动数组将 $O(N)$ 空间降至 $O(1)$）。

## 第三章：前端高频手写——从面试题到工程实践

### 3.1 基础工具函数：细节见真章

#### 💡 手写代码：深拷贝 (Deep Clone) - 考虑循环引用
面试官不仅看你能不能递归，更看你能不能处理 **循环引用 (Circular Reference)** 和 **特殊类型**。

```javascript
function deepClone(obj, map = new WeakMap()) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj);
  if (obj instanceof RegExp) return new RegExp(obj);

  if (map.has(obj)) return map.get(obj);

  const cloneObj = new obj.constructor();
  map.set(obj, cloneObj);

  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      cloneObj[key] = deepClone(obj[key], map);
    }
  }
  return cloneObj;
}
```

#### 💡 手写代码：数组扁平化 (Flatten)
考察对递归和数组 API 的掌握。

```javascript
// 方案一：递归
function flatten(arr) {
  return arr.reduce((acc, val) => 
    Array.isArray(val) ? acc.concat(flatten(val)) : acc.concat(val), []);
}

// 方案二：迭代 (利用扩展运算符)
function flattenIterative(arr) {
  while (arr.some(item => Array.isArray(item))) {
    arr = [].concat(...arr);
  }
  return arr;
}
```

### 3.2 异步并发控制：性能优化的核心

#### 💡 手写代码：Promise.all 的实现
考察对 Promise 状态机和计数器思想的理解。

```javascript
Promise.myAll = function(promises) {
  return new Promise((resolve, reject) => {
    let count = 0;
    const result = [];
    const len = promises.length;
    if (len === 0) return resolve([]);

    promises.forEach((p, i) => {
      Promise.resolve(p).then(res => {
        result[i] = res;
        count++;
        if (count === len) resolve(result);
      }).catch(reject);
    });
  });
};
```

#### 💡 手写代码：异步并发限制 (Concurrency Limit)
这是 P7 面试的重难点，常用于图片批量上传、爬虫等场景。

```javascript
async function asyncPool(limit, array, iteratorFn) {
  const ret = []; // 存储所有异步任务
  const executing = []; // 存储当前正在执行的任务

  for (const item of array) {
    const p = Promise.resolve().then(() => iteratorFn(item));
    ret.push(p);

    if (limit <= array.length) {
      const e = p.then(() => executing.splice(executing.indexOf(e), 1));
      executing.push(e);
      if (executing.length >= limit) {
        await Promise.race(executing); // 等待最快的一个任务完成
      }
    }
  }
  return Promise.all(ret);
}
```

### 3.3 函数式编程：优雅的代码组织

#### 💡 手写代码：柯里化 (Currying)
将多参数函数转化为一系列单参数函数。

```javascript
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    } else {
      return function(...args2) {
        return curried.apply(this, args.concat(args2));
      }
    }
  };
}
```

#### 🚩 面试考点 (Key Highlights)
-   **防抖 (Debounce) 与 节流 (Throttle)**：闭包的经典应用，必须烂熟于心。
-   **new 的模拟实现**：考察对原型链和构造函数的理解。
-   **Call/Apply/Bind 的实现**：考察对 `this` 指向的精准控制。

#### 💡 大厂面试真题 (腾讯/百度)
**Q1: 为什么深拷贝要用 WeakMap 而不是 Map？**

**专家级回答**：
`WeakMap` 的键是 **弱引用**。在深拷贝过程中，如果我们使用 `Map` 存储已拷贝的对象，即使外部对该对象的引用被清除了，`Map` 依然持有该对象的强引用，导致垃圾回收机制无法回收，从而造成内存泄漏。而 `WeakMap` 不会阻止垃圾回收，一旦对象不再被其他地方引用，它就会被自动清理，这在处理大型复杂对象或循环引用时更加安全。

**Q2: Promise.allSettled 和 Promise.all 有什么区别？**

**专家级回答**：
-   `Promise.all` 具有 **短路特性 (Short-circuiting)**：只要有一个任务失败，整个 Promise 立即进入 `reject` 状态，其余任务即使成功也无法获取结果。
-   `Promise.allSettled` 会 **等待所有任务完成**（无论成功或失败）。它返回一个包含每个任务执行结果对象的数组（`status: 'fulfilled' | 'rejected'`）。这在需要获取所有请求状态（如批量初始化页面数据）的场景中非常有用。
