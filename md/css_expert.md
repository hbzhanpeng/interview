# CSS 高频面试题集 (CSS Expert)

面向前端高阶面试，深入解析 CSS 核心机制、现代布局方案、性能优化及工程化实践。

---

## 第一章：盒模型与 BFC

### 1.1 盒模型解析

#### 📘 深度讲解

CSS 盒模型由四个部分组成：`content`、`padding`、`border`、`margin`。

- **标准盒模型** (`box-sizing: content-box`)：
  - `width` / `height` = `content`
  - 元素的实际尺寸 = `width` + `padding` + `border` + `margin`

- **IE 盒模型 (怪异盒模型)** (`box-sizing: border-box`)：
  - `width` / `height` = `content` + `padding` + `border`
  - 元素的实际占据空间不会因为设置 padding 和 border 而变大，极大地简化了响应式布局。

#### 💡 大厂面试真题（字节跳动）：如何让页面中所有元素都使用 border-box？

**专家级回答：**
通常在全局样式中这样设置：
```css
html {
  box-sizing: border-box;
}

*, *::before, *::after {
  box-sizing: inherit; /* 继承 html 的设置，允许特定组件覆盖 */
}
```

### 1.2 BFC (Block Formatting Context) 原理与应用

#### 📘 深度讲解

BFC（块级格式化上下文）是 Web 页面的可视化 CSS 渲染的一部分。它是一个独立的渲染区域，内部元素的布局不会影响到外部元素。

**触发 BFC 的条件：**
1. 根元素 (`<html>`)
2. 浮动元素 (`float` 不为 `none`)
3. 绝对定位元素 (`position` 为 `absolute` 或 `fixed`)
4. `display` 为 `inline-block`, `table-cell`, `flex`, `grid`, `flow-root`
5. `overflow` 不为 `visible` (如 `hidden`, `auto`, `scroll`)

**BFC 的核心规则与应用：**
1. **防止 margin 折叠**：属于同一个 BFC 的两个相邻 Box 的 margin 会发生折叠。**解法**：将其中一个元素包裹在新的 BFC 中。
2. **清除内部浮动**：计算 BFC 高度时，浮动元素也会参与计算。**解法**：给父元素设置 `overflow: hidden` 或 `display: flow-root`。
3. **自适应两栏布局**：BFC 的区域不会与 float box 重叠。

#### 💡 大厂面试真题（腾讯）：解释 `display: flow-root` 的作用？

**专家级回答：**
在过去，我们常用 `overflow: hidden` 或伪元素清除浮动（clearfix），但这有副作用（如溢出内容被裁剪）。`display: flow-root` 是 CSS 新增的属性，它唯一的副作用就是**创建一个新的无副作用的 BFC**。它是现代 CSS 中清除浮动和防止 margin 折叠的最干净方案。

---

## 第二章：现代布局：Flex 与 Grid

### 2.1 Flex 布局核心机制

#### 📘 深度讲解

Flex 布局分为容器属性和项目属性。

**容器属性：**
- `flex-direction`: 主轴方向 (row/column)
- `flex-wrap`: 换行规则 (nowrap/wrap)
- `justify-content`: 主轴对齐方式
- `align-items`: 交叉轴对齐方式 (单行)
- `align-content`: 交叉轴多行对齐

**项目属性：**
- `order`: 排列顺序，越小越靠前
- `flex-grow`: 放大比例，默认 0
- `flex-shrink`: 缩小比例，默认 1
- `flex-basis`: 分配多余空间之前，项目占据的主轴空间，默认 auto

#### 💡 大厂面试真题（美团）：详细解释 `flex: 1` 代表什么？`flex: auto` 呢？

**专家级回答：**
`flex` 是 `flex-grow`, `flex-shrink`, `flex-basis` 的简写。
- `flex: 1` 等同于 `flex: 1 1 0%`。意味着项目可以放大，可以缩小，并且初始基准尺寸为 0。这会让所有设置了 `flex: 1` 的项目均分容器空间，无视自身内容宽度。
- `flex: auto` 等同于 `flex: 1 1 auto`。项目可以放大/缩小，但初始基准尺寸由自身内容决定。内容多的项会占据更多空间。
- `flex: none` 等同于 `flex: 0 0 auto`。项目不能放大，不能缩小，保持自身原始大小。

### 2.2 Grid 布局核心

Grid 是真正的二维布局系统。

```css
.container {
  display: grid;
  /* 定义三列，分别是固定宽度、自适应内容、占据剩余全部空间 */
  grid-template-columns: 100px auto 1fr;
  /* 响应式网格魔法：自动填充列，每列最小 200px，最大均分 */
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}
```

#### 🚩 面试考点
- **`auto-fit` vs `auto-fill`**：当容器空间有富余且项目不够填满一行时，`auto-fill` 会留出空白网格，而 `auto-fit` 会将现有项目拉伸以填满整个空间。

---

## 第三章：定位与层叠上下文 (Stacking Context)

### 3.1 position 各值详解

- `static`: 默认值，在正常文档流中。
- `relative`: 相对定位，相对于其正常位置偏移，**不脱离文档流**。
- `absolute`: 绝对定位，相对于最近的**非 static 祖先元素**定位，**脱离文档流**。
- `fixed`: 固定定位，相对于浏览器视口（Viewport）定位，脱离文档流。
- `sticky`: 粘性定位，相对定位和固定定位的结合体，基于用户的滚动位置切换。

#### 💡 大厂面试真题（阿里巴巴）：什么情况下 fixed 定位会失效（不再相对于视口定位）？

**专家级回答：**
当 `position: fixed` 元素的任何祖先元素的以下属性不为默认值时，fixed 定位会退化为 absolute 定位（相对于该祖先元素定位）：
1. `transform` 不为 `none`
2. `perspective` 不为 `none`
3. `filter` / `backdrop-filter` 不为 `none`
4. `will-change` 设置了上述属性
这是因为这些属性会创建一个新的**包含块（Containing Block）**和**层叠上下文**。

### 3.2 z-index 与层叠上下文

**什么是层叠上下文？**
它是 HTML 元素的一个三维概念。在 z 轴上，元素会按照特定的优先级进行渲染。

**创建层叠上下文的条件：**
1. 根元素 `<html>`
2. `position: absolute/relative` 且 `z-index` 不为 `auto`
3. `position: fixed/sticky`
4. `flex` 或 `grid` 的子元素，且 `z-index` 不为 `auto`
5. `opacity` 小于 1
6. `transform`, `filter`, `perspective` 等属性

**层叠顺序 (Stacking Order) 从下到上：**
背景和边框 -> 负 z-index -> 块级盒模型 -> 浮动元素 -> 行内元素 -> z-index: 0 / auto -> 正 z-index。

---

## 第四章：CSS 动画与硬件加速

### 4.1 transition vs animation

- **transition (过渡)**：需要事件触发（如 `:hover`），只能定义开始和结束状态。
- **animation (动画)**：配合 `@keyframes`，可以不需要触发自动运行，能定义多个关键帧，控制循环次数 (`iteration-count`)、播放方向 (`direction`)。

### 4.2 硬件加速与性能优化

#### 💡 大厂面试真题（快手）：为什么在做动画时推荐使用 transform 和 opacity，而不是 width/height/left/top？

**专家级回答：**
浏览器渲染页面的流程通常是：**JS/CSS -> 计算样式 -> 布局 (Layout/重排) -> 绘制 (Paint/重绘) -> 合成 (Composite)**。

- 修改 `width/height/left/top` 会触发**重排 (Layout)**，进而触发重绘，最后合成。这会在主线程上执行，非常消耗性能，容易导致掉帧（卡顿）。
- 修改 `transform` 和 `opacity`，当元素被提升为独立的**合成层 (Compositing Layer)** 时，这些动画会直接交给 GPU 在**合成阶段**处理，跳过布局和绘制阶段。主线程不会被阻塞，动画极其流畅。

**如何触发 GPU 硬件加速 (创建独立的合成层)？**
1. 使用 `transform: translate3d(0, 0, 0)` 或 `translateZ(0)`
2. 设置 `will-change: transform, opacity`
3. `<video>`, `<canvas>`, `<iframe>` 元素

---

## 第五章：CSS 架构与工程化

### 5.1 样式冲突解决方案

#### 📘 深度讲解

随着前端项目的庞大，CSS 全局污染是一个大问题。演进过程：
1. **命名约定**：BEM 规范 (`block__element--modifier`)。纯靠人为约束。
2. **CSS Modules**：构建工具将类名编译为唯一哈希值（如 `.Button_hash123`），实现局部作用域。
3. **CSS-in-JS**：(如 styled-components, emotion)，将 CSS 写在 JS 中，完全组件化，可以利用 JS 变量，但运行时有性能开销。
4. **原子化 CSS**：(如 Tailwind CSS)，提供大量预定义的工具类 (`flex`, `text-center`, `p-4`)，零运行时，CSS 体积极小。

### 5.2 CSS 新特性前瞻

- **Container Queries (容器查询 `@container`)**：比媒体查询更细粒度，组件可以根据其**父容器**的宽度来响应式调整自身样式，而不是整个屏幕视口。
- **Cascade Layers (`@layer`)**：用于控制 CSS 声明的优先级。不管加载顺序如何，底层 Layer 的样式总会被高层 Layer 的样式覆盖，极大解决了第三方库样式覆盖难的问题。
- **`:has()` 伪类**：CSS 历史上第一个**父选择器**。例如 `div:has(> img)` 可以选中内部包含 img 的 div。
- **CSS Variables 主题切换**：
```css
:root {
  --bg-color: #ffffff;
  --text-color: #333333;
}
[data-theme='dark'] {
  --bg-color: #1a1a1a;
  --text-color: #ffffff;
}
body {
  background-color: var(--bg-color);
  color: var(--text-color);
  transition: all 0.3s;
}
```
