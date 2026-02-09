/**
 * 【架构师实验：V8 隐藏类与内联缓存性能挑战】
 * 
 * 目标：通过代码验证“对象形状 (Shape)”对执行效率的影响。
 */

const { performance } = require('perf_hooks');

// 1. 定义两个形状一致的对象（属性顺序一致）
function Point(x, y) {
    this.x = x;
    this.y = y;
}

// 2. 定义两个形状不一致的对象（属性顺序不一致，触发隐藏类转换）
function PointInconsistent(x, y) {
    if (x > 0) {
        this.x = x;
        this.y = y;
    } else {
        this.y = y;
        this.x = x;
    }
}

const ITERATIONS = 100000000;

function testConsistent() {
    const points = [];
    for (let i = 0; i < 100; i++) points.push(new Point(i, i));
    
    const start = performance.now();
    let sum = 0;
    for (let i = 0; i < ITERATIONS; i++) {
        const p = points[i % 100];
        sum += p.x + p.y;
    }
    const end = performance.now();
    console.log(`[Consistent] Time: ${(end - start).toFixed(2)}ms`);
}

function testInconsistent() {
    const points = [];
    // 强制制造不同的隐藏类
    for (let i = 0; i < 100; i++) points.push(new PointInconsistent(i % 2 === 0 ? 1 : -1, i));

    const start = performance.now();
    let sum = 0;
    for (let i = 0; i < ITERATIONS; i++) {
        const p = points[i % 100];
        sum += p.x + p.y;
    }
    const end = performance.now();
    console.log(`[Inconsistent] Time: ${(end - start).toFixed(2)}ms`);
}

console.log('--- V8 Performance Lab: Hidden Classes ---');
testConsistent();
testInconsistent();

/**
 * 【专家级思考】
 * 1. 为什么 Consistent 明显快于 Inconsistent？
 * 2. 在大型项目中，为什么要强制使用 TypeScript 或 构造函数来初始化对象？
 */
