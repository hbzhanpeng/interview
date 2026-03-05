# 场景设计题集 (Scenario Design Expert)

面向前端高阶面试（P7+/T7），重点考察在复杂业务场景下，前端架构设计、性能优化、以及系统级解决方案的落地能力。

---

## 第一章：十万条数据长列表渲染

### 1.1 虚拟列表 (Virtual List) 核心原理

#### 📘 深度讲解

在浏览器中一次性渲染十万个 DOM 节点，会导致严重的 Layout (重排) 和 Paint (重绘) 性能问题，甚至使浏览器崩溃。
**虚拟列表** 是解决此问题的标准方案：**无论列表有多长，页面中只渲染当前视口（Viewport）可见的 DOM 节点，外加少量缓冲节点。**

**实现思路：**
1. **容器高度计算**：给定所有数据的总数和单行高度，计算出一个撑起滚动条的超大不可见容器（`scrollPhantom`）。
2. **滚动监听**：监听最外层容器（`viewport`）的 `onScroll` 事件，获取 `scrollTop`。
3. **可见区域计算**：
   - 起始索引 (startIndex)：`Math.floor(scrollTop / itemHeight)`。
   - 结束索引 (endIndex)：`startIndex + Math.ceil(viewportHeight / itemHeight)`。
4. **绝对定位偏移**：用绝对定位把可见项放到正确的位置（或通过 `transform: translateY` 设置包裹层的偏移量 `startOffset`）。

#### 💡 大厂面试真题（字节跳动）：手写一个基于 React 的定高虚拟列表组件。

```tsx
import React, { useState, useRef, useMemo } from 'react';

const VirtualList = ({ listData, itemHeight, viewportHeight }) => {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef(null);

  // 1. 计算总高度，撑开滚动条
  const totalHeight = listData.length * itemHeight;

  // 2. 计算可见区域的数据索引
  const visibleCount = Math.ceil(viewportHeight / itemHeight);
  const startIndex = Math.floor(scrollTop / itemHeight);
  const endIndex = startIndex + visibleCount + 2; // +2 为了上下缓冲，防止滚动过快白屏

  // 3. 截取需要渲染的数据
  const visibleData = listData.slice(startIndex, endIndex);

  // 4. 计算内容的真实偏移量 (重要)
  // 如果不偏移，内容永远在最顶部，滚出视口就看不到了
  const startOffset = scrollTop - (scrollTop % itemHeight);

  const onScroll = () => {
    if (containerRef.current) {
      setScrollTop(containerRef.current.scrollTop);
    }
  };

  return (
    <div 
      ref={containerRef} 
      onScroll={onScroll} 
      style={{ height: viewportHeight, overflow: 'auto', position: 'relative' }}
    >
      {/* 虚拟占位，撑开高度 */}
      <div style={{ height: totalHeight, position: 'absolute', top: 0, left: 0, right: 0, zIndex: -1 }} />
      
      {/* 渲染区域：通过 transform 下移到用户正在看的位置 */}
      <div style={{ transform: `translate3d(0, ${startOffset}px, 0)` }}>
        {visibleData.map((item, index) => (
          <div key={item.id} style={{ height: itemHeight, boxSizing: 'border-box', borderBottom: '1px solid #ccc' }}>
            {item.content}
          </div>
        ))}
      </div>
    </div>
  );
};
```

### 1.2 动态高度计算方案 (ResizeObserver)

#### 🚩 面试考点
**面试官追问：** 如果列表项高度是不固定的（如动态评论、图片），如何实现虚拟列表？

**专家级回答：**
动态高度的核心难点在于，我们无法预先知道 `totalHeight`，也无法简单地用除法算出 `startIndex`。
1. **预估高度 (Estimated Height)**：先假定每个项的高度为 `50px`，初始化渲染。
2. **位置缓存数组 (Positions Cache)**：维护一个数组，记录每个元素的 `top`、`bottom`、`height`。
3. **真实渲染后测量**：当节点真正挂载到 DOM 时（如在 `componentDidMount` 或 `useEffect` 中，或借助 `ResizeObserver`），获取真实的 DOM 节点高度（`node.getBoundingClientRect().height`）。
4. **更新缓存与总高度**：用真实高度更新 `Positions Cache`，并修正后续所有元素的 `top` 和 `bottom`。
5. **二分查找**：因为缓存的 `bottom` 是递增的，所以当滚动时，可以用**二分查找法**在 `O(logN)` 的时间复杂度内，根据 `scrollTop` 快速找到当前的 `startIndex`。

---

## 第二章：大文件分片上传与断点续传

### 2.1 架构设计原理

#### 📘 深度讲解

如果是上传几个 G 的大文件，直接发 HTTP 可能会由于网络超时或刷新页面导致前功尽弃。
**核心流程：**
1. **文件切片 (File Slicing)**：利用 HTML5 的 `File.prototype.slice` 方法，将文件分割成多个小的 Blob 块（比如每块 5MB）。
2. **计算 Hash (SparkMD5)**：为保证文件完整性，并通过 Hash 实现秒传。需要将所有切片丢进 Web Worker 中计算 MD5（防止阻塞 UI 主线程）。
3. **上传并发控制**：如果切了 1000 片，不能一次性发 1000 个请求（会卡死浏览器）。需要实现一个请求池，限制最大并发数（如 6 个）。
4. **断点续传**：上传前先询问服务端，该 Hash 值的文件是否已存在。
   - 完全存在（秒传）。
   - 部分存在（返回已上传的切片索引列表），前端过滤掉已上传的切片，只续传剩下的。
5. **合并请求**：所有切片上传完毕后，发一个 `/merge` 请求，通知服务端将切片合并成最终文件。

### 2.2 手写 Promise 并发池

#### 💡 大厂面试真题（腾讯）：手写一个并发调度器，限制最大并发数为 6。

```javascript
class Scheduler {
  constructor(maxConcurrent) {
    this.maxConcurrent = maxConcurrent;
    this.runningCount = 0;
    this.taskQueue = [];
  }

  // 添加任务，返回一个 Promise，任务执行完毕后 resolve
  add(promiseCreator) {
    return new Promise((resolve, reject) => {
      // 包装任务，确保任务执行完毕后能触发 resolve/reject，并调用下一个任务
      const task = async () => {
        try {
          const result = await promiseCreator();
          resolve(result);
        } catch (error) {
          reject(error);
        } finally {
          this.runningCount--;
          this.runNext();
        }
      };
      
      this.taskQueue.push(task);
      this.runNext();
    });
  }

  runNext() {
    if (this.runningCount < this.maxConcurrent && this.taskQueue.length > 0) {
      const task = this.taskQueue.shift();
      this.runningCount++;
      task(); // 执行任务
    }
  }
}

// 模拟测试大文件分片上传并发
const scheduler = new Scheduler(6); // 最大并发 6
const timeout = (time, chunkId) => new Promise(r => {
  setTimeout(() => {
    console.log(`切片 ${chunkId} 上传完成`);
    r();
  }, time);
});

// 生成 20 个切片上传任务
for (let i = 1; i <= 20; i++) {
  // 随机延迟模拟网络波动
  const time = Math.random() * 1000 + 500;
  scheduler.add(() => timeout(time, i)); 
}
// 观察控制台：同一时刻最多只有 6 个请求在执行
```

---

## 第三章：单点登录 (SSO) 架构

### 3.1 同域与跨域 SSO 实现

#### 📘 深度讲解

**单点登录 (Single Sign-On)** 是指在多个相互信任的应用系统中，用户只需要登录一次，就可以访问所有系统。

**1. 父域相同 (同父域 SSO)**
例如 `a.company.com` 和 `b.company.com`。
- **方案**：将登录产生的 Cookie 或 Token 种在**父域名**下（设置 `Domain=.company.com`）。由于同源策略允许子域共享父域 Cookie，A 系统登录后，访问 B 系统会自动带上 Cookie，B 系统校验通过即实现免登。

**2. 完全跨域 (CAS 流程)**
例如 `taobao.com` 和 `tmall.com`，域名毫无关系。
- **CAS (Central Authentication Service) 架构**：需要一个独立的**认证中心 (sso.com)**。
- **流程**：
  1. 用户访问 `taobao.com`，未登录，前端重定向到认证中心 `sso.com/login?redirect=taobao.com`。
  2. 用户在认证中心输入账密，登录成功。认证中心在 `sso.com` 域名下种下全局 Ticket Cookie。
  3. 认证中心生成一个**授权码 (Authorization Code)**，携带授权码重定向回 `taobao.com?code=123`。
  4. 淘宝的后端拿着授权码，在后台向认证中心发起校验请求，换取真实的用户 Token，并建立淘宝自己的局部 Session。
  5. **第二次访问天猫 (`tmall.com`)**：未登录，重定向到 `sso.com/login?redirect=tmall.com`。
  6. 因为认证中心之前已经种了 Cookie，直接自动登录成功，生成新授权码，重定向回天猫。

### 3.2 OAuth 2.0 授权码模式

#### 🚩 面试考点
OAuth 2.0 主要用于**第三方授权**（如微信扫码登录第三方网站）。它和 CAS 类似，但更强调权限范围（Scope）的控制。
核心四步：
1. 请求用户授权（获取 Authorization Code）。
2. 用户同意授权，拿到 Code 重定向回第三方。
3. 第三方服务器用 Code + AppSecret 换取 Access Token。
4. 用 Access Token 访问 API 获取用户信息。

---

## 第四章：复杂表单与数据联动

### 4.1 几百个字段的大表单性能优化

#### 💡 大厂面试真题（阿里巴巴）：如果一个中后台系统页面上有一个包含 500 个输入框的动态表单，每次输入都会引发整页卡顿，如何优化？

**专家级回答：**

1. **状态隔离 (State Isolation)**：
   - 最常见的原因是将 500 个字段存在一个大对象中，并且放在了顶层组件的 `useState` 或 Redux 中。只要有一个字段改变，顶层组件就会 Re-render，导致所有 500 个组件重新渲染。
   - **优化**：将每个输入框组件进行状态隔离（非受控组件），或者使用发布订阅模式。比如采用 `React Hook Form` 库，它是基于 `Ref` 收集表单数据的（不受控机制），只有提交时才统一获取，输入过程不会触发重新渲染。
2. **虚拟滚动 / 懒加载**：
   - 500 个节点同时存在 DOM 树中依然很庞大。如果是长列表形式的表单，使用虚拟列表；如果是分页或多步骤表单（Step Form），按需加载，即只渲染当前屏幕和当前步骤可见的表单项。
3. **字段校验防抖 (Debounce)**：
   - 用户输入时，复杂的正则和异步校验极耗性能。为 onChange 或 onBlur 事件添加 300ms 的防抖。
4. **JSON Schema 表单渲染**：
   - 如果表单是后端动态下发的，不要手写 JSX。设计一个基于 JSON Schema 的表单渲染引擎（如 Formily）。引擎会自动处理深层嵌套的数据响应式、校验和联动逻辑，并进行精确的细粒度更新。
