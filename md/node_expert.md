# Node.js 专家级开发指南 (P7+/T7)

这是一份专为 Node.js 资深开发者准备的进阶指南。我们将深入探讨 Node.js 的底层架构、Libuv 事件循环、高性能 I/O 处理以及生产环境下的调优实践。

---

## 第一章：核心架构与事件循环 (Event Loop)

### 1.1 Node.js 的多层架构
Node.js 并不是一个单纯的 JS 运行环境，而是一个高度复杂的系统：
-   **V8 引擎**：负责解析和执行 JS 代码。
-   **Libuv**：用 C 语言实现的异步 I/O 库，负责事件循环、线程池、文件系统、网络等。
-   **Node.js Bindings**：将底层的 C++ 接口封装并暴露给 JS 层。
-   **内置模块**：fs, http, path 等。

### 1.2 Libuv 事件循环的六个阶段
Node.js 的事件循环与浏览器截然不同，它分为六个主要阶段：
1.  **timers**：执行 `setTimeout` 和 `setInterval` 的回调。
2.  **pending callbacks**：执行某些系统操作（如 TCP 错误类型）的回调。
3.  **idle, prepare**：仅系统内部使用。
4.  **poll**：检索新的 I/O 事件；执行 I/O 相关的回调（几乎所有回调，除了 close、timers、check）。
5.  **check**：执行 `setImmediate` 的回调。
6.  **close callbacks**：执行一些关闭资源的回调，如 `socket.on('close', ...)`。

**关键点：`process.nextTick` 与 `Promise`**
它们不属于 Libuv 的任何阶段，而是属于 **Microtasks Queue**。在每个阶段切换的间隙，Node.js 都会清空微任务队列，且 `nextTick` 的优先级高于 `Promise`。

#### 💡 大厂面试真题 (字节跳动/腾讯)
**Q1: setImmediate 和 setTimeout(fn, 0) 谁快？**

**专家级回答**：
这取决于执行环境：
1.  **在主模块（Main Module）中执行**：两者顺序是不确定的。因为 `setTimeout(fn, 0)` 实际是 `setTimeout(fn, 1)`，如果主线程耗时极短，进入事件循环时计时器还没到 1ms，则 `setImmediate` 先执行；反之则 `setTimeout` 先执行。
2.  **在 I/O 回调中执行**：`setImmediate` 永远快于 `setTimeout`。因为 I/O 回调在 `poll` 阶段执行，完成后直接进入 `check` 阶段（执行 `setImmediate`），而 `timers` 阶段（执行 `setTimeout`）需要等到下一轮循环。

---

## 第二章：高性能 I/O——Buffer 与 Stream

### 2.1 Buffer：操作二进制的利器
JS 传统的字符串处理是基于 UTF-16 的，对于图片、视频等二进制数据极不友好。`Buffer` 是 Node.js 在 V8 堆外申请的一块固定内存，直接操作字节。
-   **性能优势**：在网络传输和文件读写中，直接使用 Buffer 可以减少 V8 字符串转换的开销。
-   **内存分配**：Node.js 采用了 **Slab 分配机制**，通过 `Buffer.allocUnsafe` 预申请大块内存来提高小对象分配效率。

### 2.2 Stream：处理大数据的核心
流（Stream）是 Node.js 处理海量数据的唯一正确方式。它的本质是 **将数据拆分成小块（Chunks）顺序处理**，避免一次性将大文件读入内存。
-   **四种类型**：Readable（读）、Writable（写）、Duplex（双向）、Transform（转换）。
-   **背压 (Backpressure) 机制**：当写入速度慢于读取速度时，Writable 流会返回 `false` 告知 Readable 流暂停。这是防止 Node.js 进程内存爆满的关键。

#### 💡 手写代码：实现一个简单的流拷贝

```javascript
const fs = require('fs');

function copyBigFile(src, dest) {
  const readStream = fs.createReadStream(src);
  const writeStream = fs.createWriteStream(dest);

  readStream.pipe(writeStream);

  readStream.on('error', (err) => console.error('Read Error:', err));
  writeStream.on('error', (err) => console.error('Write Error:', err));
  writeStream.on('finish', () => console.log('Copy Finished!'));
}
```

---

## 第三章：多进程与集群 (Multi-process)

### 3.1 Node.js 真的只能用单线程吗？
Node.js 确实在单个线程中执行 JS，但它的底层 Libuv 维护着一个 **线程池 (Thread Pool)**（默认 4 个），用于处理耗时的文件 I/O、加密（crypto）、压缩（zlib）等。

### 3.2 Child Process vs Cluster vs Worker Threads
1.  **Child Process**：通过 `spawn/fork` 创建完全隔离的进程，适合执行外部脚本。
2.  **Cluster**：Node.js 内置的负载均衡模块。通过主进程监听端口，并将连接分发给多个子进程（Workers），充分利用多核 CPU。
3.  **Worker Threads**：在 **同一个进程** 内创建多个线程。它们共享内存（通过 `SharedArrayBuffer`），适合处理计算密集型任务（如图像处理、大数据运算），而不会有进程切换的开销。

#### 💡 大厂面试真题 (阿里/美团)
**Q1: Cluster 模式下，多个进程如何监听同一个端口？**

**专家级回答**：
在 Cluster 模式下，并不是所有进程都去 `listen` 端口。
-   **主进程 (Master)** 负责监听端口。
-   当有连接进来时，主进程根据负载均衡算法（如 Round Robin）通过 IPC（进程间通信）将 **Socket 句柄** 传递给子进程。
-   子进程接收到句柄后进行处理。这样就避开了多个进程抢夺同一个文件描述符导致的冲突。

---

## 第四章：内存管理与性能调优

### 4.1 V8 内存分代模型 (复习回顾)
Node.js 默认限制了 V8 的内存使用（64 位约 1.4G）。
-   **新生代**：存放存活时间短的对象，Scavenge 算法。
-   **老生代**：存放存活时间长的对象，Mark-Sweep & Mark-Compact。

### 4.2 内存泄漏排查
Node.js 内存泄漏比前端更致命，因为它会导致服务端进程崩溃并影响所有用户。
-   **排查工具**：`node --inspect`、Chrome DevTools、`heapdump` 模块。
-   **关键指标**：RSS（常驻内存）、HeapUsed（已用堆内存）。

### 4.3 性能调优实战
1.  **减少同步代码**：主线程上的同步操作（如 `fs.readFileSync`）会阻塞事件循环，这是性能杀手。
2.  **合理使用缓存**：使用 Redis 替代内存缓存，防止进程内存过大。
3.  **异步并发限制**：防止海量并发请求打挂后端服务（参考算法篇的 `asyncPool`）。
