/**
 * Lesson 6: Buffer 与 Stream 底层原理深度探索
 * 
 * 1. Buffer 的内存分配 (Pool 机制)
 * 2. alloc vs allocUnsafe 的安全性与性能
 * 3. 堆外内存 (External Memory) 的观察
 */

const { Buffer } = require('buffer');

console.log('--- 1. Buffer 内存分配机制 ---');

// Node.js 会预先申请 8KB 的池子 (Buffer.poolSize = 8192)
// 小于 4KB 的 Buffer 会从池子里切分，大于的则独立申请
const b1 = Buffer.alloc(10);
const b2 = Buffer.alloc(10);
console.log('b1 内存地址范围:', b1.buffer.byteLength, 'bytes');
console.log('b1 与 b2 是否共享同一个 ArrayBuffer?', b1.buffer === b2.buffer);

const b3 = Buffer.alloc(10000); // 大于 8KB
console.log('b3 是否独立申请 ArrayBuffer?', b3.buffer !== b1.buffer);

console.log('\n--- 2. alloc vs allocUnsafe ---');

// alloc 会初始化内存 (置零)，安全但慢
const safeBuf = Buffer.alloc(20);
console.log('safeBuf (已置零):', safeBuf);

// allocUnsafe 不会初始化内存，极快，但可能包含旧的敏感数据
const unsafeBuf = Buffer.allocUnsafe(20);
console.log('unsafeBuf (可能包含脏数据):', unsafeBuf);

console.log('\n--- 3. 堆外内存观察 ---');

function printExternalMemory() {
    const memory = process.memoryUsage();
    console.log(`HeapUsed: ${(memory.heapUsed / 1024 / 1024).toFixed(2)} MB | External: ${(memory.external / 1024 / 1024).toFixed(2)} MB`);
}

printExternalMemory();
console.log('正在分配 50MB 堆外内存 (Buffer)...');
const bigBuffer = Buffer.alloc(50 * 1024 * 1024);
printExternalMemory();

console.log('\n--- 思考题 ---');
console.log('1. 为什么 Buffer 不在 V8 堆内存里分配？');
console.log('2. 什么是 Backpressure (背压)？它是如何保护服务器不被撑爆的？');
