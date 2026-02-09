# 前端面试资料

你好！我是你的专属前端进阶导师。我们将通过“理论 + 实战”的方式，帮你完成从“熟练工”到“资深架构师”的蜕变。

## 🎯 进阶路线图 (Roadmap)

---

## 🔥 第一阶段：React 核心原理深度拆解

### 1. Fiber 架构 (底层数据结构)
Fiber 是 React 16 引入的核心机制，它既是一种**执行单元**，也是一种**数据结构**。

- **核心定义**: 
    - Fiber 是一个纯 JavaScript 对象，代表了一个工作单元。
    - 它采用了**单向链表**结构：`child` (第一个子节点)、`sibling` (下一个兄弟节点)、`return` (父节点)。
- **双缓存机制 (Double Buffering)**: 
    - 内存中同时存在两棵 Fiber 树：`current` (当前页面显示的) 和 `workInProgress` (正在内存中构建的)。
    - 构建完成后，只需修改指针即可完成替换，实现“秒变”更新。
- **💡 面试核心解析**:
    - **Q: 为什么 Fiber 要采用链表而不是嵌套对象?**
      A: 链表结构支持**随时中断与恢复**。如果是嵌套对象，必须使用递归遍历，一旦开始无法轻易暂停。链表只需记录当前执行到的 `fiber` 指针，下次回来接着跑即可。
    - **Q: 什么是双缓存？它解决了什么问题?**
      A: 它在内存中预先构建新树，避免了直接操作真实 DOM 导致的白屏或闪烁，保证了渲染的连续性。

### 2. Scheduler (任务调度器)
Scheduler 是 React 的“交警”，负责决定哪个任务先执行，哪个后执行。

- **核心机制**: 
    - **时间切片 (Time Slicing)**: 默认每 5ms 产生一个帧间隔，如果任务超时，Scheduler 会主动让出主线程。
    - **优先级模型 (Lane Model)**: 以前是 `expirationTime`，现在是 `Lanes`（位掩码）。它将更新分为不同的优先级（如：同步 > 用户交互 > 普通更新 > 空闲更新）。
- **实现手段**: 
    - 并不是 `requestIdleCallback`（因为兼容性和触发频率问题），而是通过 **`MessageChannel`** 模拟实现的。
- **💡 面试核心解析**:
    - **Q: React 为什么不直接用浏览器的 requestIdleCallback?**
      A: 1. 兼容性差；2. 触发频率不可控（比如切换标签页时会变慢）。React 自己实现的 `Scheduler` 性能更高且更可预测。
    - **Q: Lanes 模型相比于 expirationTime 有什么优势?**
      A: `Lanes` 支持**优先级重叠与合并**，可以更精细地表达“这批更新属于同一个动作”，而不仅仅是一个简单的过期时间戳。

### 3. Reconciler (协调器)
Reconciler 是 React 的“大脑”，负责计算新旧节点的差异。

- **工作阶段**: 
    - **Render 阶段 (异步)**: 深度优先遍历 Fiber 树，执行 `beginWork` 和 `completeWork`。这个阶段可以被中断。
    - **Commit 阶段 (同步)**: 将计算好的变更一次性应用到真实 DOM 上。为了保证 UI 一致性，这个阶段不能中断。
- **核心逻辑**: 
    - 为发生变化的 Fiber 节点打上 `Flags` (旧称 EffectTag)，如 `Placement` (增加)、`Update` (修改)、`Deletion` (删除)。
- **💡 面试核心解析**:
    - **Q: Reconciler 的两个阶段分别在做什么?**
      A: Render 阶段通过 Diff 计算出 Diff 结果并打上标记；Commit 阶段则根据这些标记执行具体的 DOM 操作、调用生命周期和 Hooks。
    - **Q: 为什么 Commit 阶段必须是同步的?**
      A: 如果 Commit 是异步的，可能会出现页面上一部分更新了，另一部分还没更新的情况，导致 UI 撕裂，用户体验极差。

### 4. Diff 算法 (比对策略)
Diff 算法是 Reconciler 在 `beginWork` 期间执行的具体策略。

- **三条假设**: 
    1. 只对比同级。
    2. 类型不同直接销毁重建。
    3. 通过 `key` 提示稳定性。
- **比对流程**: 
    - **第一轮遍历**: 尝试复用 key 相同的节点。
    - **第二轮遍历**: 处理剩下的节点，将其放入 `Map` 中，通过 key 快速查找复用。
- **💡 面试核心解析**:
    - **Q: React Diff 算法的复杂度是如何从 O(n³) 降低到 O(n) 的?**
      A: 放弃了通用的树比对（需要跨层搜索），只进行**同级比对**。
    - **Q: 为什么不建议用 Index 做 Key?**
      A: 如果列表发生位移（如顶部插入），Index 会全部改变。React 会认为所有节点都变了，导致无法复用节点，性能大幅下降，且可能引发受控组件的状态 Bug。

---

## � 第二阶段：Hooks 底层机制深度拆解

### 1. Hooks 的存储结构 (链表)
在 Fiber 对象中，有一个属性叫 `memoizedState`。对于组件 Fiber 来说，它存储的是一个 **Hook 对象链表**。

- **数据结构**: 
    - 每个 Hook 节点包含：`memoizedState` (当前状态)、`next` (指向下一个 Hook)、`queue` (更新队列)。
    - **注意**: Fiber 上的 `memoizedState` 存的是 Hook 链表头；而 Hook 节点上的 `memoizedState` 存的是真正的状态值。
- **💡 面试核心解析**:
    - **Q: 为什么 Hooks 必须在函数顶层调用，不能写在 if 或循环里?**
      A: 因为 React 靠**调用顺序**来匹配状态。在更新阶段，React 并不知道你调用的是哪个 `useState`，它只是简单地移动 `workInProgressHook` 指针按顺序读取链表节点。如果顺序乱了，状态就会读取错误。

### 2. 状态更新机制 (Mount vs Update)
React 内部对同一个 Hook（如 `useState`）有两套不同的逻辑处理。

- **mountState**: 首次渲染，创建 Hook 节点并串联成链表。
- **updateState**: 更新渲染，根据当前指针读取旧 Hook 节点，并根据更新队列计算出新状态。
- **💡 面试核心解析**:
    - **Q: useState 和 useReducer 有什么关系?**
      A: 在 React 源码中，`useState` 底层调用的其实就是 `useReducer`。`useState` 可以看作是 `useReducer` 的一个内置了“默认 reducer”的特例。

### 3. 闭包陷阱 (Closure Trap)
这是 Hooks 使用中最容易出 Bug 的地方，也是资深面试官必问的考点。

- **成因**: 只有在组件重新渲染时，函数体才会重新执行，闭包才会捕获到最新的变量。如果在一个长耗时的异步回调（如 `setTimeout`）中访问状态，它捕获的可能是“旧快照”。
- **解决方案**: 
    1. 使用 `useRef`：`ref` 对象在整个生命周期内指向同一个引用。
    2. 使用 `setState` 的函数式更新：`setCount(prev => prev + 1)`，确保拿到的是最新状态。
- **💡 面试核心解析**:
    - **Q: 如何解决 useEffect 中拿到旧 state 的问题?**
      A: 1. 正确添加依赖项；2. 如果不想重新执行 Effect，可以使用 `useRef` 将 state 存起来，因为 ref 的改变不会触发重绘且引用稳定。

---

## � 第三阶段：事件系统与批量更新

### 1. 合成事件 (SyntheticEvent)
React 并不直接使用浏览器的原生事件，而是实现了一套全平台的事件包装器。

- **核心目的**: 
    - **跨浏览器兼容**: 抹平不同浏览器之间的事件对象差异。
    - **性能优化 (事件委托)**: 
        - **React 16 及以前**: 所有事件都委托在 `document` 上。
        - **React 17/18**: 事件委托在 **应用根容器 (Root Container)** 上。这解决了多个 React 版本并存时的冒泡冲突问题。
- **博弈逻辑**: 
    - 当你点击一个按钮，React 会先捕获到原生事件，然后在合成事件层模拟一套捕获、目标、冒泡的流程。
- **💡 面试核心解析**:
    - **Q: 为什么 React 要自己实现一套事件系统，而不是用原生的?**
      A: 1. 跨平台兼容性；2. 事件委托减少内存开销；3. 能够更好地与 React 的优先级调度（Scheduler）配合，实现某些事件的“同步”响应。
    - **Q: React 17 为什么把事件委托从 document 移到了 root 容器?**
      A: 为了支持微前端或多版本并存。如果多个 React 应用都挂在 `document` 上，其中一个 `e.stopPropagation()` 可能会影响到其他应用。

### 2. 批量更新 (Batching)
Batching 是 React 的性能“银弹”，它确保多次 `setState` 只触发一次重新渲染。

- **React 17 的限制**: 只有在 React 事件处理函数（如 `onClick`）中才是批量的。如果在 `setTimeout` 或 `Promise.then` 中，`setState` 是同步执行的。
- **React 18 的进化 (Automatic Batching)**: 
    - **全自动批量更新**: 无论在什么地方（setTimeout, Promise, 原生事件），连续的 `setState` 都会被合并。
- **💡 面试核心解析**:
    - **Q: 为什么 React 18 之前，setTimeout 里的 setState 是同步的?**
      A: 因为 React 17 之前的批处理是基于“调用栈”的。React 进入事件处理函数时开启开关，函数执行完关闭开关。异步任务不在这个调用栈内，所以无法触发开关。
    - **Q: 如果在 React 18 中我不想批量更新，想立即重绘怎么办?**
      A: 使用 `ReactDOM.flushSync(() => { setState(...) })`。

---

## 🔥 第四阶段：状态管理本质与手写实战

### 1. 为什么选择 Zustand?
相比于 Redux 的繁琐和 Context 的性能隐患（Provider 下全量渲染），Zustand 提供了最平衡的方案。

- **核心架构**:
    - **外部状态 (External Store)**: 状态不一定要存在 React 组件树里，存在闭包里更高效。
    - **发布订阅**: 状态变了，只通知订阅了该状态的组件。
    - **Selector**: 允许组件只监听 state 的某一个切片。
- **React 18 的秘密武器**: `useSyncExternalStore`。
    - 它解决了并发模式下，外部状态可能导致的渲染不同步问题。
- **代码位置**: [vanilla.js](src/mini-zustand/vanilla.js) (核心逻辑), [index.js](src/mini-zustand/index.js) (React 绑定)。

---

## � 第五阶段：React 渲染流水线 (The Pipeline)

### 1. 深度拆解渲染过程
React 的渲染不是一次性的，而是分为两个截然不同的阶段：

- **Render 阶段 (协调期)**:
    - **核心任务**: 计算变化 (Diff)。
    - **特性**: 
        - **异步且可中断**：React 可以在渲染中途停下来去处理更高优先级的任务（如用户输入）。
        - **无副作用**：这个阶段不会对 DOM 产生任何实际修改。
    - **关键逻辑**: `performUnitOfWork`、`beginWork`、`completeWork`。

- **Commit 阶段 (提交期)**:
    - **核心任务**: 将变化应用到 DOM。
    - **特性**: 
        - **同步且不可中断**：为了保证 UI 的一致性，一旦开始提交，就必须一口气完成，不能让用户看到“半成品”页面。
    - **关键逻辑**: `commitPlacement`、`commitUpdate`、`commitDeletion`。

- **💡 面试核心解析**:
    - **Q: 为什么渲染被分为两个阶段?**
      A: 为了性能。Render 阶段耗时可能很久，所以需要异步可中断来保证响应性；而 Commit 阶段操作 DOM 必须快且一致，所以需要同步。
    - **Q: useEffect 和 useLayoutEffect 的区别?**
      A: `useLayoutEffect` 在 Commit 阶段同步执行（DOM 更新后，浏览器绘制前）；`useEffect` 在 Commit 阶段完成后，由 Scheduler 异步调度执行。

### 2. 魔鬼训练营 (The Trial)
通过解决极端边缘案例，固化底层认知。
- **核心考点**: 
    - **闭包陷阱**: 理解 Function Component 每次渲染都是独立的快照。
    - **执行顺序**: 掌握 Layout -> Paint -> Effect 的精密节拍。
    - **批处理极限**: 识别 React 18 全自动批处理的边界。
- **训练组件**: [DevilTraining.jsx](src/devil-training/DevilTraining.jsx)。

---

## � 第六阶段：工程化实战 (Engineering)

### 1. Vite 核心原理
Vite 之所以快，是因为它站在了 **浏览器原生 ESM** 和 **Go 语言 (esbuild)** 的肩膀上。

- **No-Bundle 模式**: 
    - 开发环境下不打包。浏览器请求哪个模块，服务器就即时转换并返回哪个模块。
    - 复杂度从 O(n) 降到了 O(1)。
- **依赖预构建 (Pre-Bundling)**:
    - 为什么还要预构建？
        1. **CommonJS 兼容**：将非 ESM 的第三方库（如 React）转换为 ESM。
        2. **性能优化**：将拥有数千个小模块的库（如 lodash-es）合并成一个模块，减少 HTTP 请求。
- **esbuild 的降维打击**: 
    - 使用 Go 语言编写，并行处理能力极强，速度比传统 JS 编写的打包工具快 10-100 倍。

- **💡 面试核心解析**:
    - **Q: Vite 既然不打包，生产环境为什么还要用 Rollup 打包?**
      A: 1. 生产环境需要更极致的 Tree-shaking 和代码压缩；2. 为了解决嵌套导入导致的瀑布流请求 (Waterfalls)；3. 为了更好的浏览器兼容性。
    - **Q: 什么是 HMR 边界?**
      A: 当一个文件改变时，Vite 会尝试只更新这个文件及其受影响的模块。如果某个模块没有处理 HMR，更新会向上冒泡直到根节点。

### 2. Vite 插件开发
掌握 Vite 插件开发的“乐高”模式。

- **插件生命周期**:
    - **config**: 在解析 Vite 配置前调用。可以返回一个将被深度合并到现有配置中的对象。
    - **configResolved**: 在解析 Vite 配置后调用。使用这个钩子读取和存储最终解析的配置。
    - **configureServer**: 用于配置开发服务器。最常见的用例是在内部 connect 应用程序中添加自定义中间件。
    - **resolveId**: 钩子定义一个自定义的解析器。常用于解析虚拟模块。
    - **load**: 钩子定义一个自定义的加载器。常用于加载虚拟模块的内容。
    - **transform**: **最核心钩子**。用于转换已加载的模块内容。它是实现代码混淆、注入环境变量、转换非标准语法（如 CSS-in-JS）的主战场。
- **Rollup 兼容性**: Vite 插件接口主要扩展自 Rollup 插件接口，这使得很多 Rollup 插件可以直接在 Vite 中使用。
- **实战组件**: [VitePluginDemo.jsx](src/engineering/VitePluginDemo.jsx)。

---

## 🚀 第七阶段：性能优化实战 (Performance)

### 1. Core Web Vitals (核心网页指标)
Google 提出的衡量用户体验的关键指标。

- **LCP (Largest Contentful Paint)**: 
    - **定义**: 视口内最大的图片或文字块渲染完成的时间。
    - **标准**: < 2.5s 为优。
    - **优化**: 图片优化 (Next-gen formats)、预加载 (Preload)、CDN 加速。
- **CLS (Cumulative Layout Shift)**:
    - **定义**: 页面生命周期内发生的意外布局偏移。
    - **标准**: < 0.1 为优。
    - **优化**: 为图片/广告预留占位符、不使用会触发布局抖动的 CSS 属性 (如 `top` 换成 `transform`)。
- **INP (Interaction to Next Paint)**:
    - **定义**: 响应用户所有交互的最长延迟时间。
    - **标准**: < 200ms 为优。
    - **优化**: 减少主线程阻塞、使用 `requestIdleCallback`、时间切片。

### 2. 实战诊断工具
- **Lighthouse**: 综合评分工具。
- **Chrome Performance Tab**: 火焰图分析，定位长任务 (Long Tasks)。
- **Web Vitals Library**: 在代码中实时收集真实用户数据 (RUM)。

### 3. 性能深度挖掘
掌握从渲染、网络到内存的全方位优化。

- **渲染性能 (Rendering)**:
    - **React.memo**: 对 Props 进行浅比较，避免不必要的子组件重渲染。
    - **useMemo/useCallback**: 缓存计算结果和函数引用，防止因引用变化导致的下游组件失效。
    - **虚拟列表 (Virtual List)**: 只渲染视口内的 DOM 节点，解决万级数据列表的性能瓶颈。
- **网络优化 (Network)**:
    - **代码分割 (Code Splitting)**: 使用 `React.lazy` 实现路由级或组件级按需加载。
    - **资源预加载**: `preload` (高优先级立即加载) 与 `prefetch` (低优先级空闲加载)。
    - **传输压缩**: 开启 Gzip 或更高效的 Brotli 压缩。
- **内存泄漏 (Memory)**:
    - **闭包陷阱**: 避免在全局或长生命周期对象中意外持有大对象引用。
    - **副作用清理**: 在 `useEffect` 的返回函数中必须清除定时器、取消订阅、解绑全局事件。
- **实战组件**: 
    - [PerformanceDashboard.jsx](src/performance/PerformanceDashboard.jsx) (指标监控)
    - [RenderOptimizationDemo.jsx](src/performance/RenderOptimizationDemo.jsx) (渲染优化)
    - [MemoryLeakDemo.jsx](src/performance/MemoryLeakDemo.jsx) (内存排查)
    - [NetworkOptDemo.jsx](src/performance/NetworkOptDemo.jsx) (网络优化)

---

## 🎨 第八阶段：前端设计模式 (Design Patterns)

### 1. 为什么前端需要设计模式？
设计模式是解决复杂软件设计问题的通用模板。在前端框架（如 React/Vue）中，模式的应用已经深入骨髓。

- **解耦业务逻辑**: 将“做什么”和“怎么做”分开。
- **提高复用性**: 通过工厂、组合等手段减少重复代码。
- **提升可维护性**: 当需求变更时，只需修改特定的策略或工厂，而不需要大动干戈。

### 2. 核心模式拆解
- **策略模式 (Strategy)**:
    - **场景**: 不同类型的支付、表单校验规则、多主题切换。
    - **优点**: 消除冗长的 `if-else` 或 `switch`，使算法可插拔。
- **工厂模式 (Factory)**:
    - **场景**: 根据 API 返回的数据类型动态生成不同的弹窗、卡片或表单组件。
    - **优点**: 将对象创建逻辑集中管理，使用者无需关注具体类名。
- **观察者模式 (Observer)**:
    - **场景**: `EventBus`、`Redux` 的订阅机制、`RxJS`。
    - **优点**: 实现一对多的异步解耦。
- **单例模式 (Singleton)**:
    - **场景**: 全局 `Store`、日志服务、全局 Loading/Toast。
    - **优点**: 确保资源统一，状态共享。

- **实战组件**: [DesignPatternsDemo.jsx](src/design-patterns/DesignPatternsDemo.jsx)。

---

## 🧩 第九阶段：组合模式与架构哲学 (Composition vs Inheritance)

### 1. 为什么 React 抛弃了继承？
在早期的 React 版本中，我们可能会看到 `class MyComponent extends React.Component`。但这仅仅是为了接入 React 的生命周期，而不是让你通过继承来复用逻辑。

- **脆弱的基类**: 修改父类逻辑可能会意外破坏数十个子类。
- **层级僵化**: 继承强制你预先定义好严格的“父子”关系，难以应对快速变化的需求。
- **命名空间冲突**: 多个继承层级可能导致属性或方法名冲突。

### 2. 组合的三种境界
- **包含 (Containment)**:
    - **模式**: 使用 `props.children` 或具体的 `slot` props（如 `leftIcon`, `rightContent`）。
    - **隐喻**: 容器组件像是一个带有插槽的盒子，它不关心里面装的是什么。
- **特例化 (Specialization)**:
    - **模式**: “特定”组件渲染一个“通用”组件，并配置特定的 Props。
    - **隐喻**: `WelcomeDialog` 是 `Dialog` 的一个特例。
- **控制反转 (Inversion of Control - Render Props)**:
    - **模式**: 组件接受一个返回 React 元素的函数作为 Prop，并向其传递内部状态。
    - **隐喻**: 我只提供数据和时机，具体怎么画由你决定。

- **实战组件**: [CompositionDemo.jsx](src/composition-pattern/CompositionDemo.jsx)。

---

## 🏗️ 第十阶段：React 进阶架构模式 (Advanced React Patterns)

### 1. 混合组件模式 (Compound Components)
这是构建高质量 UI 组件库（如 Headless UI, Radix UI）的首选模式。

- **核心价值**: 解决“Prop 爆炸”问题。父组件和子组件通过 `Context` 共享状态，外部调用时具有极强的语义化和结构自由度。
- **典型结构**: `<Select><Select.Trigger /><Select.List><Select.Option /></Select.List></Select>`。

### 2. 状态减速器模式 (State Reducer Pattern)
由 Kent C. Dodds 推广，旨在提供极致的组件定制能力。

- **核心价值**: **控制反转 (IoC)**。组件内部维护逻辑，但允许用户通过传入一个 `reducer` 函数来干预状态的改变。
- **场景**: 当你的组件需要处理极其复杂的业务边缘案例，而你不想在组件内部写死无数个 `if/else` 时。

### 3. 控制属性模式 (Control Props)
将组件从“非受控”转换为“受控”。

- **核心价值**: 允许外部彻底接管组件的内部状态，类似于原生 `<input value={state} onChange={...} />`。

- **实战组件**: [AdvancedPatternsDemo.jsx](src/design-patterns/AdvancedPatternsDemo.jsx)。

---

## 🏗️ 第十一阶段：微前端架构 (Microfrontends)

### 1. 为什么需要微前端？
当应用规模达到数十万行代码，数百名开发者参与时，单体应用会面临：
- **发布地狱**: 任何一个小改动都要全量编译、全量回归、全量发布。
- **技术栈僵化**: 无法在局部尝试新技术，必须全量升级。
- **团队耦合**: 职责边界模糊，代码冲突频繁。

### 2. 模块联邦 (Module Federation)
Webpack 5 引入的革命性功能，被认为是微前端的最佳实践。

- **运行时共享**: 不同应用可以在运行时动态加载彼此的模块，无需 NPM 发布。
- **双向依赖**: A 应用可以引用 B，B 也可以引用 A。
- **依赖去重 (Shared Dependencies)**: 自动识别公共库（如 React, Lodash），确保页面只加载一份库代码。

### 3. 配置精要
- **remotes**: 定义要消费的远程应用。
- **exposes**: 定义要暴露给别人的模块。
- **shared**: 定义共享的第三方库，通常开启 `singleton: true` 保证单例。

- **实战组件**: [ModuleFederationVisualizer.jsx](src/micro-frontends/ModuleFederationVisualizer.jsx)。

---

## 🏛️ 第十二阶段：大厂架构治理 (Architecture Governance - DDD)

### 1. 为什么前端也需要 DDD？
在大型复杂 B 端或中后台项目中，前端逻辑不再仅仅是“调接口、画页面”。
- **逻辑散乱**: 业务规则散落在各个组件的 `useEffect` 中，难以维护。
- **接口耦合**: 前端数据结构完全依赖后端 API，后端一改，前端全炸。
- **测试困难**: 逻辑与 UI 强绑定，无法进行高效的单元测试。

### 2. 洋葱模型 (Onion Architecture)
DDD 在前端落地的核心是**分层治理**：
- **领域层 (Domain)**: 最内层，包含业务实体、校验规则。不依赖任何外部框架（甚至不依赖 React）。
- **应用层 (Application)**: 编排领域层的动作，实现具体的业务流程（Use Cases）。
- **基础设施层 (Infrastructure)**: 处理具体的网络请求、持久化存储。
- **表现层 (UI)**: 最外层，只负责根据数据渲染页面，不写业务逻辑。

### 3. 防腐层 (Anticorruption Layer - ACL)
这是前端 DDD 的灵魂。在 Infrastructure 层通过适配器（Adapter）将后端奇葩的数据结构转换为前端优雅的领域模型。即使后端接口大改，我们也只需要修改适配器。

### 4. 落地路径：实战分层实现
在大型项目中，我们通常按照以下目录结构组织代码：
- `domain/`: 存放 `Entity` (实体) 和 `Service` (领域逻辑)。纯 JS/TS，无 React。
- `application/`: 存放 `UseCases` (用例)，负责调度接口和领域逻辑。
- `infrastructure/`: 存放 `Api` 请求、`Mapper` (ACL 转换逻辑) 和 `Storage`。
- `ui/`: 存放 React 组件，只关注展示逻辑。

- **实战演示**:
    - [DDDArchitectureDemo.jsx](src/architecture-ddd/DDDArchitectureDemo.jsx) (分层原理可视化)
    - [UserView.jsx](src/architecture-ddd/example/ui/UserView.jsx) (完整实战代码实现)

---

## 📅 课程结语与持续进阶

恭喜你！你已经系统性地学习了从 **React 底层渲染机制** 到 **大厂工程化架构治理** 的全部核心知识。

### 🎓 你现在拥有的能力：
1. **底层洞察力**: 能够从 Fiber 和 Lane 模型的角度分析 React 的性能表现。
2. **架构设计力**: 能够运用 DDD、微前端、模块联邦等手段治理大型复杂项目。
3. **性能调优力**: 熟练使用各种手段（渲染优化、内存排查、网络传输）榨干应用性能。
4. **代码品味力**: 能够通过组合模式、状态减速器等模式编写高复用、低耦合的代码。

### 🚀 未来的探索方向：
- **Server Components (RSC)**: React 19 的核心，彻底改变前后端交互模型。
- **WebAssembly (WASM)**: 在前端处理计算密集型任务的新边界。
- **跨端架构治理**: 如何在 Web、App、小程序之间实现最大化的逻辑复用。

祝你在前端专家的道路上越走越远！如果有任何疑问，随时欢迎回来探讨。

---

## 🏁 第十三阶段：大厂面试专项与软技能 (Interview & Soft Skills)

### 1. 前端算法高频专项
大厂面试不再只考 LeetCode 原题，更侧重于**算法在前端工程中的实际应用**。
- **LRU Cache**: 核心在于利用 `Map` 的插入顺序。常用于 keep-alive 缓存、图片预加载缓存。
- **Promise 并发控制**: 核心在于 `Promise.race` 和执行队列管理。解决大规模并发导致的浏览器崩溃。
- **树结构转换**: `ArrayToTree` 与 `TreeToArray`。这是处理菜单、权限配置、DOM 树比对的基础。

- **实战练习**: [AlgorithmPlayground.jsx](src/interview-skills/AlgorithmPlayground.jsx)

### 2. 系统设计 (System Design)
资深岗位必考：如何从 0 到 1 设计一个支撑百万用户的系统？
- **高性能表格**:
    - **虚拟滚动**: 只渲染视口内 DOM。
    - **分片渲染**: `requestIdleCallback` 避免长任务。
    - **Canvas 渲染引擎**: 当 DOM 数量超过 10 万时的终极方案。
    - [VirtualTableDesign.jsx](src/interview-skills/VirtualTableDesign.jsx)
- **Canvas 渲染引擎**:
    - **原理**: 彻底抛弃 DOM，利用 GPU 加速进行像素级渲染。
    - **场景**: 股票交易大盘、实时监控系统、大型甘特图。
    - **实战**: [CanvasTableDemo.jsx](src/interview-skills/CanvasTableDemo.jsx)
- **即时通讯 (IM) 系统**:
    - **连接管理**: WebSocket 状态维护、心跳检测 (Ping/Pong)。
    - **可靠性**: ACK 确认机制、指数退避重传。
    - **一致性**: 全局 Sequence ID 解决消息乱序。
    - [IMSystemArchitecture.jsx](src/interview-skills/IMSystemArchitecture.jsx)

### 3. 软技能与简历优化
- **简历 STAR 原则**: **S**ituation (情景), **T**ask (任务), **A**ction (行动), **R**esult (结果)。
    - *反例*: “负责了组件库优化。”
    - *正例*: “在项目 A 中（S），针对列表渲染卡顿问题（T），我通过引入虚拟滚动和 Canvas 渲染（A），使 LCP 指标提升了 40%，内存占用下降 150MB（R）。”
- **技术领导力**: 展现你如何带新人、如何制定规范、如何进行技术选型。

---

## 💎 第十四阶段：项目难点与亮点专项 (Project Highlights)

### 1. 全链路监控 SDK 设计
**场景**: “由于公司业务复杂，外部 Sentry 无法满足定制化需求，我主导开发了自研监控 SDK。”
- **难点**: 
    - **无侵入采集**: 如何在不改动业务代码的情况下捕获所有接口请求？(劫持 `XMLHttpRequest` 和 `fetch`)。
    - **行为回溯**: 崩溃时如何知道用户之前点了什么？(维护一个 `Breadcrumbs` 栈)。
- **亮点**: 
    - **采样率控制**: 针对大流量业务，实现动态采样以降低服务器压力。
    - **指纹聚合**: 相同堆栈错误自动归类，减少 90% 的无效告警。
    - [MonitoringSDKDemo.jsx](src/project-highlights/MonitoringSDKDemo.jsx)

### 2. 低代码 (Low-Code) 可视化引擎
**场景**: “为了提升 B 端页面的开发效率，我设计了一套可视化搭建系统。”
- **难点**: 
    - **嵌套渲染**: 如何支持无限层级的组件嵌套？(使用**递归渲染组件**)。
    - **实时预览**: 属性修改如何快速反映在画布上？(基于 JSON Schema 的单向数据流)。
- **亮点**: 
    - **组件联动**: 通过发布订阅模式实现 A 组件改变触发 B 组件属性变化的逻辑。
    - **撤销重做**: 实现了一个基于快照的 Undo/Redo 队列。
    - [LowCodeEngineDemo.jsx](src/project-highlights/LowCodeEngineDemo.jsx)

### 💡 如何挖掘你自己的项目亮点？
1.  **从“痛点”出发**：项目以前有什么问题？（打包慢、首屏白、Bug 多）。
2.  **量化结果**：别说“变快了”，要说“FCP 从 2.4s 降到了 0.8s”。
3.  **技术深度**：你查阅了哪些源码？（如：为了优化 React 渲染，我深入研究了 Fiber 的双缓存机制）。

---
