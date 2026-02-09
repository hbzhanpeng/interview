# 🚀 大厂前端模拟面试复习笔记 (第一辑)

这些题目来自于字节、阿里、腾讯等大厂近年来的高频考点，涵盖了 React 的核心痛点及底层实现。

---

## 💎 题目一：React 数据流与副作用处理 (Effect Search)

### ❓ 场景
在一个 `SearchResults` 组件中，通过 `useEffect` 监听 `query` 变化并发送请求更新 `data`。

### 🚨 核心 Bug 与隐患
1.  **竞态问题 (Race Condition)**：后发的请求先回来，导致界面显示旧的/错误的数据。
2.  **内存泄漏 (Memory Leak)**：组件已卸载但请求未完成，返回后尝试 `setState`，导致内存占用和控制台警告。
3.  **数据流割裂**：`data` 作为 `query` 的派生状态，被手动同步到了 `state` 中，违反了“单一数据源”原则，易导致状态不一致。
4.  **体验问题**：缺失错误处理、Loading 状态重置、以及对空字符串的校验。

### ✅ 专家级解法
*   **清理函数 (Cleanup)**：利用 `useEffect` 的返回函数设置 `ignore` 旗标（版本号追踪）。
*   **AbortController**：不仅防止更新，还从网络层物理取消请求，减少服务器压力。
*   **Axios 适配**：注意 Axios 0.22+ 才全面支持 `AbortController`，旧版需使用 `CancelToken`。
*   **工程化推荐**：使用 `React Query` 或 `SWR` 进行服务端状态管理，它们内置了这些竞态防御。

---

## ⚡ 题目二：性能优化与 React 18 并发特性

### ❓ 场景
搜索框输入过于灵敏，导致请求频繁且渲染大数据列表时导致输入卡顿。

### 🛠️ 传统优化方案
*   **防抖 (Debounce)**：搜索场景的首选。等待输入停止后的 N 毫秒才触发。
*   **节流 (Throttle)**：适合滚动、Resize 等持续触发的场景。
*   **客户端缓存**：利用 `Map` 或 `useRef` 缓存已搜索过的结果，避免重复渲染和请求。

### 🚀 React 18 并发解法
*   **useTransition**：将搜索列表的更新标记为“低优先级”，确保输入框（高优先级）不卡顿。
*   **useDeferredValue**：在无法控制状态更新源时（如 Props 传入），产生一个延迟版本的值来降低渲染优先级。
*   **原理**：利用 **时间切片 (Time Slicing)**，使 React 的渲染过程可中断，平衡用户交互与重绘。

### 🏗️ 架构级方案
*   **虚拟列表 (Virtual List)**：只渲染视口 DOM，解决万级数据渲染卡顿。
*   **Web Worker**：将复杂的过滤计算移出主线程。

---

## 🧠 题目三：React 底层原理 (Fiber & Lane)

### ❓ 场景
在一次点击事件中连续调用三次 `setCount(count + 1)`。

### 🔍 运行结果
*   `count` 结果为 **1**，`render` 会执行 **1 次**（重渲染）。
*   **原因**：闭包捕获了当次渲染的 `count` 快照（全是 0）；React 的 **Batching (批量更新)** 机制合并了这三次操作。

### ⚙️ 源码级解析
1.  **UpdateQueue (更新队列)**：每一次 `setState` 都会产生一个 `Update` 对象，按序存入 Fiber 节点的环形链表。如果是函数式更新，React 会流式计算结果。
2.  **Lane 模型 (位掩码)**：React 18 放弃了时间戳，改用 31 位位掩码。通过 Lane 优先级判断哪些任务可以被合并。
3.  **Automatic Batching**：React 18 不再局限于合成事件，在 `setTimeout`、`Promise` 中也能实现自动批处理。
4.  **跳出批处理**：使用 `flushSync` 强制同步执行渲染。

---

## 💡 专家建议：如何回答更能拿 A？
*   **先讲结论，再讲原理**：直接说出 Bug 的名字（如“竞态”），再分析闭包。
*   **体现工程能力**：主动提到开源库（React Query/ahooks）的解决方案。
*   **展示深度**：如果能顺带提到 Fiber 链表结构或 Lane 模型的 31 位二进制，面试官会认为你具备冲击资深岗位的素质。

---
*整理自模拟面试会话 - 2026-01-13*

---

## 🏗️ 题目四：通用组件库架构设计 (以 Modal 为例)

### ❓ 场景
设计一个支撑全公司各业务线的通用 Modal 弹窗组件。

### 🎨 API 设计 (Usability)
*   **模式组合**：主推 **声明式 (Declarative)** 调用，保证状态驱动 UI；同时提供 **命令式 (Imperative)** 调用（如 `Modal.confirm`），简化二次确认等高频场景。
*   **灵活性**：使用 **复合组件模式 (Compound Components)**（如 `Modal.Header`, `Modal.Footer`），避免“Prop 爆炸”，允许业务方灵活插拔内容。

### 🏗️ 渲染架构 (Architecture)
*   **Portal 挂载**：使用 `createPortal` 将 DOM 节点挂载到 `document.body` 或特定根节点，解决父容器 `z-index` 和 `overflow: hidden` 的遮挡问题。
*   **事件机制**：理解 `Portal` 节点在 DOM 上虽脱离，但在 **React 事件冒泡树** 中依然保持父子关系的特性。
*   **Accessibility (无障碍)**：实现 **焦点陷阱 (Focus Trap)**，确保弹窗打开时焦点不会逃逸到背景页面。

### 🛠️ 逻辑解耦 (Engineering Patterns)
*   **痛点**：单页面多弹窗导致状态臃肿（如 10 个 `isVisible`）。
*   **专家级解法：Promise 化弹窗 (Promisified Modals)**：
    *   通过自定义 Hook（如 `useModal`）或全局管理器实现。
    *   调用方式：`const result = await UserEditModal.show({ id })`。
    *   **优势**：逻辑高度内聚于弹窗内部，主页面无需维护弹窗的开启状态，像调用异步接口一样调用 UI 交互。

---

---

### 📦 题目五：状态管理深挖 (Context vs Zustand/Selector)

### ❓ 场景
大表单或复杂看板中，如何避免“牵一发而动全身”的重渲染？

### ✅ 专家级解法
1.  **Selector 模式**：使用 `useSelector` (Redux/Zustand) 或自定义 Hook 订阅状态的子集。
2.  **useSyncExternalStore**：React 18 原生 API。
    *   **作用**：专门用于订阅外部 Store（如 Zustand, Redux 或自定义 Store）。
    *   **核心价值**：解决 **Tearing (撕裂)** 问题。在并发渲染下，它能确保 UI 在一次渲染中始终读取到一致的外部状态，如果状态在渲染中途变了，它会强制降级为同步渲染。
3.  **Context 拆分**：将 Context 分为 `StateContext` 和 `DispatchContext`。
4.  **Composition (Children 模式)**：利用 `props.children` 的引用稳定性，配合 `React.memo` 阻断渲染树向下传递。

---

---

## 🛡️ 题目九：Web 安全防御 (XSS & Clickjacking)

### ❓ 场景
评论区防范 XSS 攻击，以及防止网站被非法 `iframe` 嵌套。

### ✅ 专家级解法
1.  **XSS 防御**：
    *   **不要依赖黑名单**：攻击者可以用 `<sCrIpT>` 或编码绕过。
    *   **输入过滤/清洗**：推荐使用 **DOMPurify** 这种基于白名单的库，彻底剔除危险标签和属性。
    *   **输出转义**：在 React 中默认会自动转义，但要警惕 `dangerouslySetInnerHTML`。
    *   **CSP (内容安全策略)**：配置 `Content-Security-Policy` 头，限制脚本只能从可信域名加载。
2.  **点击劫持 (iframe 嵌套) 防御**：
    *   **X-Frame-Options**：设置 `DENY`（完全禁止嵌套）或 `SAMEORIGIN`（仅允许同源嵌套）。
    *   **CSP**：使用 `frame-ancestors 'self'`。

---

## 📈 题目十：核心 Web 指标 (Core Web Vitals)

### ❓ 场景
Google 推荐的三个核心性能指标是什么？分别代表什么？

### ✅ 专家级解法
1.  **LCP (Largest Contentful Paint)**：**最大内容绘制**。衡量加载速度，标准是 2.5s 内。
2.  **CLS (Cumulative Layout Shift)**：**累积布局偏移**。衡量视觉稳定性（页面乱跳吗？），标准是 < 0.1。
3.  **INP (Interaction to Next Paint)**：**交互到下次绘制延迟**。React 18 时代最关注的指标，衡量用户交互后的响应速度。
    *   *注：它取代了之前的 FID (First Input Delay)，更全面地衡量了从点击到看到 UI 更新的全过程。*

### ❓ 场景
修改元素的 `width` 和 `backgroundColor` 分别会触发什么？如何优化？

### ✅ 专家级解法
1.  **width**：触发 **Layout (回流)** -> Paint -> Composite。开销最大，会影响周围元素。
2.  **backgroundColor**：触发 **Paint (重绘)** -> Composite。跳过了布局阶段，开销较小。
3.  **transform/opacity**：仅触发 **Composite (层合成)**。通过开启 GPU 加速，完全跳过布局和绘制。

---

## 🕒 题目七：JS 事件循环 (Event Loop)

### ❓ 场景
`setTimeout(() => console.log(1), 0)` 与 `Promise.resolve().then(() => console.log(2))`。

### ✅ 专家级解法
*   **输出顺序**：2 -> 1。
*   **原理**：
    *   `Promise.then` 是 **微任务 (Microtask)**，在当前宏任务（即同步代码）执行完后、渲染前立即清空队列。
    *   `setTimeout` 是 **宏任务 (Macrotask)**，会被放入下一次事件循环的队列中。
*   **追问**：`requestAnimationFrame` 执行时机？通常在渲染前执行，介于微任务和下一次宏任务之间。

---

## 🌐 题目八：浏览器缓存策略 (Caching)

### ❓ 场景
如何实现“静态资源长效缓存”且“发布即更新”？

### ✅ 专家级解法
1.  **强缓存**：设置 `Cache-Control: max-age=31536000` (1年)。
2.  **更新机制 (Contenthash)**：利用 Webpack/Vite 在文件名中注入内容哈希（如 `app.abc123.js`）。
3.  **核心原理**：
    *   只要内容不变，文件名不变，浏览器直接从内存/磁盘读取（200 OK from cache）。
    *   内容一变，文件名即变，HTML 中引用的 URL 变化，浏览器视其为新资源，直接请求最新的。
4.  **协商缓存**：对于 HTML 页面，通常设置 `no-cache`，配合 `ETag` 每次向服务器确认是否更新。
为什么在大型项目中，Context 常被诟病性能不佳？Zustand 是如何解决的？

### 🚨 Context 的重渲染痛点
*   **全量渲染机制**：`useContext` 是强绑定更新。只要 Provider 的 `value` 发生变化，所有使用了该 Context 的组件都会被强制重渲染，无法进行粒度控制。
*   **传统优化手段**：
    1.  **Context Splitting (拆分)**：将不同颗粒度的数据拆分到不同的 Provider 中。
    2.  **Memo Firewall (防火墙)**：利用 `React.memo` 包裹子组件，并配合“下沉组件”模式（Connector 模式）来拦截无效重渲染。

### 🚀 Zustand 的底层优势
1.  **选择器模式 (Selectors)**：组件通过 `useStore(state => state.foo)` 订阅。Zustand 在外部维护状态，利用引用对比判断是否需要通知 React 更新，实现了**“按需订阅”**。
2.  **外部状态机 (External Store)**：Zustand 本身是一个纯 JavaScript 闭包。它可以脱离 React 生命周期存在，允许在 Axios 拦截器、Websocket 回调等**非 React 环境**中读写状态。
3.  **订阅机制**：利用 React 18 的 `useSyncExternalStore` 实现高效同步。

### 🛠️ 迷你版 Zustand 实现原理
```javascript
const createStore = (initialState) => {
  let state = initialState;
  const listeners = new Set();
  const getState = () => state;
  const setState = (partial) => {
    state = { ...state, ...partial };
    listeners.forEach(fn => fn(state)); // 发布通知
  };
  const subscribe = (listener) => {
    listeners.add(listener); // 注册订阅
    return () => listeners.delete(listener); // 取消订阅
  };
  return { getState, setState, subscribe };
};
```

---
