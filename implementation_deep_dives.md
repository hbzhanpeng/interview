# 🛠️ 核心架构技术落地：实现细节全揭秘

这份文档致力于回答面试中最硬核的问题：**“你是怎么实现的？说一下底层代码逻辑。”**

---

## 区域一：低代码引擎与 FormikStore 的极致性能
**实现课题：如何在百级字段表单中实现毫秒级响应？**

### 1. 字段级订阅 (State Management Logic)
*   **痛点**：React 原生 Context 只要 Value 变了，所有订阅者全渲染。
*   **实现**：我们没有直接在组件里 `useContext`，而是实现了一个 **External Store** (类似我们写的 MiniZustand)。
    *   **核心逻辑**：Store 维护一个 `listeners` 集合。
    *   **方法**：`Form.Field` 组件挂载时，会调用 `store.subscribe(fieldName, forceUpdate)`。
    *   **结果**：当 `Field A` 变化时，Store 只会通知订阅了 `Field A` 的那个更新函数。其余 99 个字段由于引用和订阅没变，完全不会触发 React Diff。

### 2. JsonLogic 动态规则计算
*   **实现**：前端维护一个 `rules.json`。
*   **逻辑**：`evaluate(logic, data)`。
*   **实战难点**：每次输入都重新算所有规则会卡顿。
*   **优化**：我们将规则与字段 ID 关联。通过 **依赖分析 (Dependency Mapping)**，只有当规则涉及的“依赖项”变化时，才触发计算。

---

## 区域二：微前端中的 JS/CSS 物理级隔离
**实现课题：不用 Iframe，怎么保证全局变量和样式不打架？**

### 1. JS 沙箱：Proxy 拦截代理
*   **实现方法**：`ProxySandbox` 类。
*   **核心代码思想**：
    ```javascript
    const fakeWindow = {};
    const proxy = new Proxy(window, {
      set(target, p, value) {
        fakeWindow[p] = value; // 所有的改动都写在“假窗户”里
        return true;
      },
      get(target, p) {
        return fakeWindow[p] || target[p]; // 先读假的，没有再读真的
      }
    });
    ```
*   **效果**：子应用在 `proxy` 上随便定义 `window.a = 1`，切换应用时只需清空 `fakeWindow`，主应用的 `window` 永远干干净净。

### 2. CSS 隔离：Shadow DOM 彻底封闭
*   **实现**：加载子应用时，创建一个 `div` 并开启 `attachShadow({ mode: 'open' })`。
*   **深度实现**：将子应用的 HTML 和样式表全部插入这个 `shadowRoot`。
*   **技术坑点**：某些全局弹窗（如 AntD 的 Modal）会挂载到 `body`，导致样式丢失。
*   **我的解法**：重写子应用的 `document.body.appendChild`，强制其将弹窗挂回 `shadowRoot` 内部或手动注入全局样式。

---

## 区域三：高性能列表与内存回收
**实现课题：动态高度列表怎么计算总高？**

### 1. 动态高度线性修正
*   **方法**：**预估高度 + 真实测量**。
*   **实现**：
    1. 初始化一个 `positions` 数组，存每个 item 的 `top`, `bottom`, `height` (初始设为预估值)。
    2. 用户滚动渲染后，在 `updated` 钩子里（结合 `useLayoutEffect`）通过 `element.getBoundingClientRect().height` 获取真实高度。
    3. **级联更新**：如果第 10 个元素高度比预估多了 10px，则第 11 项及以后所有项的 `top` 都要增加 10px。
    4. **优化**：频繁重算 `top` 會导致 O(N)。我使用 **Binary Search (二分查找)** 配合 **增量偏移量** 来优化定位。

### 2. 内存泄漏的主动防御
*   **实现**：封装 `useSafeState`。
*   **逻辑**：内部维护 `isUnmounted` 标志位。在 `useEffect` 的清理函数中设为 `true`。每次回调回来先判断该位，防止抛出 React 警告并截断闭包引用链。

### 3. Worker 通信优化：从序列化到零拷贝 (Zero-copy)
*   **痛点**：`postMessage` 默认使用结构化克隆（Structured Clone），在大数据量下序列化开销极大。
*   **方案 A：Transferable Objects**：将 ArrayBuffer 的所有权直接转移给 Worker，避免拷贝，但主线程将无法再访问该数据。
*   **方案 B：SharedArrayBuffer (SAB)**：
    *   **实现**：主从线程共享同一块物理内存。
    *   **挑战**：
        1. **安全性**：由于 Spectre 漏洞，必须开启 `Cross-Origin-Opener-Policy: same-origin` 和 `Cross-Origin-Embedder-Policy: require-corp`。
        2. **同步性**：需要配合 `Atomics` 对象（如 `Atomics.wait`, `Atomics.notify`）防止多个线程同时写数据导致数据竞争。
    *   **业务适配**：表单 JSON 数据通常需要序列化为 TypedArray 存入 SAB，解析成本需平衡。

---

## 区域四：工程化中的并行与缓存颗粒度
**实现课题：Webpack 构建如何从 5 分钟缩到 40 秒？**

### 1. Webpack 多进程切片 (Split Processing)
*   **方法**：使用 `thread-loader`。
*   **深度实现**：将耗时最长的 `babel-loader` 和 `ts-loader` 放入独立的 worker 池。
*   **细节**：要注意 Worker 开启本身有开销，只有模块数超过 200 个时开启才有正收益。

### 2. 缓存分层策略 (Long-term Caching)
*   **实现**：
    *   **Base 层**：React, Axios 等框架库，永远使用一个 `vendor-[hash].js`，只要不升级版本，文件名永远不变。
    *   **Async 层**：业务代码路由懒加载。
    *   **指纹颗粒度**：使用 `contenthash` 而不是 `hash` 或 `chunkhash`。确保只有文件内容变了，该 Chunk 的 Hash 才变，最大化客户端缓存命中率。

---

**面试建议**：
当被问到细节时，你可以说：“在这个地方，一般的做法是...，但我考虑到...，所以采用了...（参考上面的逻辑）。这种对比式回答是 Senior 工程能力的最好证明。”
