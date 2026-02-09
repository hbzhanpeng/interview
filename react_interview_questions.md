# 📚 React 前端面试题库（分级版）

## 🟢 初级 (Junior - 基础必会)
*考察核心 API 的熟练度与基本概念*

### 1. 基础概念
*   **Q: React 中的 Key 有什么作用？为什么不建议用 Index 做 Key？**
    *   *Key 帮助 React 识别哪些元素发生了变化。用 Index 做 Key 会导致列表重排时状态错乱（如 Input 内容对应错误）及性能下降（无法复用节点）。*
*   **Q: JSX 是什么？浏览器能直接运行吗？**
    *   *JSX 是 JS 的语法扩展。浏览器不能直接运行，需要 Babel 转译成 `React.createElement` 调用。*
*   **Q: Props 和 State 的区别是什么？**
    *   *Props 是父组件传递的，只读；State 是组件内部维护的，可变。*
*   **Q: 受控组件 (Controlled) vs 非受控组件 (Uncontrolled)？**
    *   *受控：表单数据由 React State 控制 (`value + onChange`)。非受控：通过 ref 获取 DOM 里的值 (`useRef`)。*

### 2. Hooks 基础
*   **Q: `useEffect` 的依赖项数组 `[]` 代表什么？**
    *   *代表该 Effect 只在组件挂载 (Mount) 时执行一次，类似 `componentDidMount`。*
*   **Q: `useState` 的更新是同步还是异步的？**
    *   *在 React 18 之前，事件处理中是批量的（看起来像异步），setTimeout 中是同步的。React 18 后全是自动批处理（异步）。*
*   **Q: 什么是 Hooks 的规则？**
    *   *只能在函数最外层调用；只能在 React 函数组件或自定义 Hook 中调用。*

---

## 🟡 中级 (Mid-level - 原理与实践)
*考察对 React 运行机制的理解及常见场景处理*

### 1. 原理深入
*   **Q: 讲一下 React 的 Diff 算法？复杂度是多少？**
    *   *O(n)。策略：1. 同级比对；2. 类型不同直接销毁重建；3. Key 优化列表对比。*
*   **Q: 什么是 Fiber？它解决了什么问题？**
    *   *React 16 引入的新架构，将渲染任务拆分为小的工作单元（Fiber 节点），支持任务中断与恢复，解决长任务阻塞主线程导致的页面卡顿。*
*   **Q: `useCallback` 和 `useMemo` 真的能提升性能吗？什么时候用？**
    *   *滥用反而降效。只有当子组件包裹了 `memo`，且传给子组件的 Props 是对象/函数时，才需要用它们保持引用稳定，避免子组件无谓重渲染。*

### 2. 状态管理与通信
*   **Q: 组件通信有哪些方式？**
    *   *父传子 (Props)、子传父 (回调)、跨层级 (Context)、全局 (Redux/Zustand)。*
*   **Q: Redux 的核心原则是什么？**
    *   *单一数据源、State 只读、使用纯函数 (Reducer) 修改 State。*

### 3. 生态系统
*   **Q: React Router 的 `Link` 和 `a` 标签有什么区别？**
    *   *`Link` 拦截了点击事件，使用 History API 切换 URL 并阻止页面刷新，实现单页应用 (SPA) 跳转；`a` 标签会触发页面全量刷新。*

---

## 🔴 高级 (Senior/Architect - 架构与底层)
*考察架构设计能力、性能调优及对未来的洞察*

### 1. 架构与设计
*   **Q: 如何设计一个高性能的长列表组件？**
    *   *虚拟滚动 (Virtual Scrolling)：只渲染视口可见元素。涉及：计算滚动偏移量、绝对定位子元素、缓冲区设计。*
*   **Q: 谈谈你对 React Server Components (RSC) 的理解？**
    *   *服务端运行，无 JS Bundle 发送给客户端，直接访问 DB/FS。解决了瀑布流请求和包体积过大的问题。*
*   **Q: 微前端场景下，如何处理 React 多版本共存？**
    *   *利用 Web Components 隔离，或将 React 挂载在 Shadow DOM 上；确保事件代理在 Root 而非 Document (React 17+ 已支持)。*

### 2. 源码级理解
*   **Q: 详细描述一下 React 的渲染流程 (Render vs Commit)？**
    *   *Render 阶段 (异步可中断)：构建 Fiber 树，计算 Diff，打 Label。*
    *   *Commit 阶段 (同步不可中断)：根据 Label 操作真实 DOM，执行 LayoutEffects，最后切换 current 指针。*
*   **Q: `useTransition` 的底层是如何实现的？**
    *   *基于 Lane 模型。`startTransition` 将回调中的更新标记为“低优先级 Lane”。Scheduler 在调度时会优先处理高优先级 Lane (如输入)，空闲时才处理低优先级。*

### 3. 工程化
*   **Q: Vite 为什么比 Webpack 快？**
    *   *开发环境：基于浏览器原生 ESM，无需打包，按需加载；使用 Go 写的 esbuild 预构建依赖。*
    *   *生产环境：使用 Rollup 打包。*
*   **Q: 如何从 0 到 1 搭建一套前端监控系统？**
    *   *采集 (Error/Performance observer) -> 存储 (时序数据库) -> 展现 (Dashboard) -> 告警。重点难点：SourceMap 还原、白屏检测、大流量采样。*

