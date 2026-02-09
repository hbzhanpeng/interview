/**
 * Lesson 4: V8 内存管理与垃圾回收 (GC)
 * 
 * 任务：观察内存增长并触发手动 GC，理解新生代与老生代的切换。
 * 
 * 运行命令：
 * node --expose-gc labs/lesson2_v8.js
 * (注意：必须加 --expose-gc 才能在代码中调用 global.gc())
 */

function formatMemory(bytes) {
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
}

function printMemory() {
    const usage = process.memoryUsage();
    console.log(`[Memory] HeapUsed: ${formatMemory(usage.heapUsed)} | HeapTotal: ${formatMemory(usage.heapTotal)}`);
}

console.log('--- 初始内存状态 ---');
printMemory();

// 1. 模拟内存分配
let cache = [];
console.log('\n--- 开始分配内存 (每秒增加约 10MB) ---');

let count = 0;
const timer = setInterval(() => {
    // 创建一个大的 Buffer/Array
    const bigData = new Array(1024 * 1024).fill('Expert'); 
    cache.push(bigData);
    count++;

    printMemory();

    if (count === 5) {
        console.log('\n--- 达到阈值，尝试手动触发 GC ---');
        // 释放引用
        cache = null; 
        
        if (global.gc) {
            console.log('正在执行 global.gc()...');
            global.gc(); // 手动触发垃圾回收
        } else {
            console.log('提示：请使用 node --expose-gc 运行此脚本以观察 GC 效果');
        }
        
        printMemory();
        clearInterval(timer);
        console.log('\n--- 实验结束 ---');
        console.log('思考：为什么 GC 后内存没有完全回到初始状态？(提示：V8 的老生代内存布局)');
    }
}, 1000);
