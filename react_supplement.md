# React 深度面试复习补充资料

## 1. React 18/19 新特性专项

### Concurrent Features (并发特性)
React 18 引入的最重要概念是 **Concurrency (并发)**。它不是一个具体的 API，而是一种底层机制，允许 React 同时准备多个版本的 UI。

*   **Transitions (`useTransition`, `startTransition`)**:
    *   **作用**: 将某些更新标记为“非紧急”(non-urgent)。
    *   **场景**: 当用户输入搜索框时，输入回显是紧急的（高优先级），但下方的搜索结果列表渲染是非紧急的（低优先级）。
    *   **原理**: 利用 Time Slicing（时间切片），如果在此期间有更高优先级的更新（如用户打字），React 会中断当前的 Transition 渲染，优先处理紧急更新。

*   **`useDeferredValue`**:
    *   **作用**: 延迟更新某个值，类似于“防抖”(debounce)，但它是基于渲染优先级的，且没有固定的延迟时间。
    *   **场景**: 配合 `Thinking in React` 中的搜索列表，延迟列表数据的更新。

### Suspense for Data Fetching
*   **概念**: 允许组建在等待异步数据时“暂停”渲染，并显示加载状态（Fallback）。
*   **与 Server Components 的配合**: 在 RSC (React Server Components) 中，Suspense 更是核心，实现了流式 HTML 传输。

### React 19 预览 (即将到来)
*   **React Compiler (Auto-memoization)**: 自动处理 `useMemo` 和 `useCallback`，开发者不再需要手动优化重渲染。
*   **Actions**: 简化表单处理，通过 `action` 属性直接绑定 Server Functions。
*   **`use` Hook**: 可以在组件内部通过 `const data = use(promise)` 直接读取 Promise 的结果。

### `useId`
*   **痛点**: 在 SSR 水合过程中，如果客户端和 服务端生成的随机 ID 不一致，会导致水合不匹配 (Hydration Mismatch)。
*   **解决**: `useId` 生成在客户端和服务端都稳定的唯一 ID，特别适合用于无障碍属性（如 `aria-labelledby`）。

---

## 2. SSR/SSG 深度原理

### Hydration (水合) 机制
*   **定义**: 客户端 React 接管服务端生成的静态 HTML，并为其绑定事件监听器，使其变为可交互的动态应用的过程。
*   **痛点**: 传统 Hydration 是“全量”的，必须等待所有 JS 加载并执行完毕，页面才能交互。

### Streaming SSR (流式渲染)
*   **React 18 特性 (`renderToPipeableStream`)**:
    *   允许服务端在生成 HTML 的同时，分块 (Chunk) 传输给客户端。
    *   **Selective Hydration (选择性水合)**: 结合 Suspense，可以优先水合用户正在交互的部分（如 Sidebar 还没加载好，但用户点击了 Header，Header 会被优先水合）。

### Next.js App Router (基于 RSC)
*   **Server Components (RSC)**:
    *   组件在服务端运行，不发送 JS 代码到客户端（减少 Bundle Size）。
    *   直接访问数据库或文件系统。
*   **Client Components**:
    *   包含交互逻辑（`useState`, `useEffect`, `onClick`）的组件，需在文件顶部标记 `'use client'`。
*   **边界**: 理解 Server Component 和 Client Component 的序列化边界是面试难点。

---

## 3. TypeScript 与 React 最佳实践

### 泛型组件 (Generic Components)
编写复用性高的组件时必备。
```tsx
interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
}

// 使用逗号 <T,> 避免与 JSX 标签解析冲突
export const List = <T,>({ items, renderItem }: ListProps<T>) => {
  return <ul>{items.map(renderItem)}</ul>;
};
```

### Discriminated Unions (辨识联合类型)
处理复杂组件状态的最佳方式，替代大量的可选属性 (`?`)。
```tsx
type Status = 
  | { type: 'loading' } 
  | { type: 'success'; data: User } 
  | { type: 'error'; error: Error };

const Component = ({ status }: { status: Status }) => {
  if (status.type === 'loading') return <Spinner />;
  if (status.type === 'success') return <UserView user={status.data} />; // TS 自动推断 data 存在
  return <ErrorView error={status.error} />;
};
```

### 实用工具类型 (Utility Types)
*   `ComponentProps<typeof MyComponent>`: 获取组件的 Props 类型。
*   `Omit<T, K>` & `Pick<T, K>`: 裁剪类型。
*   `DeepPartial<T>`: 手写递归类型，面试加分项。

---

## 4. 测试专项

### 单元测试 (Unit Testing)
*   **工具**: Jest + React Testing Library (RTL)。
*   **核心原则**: "The more your tests resemble the way your software is used, the more confidence they can give you." (像用户一样测试)。
*   **避免**: 测试组件的内部状态 (`state`) 或生命周期方法。
*   **推荐**: 测试组件渲染的 DOM 及其行为 (点击、输入)。
    ```ts
    // 错误: expect(wrapper.state('count')).toBe(1);
    // 正确: fireEvent.click(screen.getByText('Add')); expect(screen.getByText('Count: 1')).toBeInTheDocument();
    ```

### 集成测试 (Integration Testing)
*   **Mock Service Worker (MSW)**:
    *   在网络层拦截请求，而不是 Mock `fetch` 或 `axios` 方法。
    *   更贴近真实环境，代码侵入性更小。

### E2E 测试 (End-to-End)
*   **工具**: Playwright 或 Cypress。
*   **关注点**: 关键业务链路（如：登录 -> 加入购物车 -> 结算）。
*   **优势**: 跨浏览器测试，模拟真实用户操作（截图、录屏）。

### 覆盖率 (Coverage)
*   不要盲目追求 100% 覆盖率。
*   重点覆盖：核心业务逻辑、工具函数、高频组件。

## 5. 安全专项 (Web Security)

### XSS (跨站脚本攻击)
*   **React 的天然防御**: React 默认会对所有插值进行转义，防止恶意脚本执行。
*   **危险地带**:
    *   `dangerouslySetInnerHTML`: 明确告诉 React "我知道我在做什么"。必须对输入内容进行清洗 (Sanitize)，如使用 `DOMPurify` 库。
    *   `javascript:` 协议链接: `<a href={userProvidedUrl}>` 如果 URL 是 `javascript:alert(1)` 也会执行。
*   **CSP (内容安全策略)**: 通过 HTTP Header (`Content-Security-Policy`) 限制加载脚本的源，是防御 XSS 的最后一道防线。

### CSRF (跨站请求伪造)
*   **原理**: 诱导用户点击链接，利用用户的 Cookie 向服务器发送恶意请求。
*   **防御**:
    *   **SameSite Cookie**: 设置 `SameSite=Strict` 或 `Lax`。
    *   **CSRF Token**: 每次请求必须携带一个不可预测的 Token（通常在 Header 中）。

### 敏感信息保护
*   **切记**: 前端代码对用户是完全透明的。
*   **禁忌**: 永远不要在前端代码中硬编码 Secret Key（如 AWS AKSK、OpenAI Key）。这些必须放在服务端，前端通过 BFF (Backend for Frontend) 层调用。

---

## 6. 实际业务场景题 (Scenario Based Questions)

### 权限系统设计 (RBAC)
*   **路由级控制**: 维护一份路由配置表，包含 `roles: ['admin', 'editor']`。在路由守卫中 (`layout.tsx` 或 `Route` 组件) 检查当前用户角色。
*   **组件级/按钮级控制**: 封装 `<AuthWrapper permission="delete_user"> <DeleteButton /> </AuthWrapper>`。
*   **接口级控制**: 后端校验是根本，前端只是优化体验。

### 大文件上传与断点续传
*   **核心技术**:
    *   **分片 (Chunking)**: `File.slice()` 将文件切割成二进制 Blob。
    *   **并发上传**: 控制 `Promise.all` 的并发数（如一次限制传 3 个分片），防止浏览器卡死。
    *   **秒传**: 计算文件 Hash (SparkMD5)，上传前先问后端“这个文件有了吗？”。
*   **Web Worker**: 文件的 Hash 计算和切片是 CPU 密集型任务，应放在 Worker 线程中，避免阻塞主线程 UI。

### 复杂列表与拖拽
*   **React DnD**: 基于 HTML5 Drag and Drop API，适合复杂交互。
*   **dnd-kit**: 现代、轻量、无障碍友好，推荐用于简单列表排序。
*   **虚拟化**: 如果列表上万条，必须结合 `react-window` 或 `react-virtualized`，只渲染视口内的 DOM。

---

## 7. 性能监控实战 (Performance Monitoring)

### Performance Observer API
*   不再依赖 `window.performance.timing` (已废弃)。
*   **监听 Long Tasks (长任务)**:
    ```javascript
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        console.log('Long Task detected:', entry.duration);
      }
    });
    observer.observe({ entryTypes: ['longtask'] });
    ```

### 自研监控 SDK 设计要点
*   **无侵入性**: 重写 `window.onerror`, `window.unhandledrejection`, `XMLHttpRequest.prototype.open/send`, `fetch`。
*   **错误归类**: 相同的错误堆栈应聚合上报，避免“报警风暴”。
*   **采样率**: 设置 `Math.random() < 0.1` 只采集 10% 的用户数据，节省成本。
*   **Source Map**: 生产环境代码是压缩的，需要在服务端通过 Source Map 还原真实报错行号，**绝不能**把 Source Map 传到生产环境 CDN。

---

## 8. 跨端方案对比

### React Native
*   **原理**: 
    *   **旧架构 (Bridge)**: JS 线程和 Native 线程通过 JSON 字符串异步通信，存在序列化性能瓶颈。
    *   **新架构 (Fabric/TurboModules)**: 基于 JSI (JavaScript Interface)，JS 可以直接持有 C++ 对象的引用，实现同步调用，性能大幅提升。
*   **优势**: 接近原生的性能，庞大的社区。

### Taro / Uni-app (小程序)
*   **原理**: 编译时 (Compile Time) 转换。将 React/Vue 代码通过 AST 转换为小程序的 WXML/WXSS。
*   **Remax 等运行时方案**: 在小程序内模拟一个微型 DOM 树，将 React 的更新映射为 `setData`（性能略差，但 React 特性支持更完整）。

### Electron
*   **架构**: Chromium + Node.js。
*   **主进程 (Main)**: 管理窗口、原生菜单、系统级操作。
*   **渲染进程 (Renderer)**: 跑 React 页面。
*   **IPC 通信**: 两个进程通过 `ipcMain` 和 `ipcRenderer` 通信。安全起见，现在推荐使用 `contextBridge` 暴露受限的 API 给渲染进程。

---

## 9. 常见面试陷阱题 (Anti-Patterns & Gotchas)

### 闭包陷阱 (Stale Closure)
在 `useEffect` 或 `setTimeout` 中引用了旧的 state。
```javascript
useEffect(() => {
  const timer = setInterval(() => {
    console.log(count); // 永远是初始值 0，因为闭包捕获了第一次渲染时的 count
  }, 1000);
  return () => clearInterval(timer);
}, []); // 依赖项为空，Effect 只执行一次
```
**解法**: 
1. `setCount(c => c + 1)` 函数式更新。
2. 使用 `useRef` 保存最新值。
3. 将依赖项 `[count]` 补全（会导致定时器重置）。

### Strict Mode 的副作用
*   **现象**: 开发环境下，`useEffect` 执行两次，`console.log` 打印两次。
*   **原因**: React 故意卸载并重新挂载组件，为了帮你检查：
    1. 是否有未清理的副作用 (Effect Cleanup)。
    2. 是否使用了不安全的生命周期。
*   **注意**: 生产环境不会发生。

### Key 的误用
*   使用 `Math.random()` 做 Key：每次渲染 Key 都变，导致组件被卸载重建，输入框失去焦点，性能极其低下。
*   使用 Index 做 Key：列表重排或头部插入时，会导致状态错乱（如 Input 内容对应错误）。

---

## 10. 行为面试与软技能 (Behavioral Questions)

### STAR 法则
回答“做过的最难的项目”时的标准模板：
*   **Situation (背景)**: 项目背景，遇到什么挑战（如：首屏加载慢，达 5s）。
*   **Task (任务)**: 我的目标是将 FCP 降低到 1.5s 以内。
*   **Action (行动)**: 我做了什么？(分析 Bundle -> 拆包 -> 实施 SSR -> 优化图片)。**这是重点，要多说细节**。
*   **Result (结果)**: 最终 FCP 降至 1.2s，转化率提升 5%。**必须要有数据支撑**。

### 技术选型与决策
*   面试官问“为什么选 A 不选 B？”（如 Redux vs Zustand）。
*   **回答思路**: 不要只说 A 好。要展示你**权衡 (Trade-off)** 的过程。
    *   “虽然 Redux 样板代码多，但我们需要 Redux Toolkit 的强大调试能力和中间件生态...”
    *   “如果是小型项目，我会选 Zustand，因为它更轻量且 API 简洁...”

### 团队协作
*   **冲突处理**: “当我和后端对 API 设计有分歧时...” -> 沟通业务场景 -> 拿出标准(Restful/GraphQL) -> 寻求双赢或妥协。
