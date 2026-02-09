const fs = require('fs');
const crypto = require('crypto');

const start = Date.now();

// 1. 同步任务 (主线程)
console.log('1. [Main Thread] 开始同步任务');

// 2. 异步 I/O 任务 (Libuv 线程池)
fs.readFile(__filename, () => {
    console.log(`2. [Libuv Thread] 文件读取完成: ${Date.now() - start}ms`);
});

// 3. 异步计算任务 (Libuv 线程池)
crypto.pbkdf2('password', 'salt', 100000, 64, 'sha512', () => {
    console.log(`3. [Libuv Thread] 加密计算完成: ${Date.now() - start}ms`);
});

// 4. 定时器任务 (Libuv 事件循环)
setTimeout(() => {
    console.log(`4. [Event Loop] Timer 到期: ${Date.now() - start}ms`);
}, 10);

console.log('5. [Main Thread] 同步任务结束');
