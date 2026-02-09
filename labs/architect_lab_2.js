/**
 * Lesson 1.2: 事件循环阶段全拆解与 Microtask 陷阱
 * 
 * 任务：
 * 预测以下代码在 Node.js 12+ 版本中的输出顺序。
 * 注意：Node.js 11 之后，事件循环在处理宏任务之间的微任务逻辑有所变化（与浏览器趋同）。
 */

console.log('1. [Sync] Script Start');

setTimeout(() => {
    console.log('2. [Timer] setTimeout 1');
    Promise.resolve().then(() => console.log('3. [Microtask] Promise in setTimeout 1'));
    process.nextTick(() => console.log('4. [Microtask] nextTick in setTimeout 1'));
}, 0);

setTimeout(() => {
    console.log('5. [Timer] setTimeout 2');
}, 0);

setImmediate(() => {
    console.log('6. [Check] setImmediate');
});

process.nextTick(() => {
    console.log('7. [Microtask] process.nextTick 1');
});

Promise.resolve().then(() => {
    console.log('8. [Microtask] Promise.then 1');
});

console.log('9. [Sync] Script End');

/**
 * 💡 提示：
 * - 记住你说的：process.nextTick 优先级最高。
 * - 观察在 setTimeout 回调内部，微任务是如何执行的。
 */
