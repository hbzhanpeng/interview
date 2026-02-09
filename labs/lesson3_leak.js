/**
 * Lesson 5: 实战 - 模拟内存泄漏并生成堆快照 (Heap Snapshot)
 * 
 * 任务：
 * 1. 运行代码，观察内存持续增长。
 * 2. 代码会自动生成两个 .heapsnapshot 文件。
 * 3. 思考：如何在 Chrome DevTools 中对比这两个文件找到泄漏点？
 */

const fs = require('fs');
const v8 = require('v8');

// 模拟一个典型的闭包内存泄漏
const leaks = [];

function createLeak() {
    const largeData = new Array(10000).fill('LeakData');
    
    // 闭包引用了 largeData，且被存入了全局数组 leaks 中，导致无法回收
    return function() {
        return largeData;
    };
}

console.log('--- 实验开始：模拟内存泄漏 ---');

// 1. 记录初始快照
console.log('正在生成初始快照 (baseline.heapsnapshot)...');
const snapshot1 = v8.getHeapSnapshot();
const file1 = fs.createWriteStream('baseline.heapsnapshot');
snapshot1.pipe(file1);

// 2. 模拟一段时间的业务运行，产生泄漏
let count = 0;
const interval = setInterval(() => {
    leaks.push(createLeak());
    count++;
    
    if (count % 10 === 0) {
        console.log(`已执行 ${count} 次分配，当前堆内存: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`);
    }

    if (count >= 50) {
        clearInterval(interval);
        
        // 3. 记录泄漏后的快照
        console.log('\n正在生成泄漏后快照 (leaked.heapsnapshot)...');
        const snapshot2 = v8.getHeapSnapshot();
        const file2 = fs.createWriteStream('leaked.heapsnapshot');
        snapshot2.pipe(file2);

        file2.on('finish', () => {
            console.log('\n--- 实验完成 ---');
            console.log('1. baseline.heapsnapshot 已生成');
            console.log('2. leaked.heapsnapshot 已生成');
            console.log('\n[面试实战技巧]:');
            console.log('在 Chrome 中打开 chrome://inspect -> Memory -> Load');
            console.log('加载这两个文件，选择 leaked.heapsnapshot，下拉菜单选择 "Comparison"（对比）');
            console.log('寻找 "Delta" 为正数且增长明显的对象！');
        });
    }
}, 100);
