# 构建工具深度原理 (Build Tools Expert)

面向前端高阶面试，深入理解从 Webpack 到 Vite 的构建架构演进、核心机制及性能优化手段。

---

## 第一章：构建工具演进史

### 1.1 从 Task Runner 到 Module Bundler

- **Task Runner (任务运行器)：Grunt / Gulp**
  - **痛点**：只是基于文件流（Stream）执行预设的任务（如编译 LESS、压缩 JS），没有“模块依赖图 (Dependency Graph)”的概念。每个任务相互独立。
- **Module Bundler (模块打包器)：Webpack / Rollup**
  - **核心优势**：从一个或多个入口（Entry）出发，通过 AST 分析 `import`/`require`，生成一棵依赖图，然后将所有文件打包成少数几个 Bundle。解决了复杂的模块依赖和作用域问题。
- **Native ESM & Pre-bundler (原生 ESM 驱动)：Vite / esbuild**
  - **痛点**：Webpack 随着项目变大，依赖图构建越来越慢（O(N) 甚至更差），冷启动和热更新耗时急剧上升。
  - **核心优势**：利用现代浏览器原生支持 ESM，在开发阶段跳过全量 Bundle 环节，实现 O(1) 的超快冷启动。借助 Go/Rust 等底层语言编写的工具（如 esbuild、SWC），突破 Node.js 性能瓶颈。

---

## 第二章：Webpack 核心原理

### 2.1 Webpack 构建流程

#### 📘 深度讲解

Webpack 的核心生命周期可以概括为四大阶段（Init -> Make -> Seal -> Emit）：

1. **初始化 (Init)**
   - 从配置文件 (`webpack.config.js`) 和 Shell 参数中合并参数。
   - 实例化 `Compiler` 对象，挂载所有配置的 Plugins，执行 `compiler.run()`。
2. **编译阶段 (Make)**
   - `Compiler` 调用 `Compilation`，从配置的 `entry` 开始解析。
   - 调用配置的 `Loader` 将非 JS 文件（如 CSS/TS/Vue）翻译成 JS 文本。
   - 使用 `Acorn` 将 JS 文本解析为 AST（抽象语法树）。
   - 遍历 AST，找出所有的模块依赖（`import`/`require`），并将它们递归加入模块队列，构建出 **依赖图 (Dependency Graph)**。
3. **生成阶段 (Seal)**
   - 依赖图构建完毕，Webpack 根据 `entry` 和动态导入语句 (`import()`) 将模块分组装配成一个或多个 **Chunk**。
   - 将 Chunk 转换为可以在浏览器中运行的代码（生成带有 `__webpack_require__` 函数的代码块）。
4. **输出阶段 (Emit)**
   - 根据配置确定输出的路径和文件名，把最后的文件内容写入文件系统。

#### 💡 大厂面试真题（字节跳动）：详细解释 Compiler 和 Compilation 的区别。

**专家级回答：**
- **Compiler**：可以理解为 Webpack 的大脑，代表了整个 Webpack 从启动到退出的**完整生命周期**。它只在启动时实例化一次，包含了全局的配置选项（options）、loaders、plugins 环境。
- **Compilation**：代表的是**一次单独的编译过程**（即构建依赖图、生成 chunk 的过程）。在开发模式下（watch 开启），每当文件发生变化，就会创建一个**新的 Compilation 对象**，从而进行一次增量编译。它包含了当前这次编译的模块信息（modules）、提取出的代码块（chunks）和产出资源（assets）。

### 2.2 Loader 的洋葱模型与手写

Loader 的本质是函数，它接收源文件内容，返回转换后的结果（或交给下一个 Loader 处理）。

```javascript
// 手写一个最简易的 babel-loader
const babel = require('@babel/core');
const loaderUtils = require('loader-utils');

module.exports = function (source) {
  // 1. 获取 loader 配置选项
  const options = loaderUtils.getOptions(this) || {};
  
  // 2. 告诉 webpack 这个 loader 是异步的
  const callback = this.async();
  
  // 3. 调用 babel 转换源码
  babel.transformAsync(source, options).then(({ code, map }) => {
    // 参数：err, result, sourceMap, meta
    callback(null, code, map);
  }).catch((err) => {
    callback(err);
  });
};
```

**Loader 的执行顺序（洋葱模型）**：
在 Webpack 中，如果有多个 Loader 链式调用（如 `['style-loader', 'css-loader', 'less-loader']`），执行顺序是：
1. **Pitch 阶段**：从左到右执行每个 loader 上的 `pitch` 方法（`style -> css -> less`）。如果在 pitch 中返回了内容，会直接掉头。
2. **Normal 阶段**：从右到左执行 loader 的主体函数（`less -> css -> style`）。

### 2.3 Plugin 机制与手写

#### 🚩 面试考点
Plugin 是基于 Tapable 库实现的事件流机制。它是一个具有 `apply` 方法的类，在 Webpack 生命周期的特定钩子（Hooks）上注册回调。

```javascript
// 手写一个简单的 清理构建目录的 Plugin (类似 CleanWebpackPlugin)
const fs = require('fs');
const path = require('path');

class MyCleanPlugin {
  apply(compiler) {
    // 监听 emit 钩子（在输出资源到目录之前触发），它是一个 AsyncSeriesHook
    compiler.hooks.emit.tapAsync('MyCleanPlugin', (compilation, callback) => {
      // 获取输出目录
      const outputPath = compiler.options.output.path;
      
      // 简单模拟清空目录
      if (fs.existsSync(outputPath)) {
        const files = fs.readdirSync(outputPath);
        files.forEach(file => fs.unlinkSync(path.join(outputPath, file)));
      }
      
      console.log('[MyCleanPlugin] Emitting assets, directory cleaned!');
      
      // 必须调用 callback，告诉 webpack 异步操作完成，可以进入下一步
      callback();
    });
  }
}

module.exports = MyCleanPlugin;
```

---

## 第三章：Tree Shaking 深度解析

### 3.1 DCE (Dead Code Elimination) 原理

#### 📘 深度讲解

Tree Shaking 的本质是 DCE，用于消除未被引用的代码以减小包体积。
- 传统 DCE（如 UglifyJS）是通过**运行时**的代码控制流分析，删除 `if (false)` 分支或执行不到的代码。
- Webpack 的 Tree Shaking 是基于 **ESM (ES Modules)** 的静态结构特性实现的。

**为什么必须是 ESM？（CommonJS 不行吗？）**
ESM 的 `import` 和 `export` 是**静态的**（不能放在 if 语句里，不能动态拼接模块名）。这使得 Webpack 在**构建时（编译阶段）**就能确定模块的依赖关系图，从而准确分析出哪些导出（exports）被使用了，哪些没有。
CJS 的 `require()` 是动态的，运行时才会去解析，无法进行静态推断。

#### 💡 大厂面试真题（腾讯）：既然开启了 Tree Shaking，为什么有时候没用到的代码依然被打包进去了？

**专家级回答：**
这是因为**副作用 (Side Effects)**。如果一个模块在被导入时，执行了影响全局的操作（如修改全局变量 `window.a = 1`，或者原型链注入 `Array.prototype.flat = ...`，甚至是写了一个立即执行函数 IIFE），Webpack 就不敢轻易删除它，怕破坏程序逻辑。

**解决方案：**
在被引入库的 `package.json` 中配置 `"sideEffects"` 字段。
- `"sideEffects": false`：明确告诉 Webpack，这个包的所有文件都没有副作用，只要没被用到，随便删。
- `"sideEffects": ["*.css", "*.less"]`：声明只有样式文件有副作用（因为 import 样式文件不赋值，直接生效，属于副作用），需要保留。

---

## 第四章：Vite 原理深度剖析

### 4.1 No-bundle 开发模式

#### 📘 深度讲解

在 Vite 之前，Webpack 每次启动（或热更新）都需要把整个应用的依赖图跑一遍并打包进内存中，导致启动极慢。

Vite 的核心理念是 **“让浏览器接管打包器的工作”**。
1. Vite 启动一个本地的 Koa 开发服务器。
2. 遇到浏览器发出的 `<script type="module" src="/main.js">` 请求时，服务器拦截该请求。
3. 服务器实时将 Vue/SFC、TS 等文件编译为原生 JS 并返回给浏览器（按需编译）。
4. 浏览器解析 JS 中的 `import` 语句，发起新的 HTTP 请求获取后续模块。

因此，Vite 冷启动只需要启动服务器，耗时几乎为 O(1)。

### 4.2 Esbuild 依赖预构建 (Pre-bundling)

#### 💡 大厂面试真题（阿里巴巴）：既然 Vite 是无打包的，为什么首次启动时还要用 esbuild 进行依赖预构建？

**专家级回答：**
Vite 必须进行依赖预构建，主要解决两个核心痛点：
1. **CommonJS / UMD 兼容性**：浏览器原生只支持 ESM（`import/export`），不支持 Node.js 生态中海量的 CJS 模块（如 lodash, react）。预构建会将 CJS 模块转换为 ESM 格式。
2. **减少海量 HTTP 请求**：某些包内部可能有成百上千个小文件相互依赖（例如 `import { debounce } from 'lodash-es'` 会触发几百次网络请求，导致浏览器并发瓶颈卡死）。预构建会将第三方库打包成一个单独的合并模块（如 `lodash-es.js`），只需要一次 HTTP 请求。

由于 esbuild 使用 Go 编写，性能极高，所以这个预构建过程极快。

### 4.3 Vite 的 HMR 与生产环境打包

- **Vite HMR**：只精准作废发生改变的模块，通知浏览器重新请求该模块。不论应用多大，HMR 速度始终是瞬间的。
- **生产打包为什么用 Rollup？** 尽管 esbuild 极快，但在代码分割 (Code Splitting)、旧版浏览器兼容、CSS 处理等生产级特性的支持上，Rollup 更加成熟稳定。

---

## 第五章：微前端与 Module Federation

### 5.1 模块联邦原理 (Module Federation)

#### 📘 深度讲解

Webpack 5 引入的革命性特性。在微前端架构中，它允许**独立的 Webpack 构建**在**运行时**相互加载对方的代码和依赖，而不需要通过 npm 安装。

- **Host (宿主)**：加载其他应用的容器应用。
- **Remote (远程)**：暴露自身模块供别人使用的独立应用。
- **Shared (共享依赖)**：两个应用都用了 `react`，通过联邦可以约定只加载其中一个版本，避免重复打包和状态隔离问题。

```javascript
// Webpack 5 模块联邦配置示例
const ModuleFederationPlugin = require('webpack/lib/container/ModuleFederationPlugin');

module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: 'app1', // 远程应用名称
      filename: 'remoteEntry.js', // 暴露的入口文件
      exposes: {
        './Button': './src/components/Button', // 暴露 Button 组件
      },
      shared: ['react', 'react-dom'] // 声明共享依赖
    })
  ]
};

// Host 应用使用：
// import Button from 'app1/Button';
```
