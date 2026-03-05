# 前端测试专题 (Frontend Testing)

深入掌握前端测试金字塔、各类测试工具原理及实战，面向大厂 P7+/T7 级别前端面试。

---

## 第一章：前端测试金字塔与策略

### 1.1 测试金字塔理论

#### 📘 深度讲解

测试金字塔（Test Pyramid）由 Mike Cohn 提出，旨在构建低成本、高回报的测试体系。在前端领域，它通常被划分为三个层级：
1. **单元测试 (Unit Test)**：测试金字塔的基石，测试独立的函数、Hooks 或无状态组件。速度快、成本低，数量最多。
2. **集成测试 (Integration Test)**：测试多个模块的协同工作，如带有状态管理的复杂组件、页面级交互。
3. **端到端测试 (E2E Test)**：在真实浏览器环境中模拟用户操作，测试整个应用的完整流程。速度慢、成本高，数量最少。

#### 🚩 面试考点
- **ROI（投资回报率）**：为什么单元测试数量最多？因为它们运行快、定位问题准确，ROI 最高。
- **测试覆盖率误区**：追求 100% 覆盖率往往会带来高昂的维护成本，业务代码建议关注核心路径的集成测试。

### 1.2 TDD 与 BDD

#### 💡 大厂面试真题（腾讯）：解释 TDD 和 BDD 的区别，你在项目中是如何应用的？

**专家级回答：**

- **TDD (Test-Driven Development，测试驱动开发)**：
  - **核心流程**：Red -> Green -> Refactor（写失败测试 -> 写代码让测试通过 -> 重构）。
  - **关注点**：关注内部实现细节和代码质量，适合工具库、复杂算法或核心业务逻辑。
  - **优点**：代码设计更合理（高内聚、低耦合），测试覆盖率高。

- **BDD (Behavior-Driven Development，行为驱动开发)**：
  - **核心流程**：基于用户故事（User Story），使用自然语言描述行为（Given-When-Then），然后将描述转化为测试代码。
  - **关注点**：关注系统的外部行为和业务价值，适合 UI 交互、端到端测试。
  - **优点**：促进产品、测试和开发之间的沟通。

**项目应用：**
在我的项目中，底层 Utility 函数和自定义 Hooks 使用 TDD 编写；而对于复杂的用户交互页面（如结算页），我会采用 BDD 思维，先写 Cypress/Playwright 的 E2E 测试用例，再进行开发。

---

## 第二章：单元测试基础 (Jest/Vitest)

### 2.1 核心概念与断言

#### 📘 深度讲解

Jest 是目前最流行的 React 测试框架，Vitest 则是基于 Vite 的下一代测试框架，两者 API 几乎一致。核心概念包括：
- **测试套件 (Describe)** 和 **测试用例 (It/Test)**
- **断言 (Expect)**：`toBe`, `toEqual`, `toBeTruthy`, `toContain` 等
- **生命周期钩子**：`beforeAll`, `beforeEach`, `afterEach`, `afterAll`

```javascript
describe('Math utils', () => {
  beforeEach(() => {
    // 每个用例执行前的准备工作
  });

  it('should add two numbers correctly', () => {
    expect(1 + 1).toBe(2); // 严格相等 (===)
  });

  it('should deep clone an object', () => {
    const obj = { a: 1 };
    expect(obj).toEqual({ a: 1 }); // 深度相等比较
    expect(obj).not.toBe({ a: 1 }); // 不同引用
  });
});
```

### 2.2 Mock 技巧深入

#### 💡 大厂面试真题（字节跳动）：如何测试一个强依赖于外部 API 和 Date.now() 的函数？

**专家级回答：**
测试的关键在于“隔离副作用”。我们需要对网络请求和时间进行 Mock。

```javascript
// 被测函数
async function fetchCurrentData(apiClient) {
  const data = await apiClient.get('/data');
  return { ...data, timestamp: Date.now() };
}

// 测试文件
import { fetchCurrentData } from './api';

describe('fetchCurrentData', () => {
  beforeAll(() => {
    // 1. Mock 全局时间
    jest.useFakeTimers('modern');
    jest.setSystemTime(new Date('2023-01-01T00:00:00.000Z'));
  });

  afterAll(() => {
    // 恢复真实时间
    jest.useRealTimers();
  });

  it('should fetch data and append timestamp', async () => {
    // 2. Mock API 依赖
    const mockApiClient = {
      get: jest.fn().mockResolvedValue({ id: 1, name: 'Test' })
    };

    const result = await fetchCurrentData(mockApiClient);

    // 验证 API 被正确调用
    expect(mockApiClient.get).toHaveBeenCalledWith('/data');
    expect(mockApiClient.get).toHaveBeenCalledTimes(1);

    // 验证返回值（时间已被固定）
    expect(result).toEqual({
      id: 1,
      name: 'Test',
      timestamp: 1672531200000 // 对应 '2023-01-01T00:00:00.000Z'
    });
  });
});
```

#### 🚩 面试考点
- `jest.fn()`：创建一个基础 mock 函数，用于追踪调用。
- `jest.mock()`：Mock 整个模块（如 `jest.mock('axios')`）。
- `jest.spyOn()`：拦截对象上的方法，可以在断言后恢复原函数（`mockRestore`）。
- Fake Timers：处理 `setTimeout` 等异步时间的测试。

---

## 第三章：React 组件测试 (RTL)

### 3.1 React Testing Library 原理

#### 📘 深度讲解

React Testing Library (RTL) 强调**“以用户的方式测试组件”**。
- 不关注组件内部的 state 或内部方法调用（那是 Enzyme 的做法）。
- 关注组件渲染出的 DOM 以及用户交互引起的变化。

### 3.2 异步组件与事件测试

#### 💡 大厂面试真题（美团）：如何使用 RTL 测试一个带有异步数据获取和表单提交的复杂组件？

```jsx
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UserForm from './UserForm';

// Mock 外部提交函数
const mockSubmit = jest.fn();

describe('UserForm Component', () => {
  it('should display error when submission fails', async () => {
    // Mock 失败场景
    mockSubmit.mockRejectedValue(new Error('Network Error'));

    render(<UserForm onSubmit={mockSubmit} />);

    // 1. 获取元素 (推荐优先使用 getByRole)
    const input = screen.getByRole('textbox', { name: /username/i });
    const button = screen.getByRole('button', { name: /submit/i });

    // 2. 模拟用户输入 (使用 userEvent 而不是 fireEvent，它更接近真实用户)
    await userEvent.type(input, 'testuser');
    expect(input).toHaveValue('testuser');

    // 3. 模拟点击提交
    await userEvent.click(button);

    // 4. 等待异步结果 (waitFor 会不断重试直到超时或断言通过)
    await waitFor(() => {
      // 验证 Error Message 是否出现在 DOM 中
      expect(screen.getByText(/Network Error/i)).toBeInTheDocument();
    });
    
    expect(mockSubmit).toHaveBeenCalledWith('testuser');
  });
});
```

#### 🚩 面试考点
- 查询方法优先级：`getByRole` > `getByLabelText` > `getByPlaceholderText` > `getByText` > `getByTestId`。
- `getBy...` (找不到抛错) vs `queryBy...` (找不到返回 null，用于断言元素**不存在**) vs `findBy...` (异步等待元素出现，返回 Promise)。
- `fireEvent` 是同步派发 DOM 事件，`userEvent` 是模拟用户真实操作（比如 type 会触发 keyDown, keyPress, keyUp, input, change 等完整流程）。

### 3.3 测试自定义 Hooks

#### 💡 大厂面试真题（百度）：如何测试自定义的 React Hook？

**专家级回答：**
因为 Hooks 必须在函数组件内部调用，我们需要使用 `@testing-library/react` 提供的 `renderHook`（React 18 开始内置，以前需要额外库）。

```javascript
import { renderHook, act } from '@testing-library/react';
import { useState, useCallback } from 'react';

// 被测 Hook
function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue);
  const increment = useCallback(() => setCount((x) => x + 1), []);
  return { count, increment };
}

describe('useCounter', () => {
  it('should increment counter', () => {
    const { result } = renderHook(() => useCounter(10));

    expect(result.current.count).toBe(10);

    // 所有改变 state 的操作都必须包裹在 act 中
    act(() => {
      result.current.increment();
    });

    expect(result.current.count).toBe(11);
  });
});
```

---

## 第四章：端到端测试 (Cypress / Playwright)

### 4.1 Cypress vs Playwright 对比

#### 📘 深度讲解

| 特性 | Cypress | Playwright |
| :--- | :--- | :--- |
| **架构** | 运行在浏览器内部（与应用同进程），基于 DOM 事件 | 运行在 Node.js 中，基于 CDP (Chrome DevTools Protocol) 控制浏览器 |
| **多浏览器支持**| 支持 Chrome/Firefox/Edge，Safari支持较弱 | 原生支持 Chromium, WebKit (Safari), Firefox |
| **多标签页/iframe**| 原生不支持多标签页，iframe 处理复杂 | 原生完美支持多页面、多上下文、多 iframe |
| **速度** | 较慢 | 快（底层直接通过协议通信） |

### 4.2 E2E 测试实战

#### 💡 大厂面试真题（快手）：在 E2E 测试中，如何处理需要登录才能访问的页面，避免每次测试都走 UI 登录流程？

**专家级回答：**
在 E2E 测试中，反复走 UI 登录流程非常耗时且容易出错（Flaky Tests）。最佳实践是通过 API 直接登录，并将 Token 注入到浏览器上下文中。

**Playwright 方案 (Global Setup)：**

```javascript
// global-setup.js
import { chromium, expect } from '@playwright/test';

async function globalSetup() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // 1. 发送 API 请求获取登录状态 (或通过 UI 快速登录一次)
  await page.request.post('https://api.example.com/login', {
    data: { username: 'admin', password: 'password' }
  });
  
  // 2. 将整个浏览器的状态 (Cookies, LocalStorage 等) 保存到文件
  await context.storageState({ path: 'state.json' });
  await browser.close();
}
export default globalSetup;

// playwright.config.js
export default {
  // 配置全局使用该状态文件
  use: {
    storageState: 'state.json',
  },
};

// my-test.spec.js
import { test, expect } from '@playwright/test';

test('dashboard is accessible directly', async ({ page }) => {
  // 直接访问，因为 state.json 中已包含 Auth Cookie/Token
  await page.goto('/dashboard');
  await expect(page.locator('text=Welcome Admin')).toBeVisible();
});
```

---

## 第五章：前端测试的进阶话题

### 5.1 什么是 Flaky Tests（脆弱测试），如何解决？

**Flaky Tests** 是指在代码没有改变的情况下，时而通过、时而失败的测试用例。它是测试体系最大的毒瘤，会严重破坏开发者对 CI/CD 的信任。

**常见原因及解决方案：**
1. **网络/异步等待不稳定**：使用固定的超时时间（`setTimeout`）去等待元素。**解决**：使用自动重试机制（如 RTL 的 `waitFor`，Playwright 的自动等待策略），或者 Mock 掉不稳定的第三方 API。
2. **测试间状态污染**：上一个用例修改了 LocalStorage 或全局变量。**解决**：在 `afterEach` 中严格清理状态，重置 Mocks (`jest.clearAllMocks()`)。
3. **真实时间依赖**：测试依赖了当前日期或时间。**解决**：使用 Fake Timers 固定系统时间。

### 5.2 视觉回归测试 (Visual Regression Testing)

在前端 UI 重构时，常常需要保证页面外观不发生意外改变。
- **原理**：基于基准截图（Baseline Screenshot），在后续测试中进行像素级对比（Pixelmatch）。
- **工具**：Playwright 内置了视觉对比功能，或者使用企业级工具如 Percy、Chromatic（针对 Storybook）。

```javascript
// Playwright 视觉对比示例
test('example page visual check', async ({ page }) => {
  await page.goto('https://example.com');
  // 自动截取当前页面的截图并与基准图像进行对比
  await expect(page).toHaveScreenshot('example-page.png', {
    maxDiffPixels: 100, // 允许少量像素误差以应对抗锯齿差异
  });
});
```
