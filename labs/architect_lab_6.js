/**
 * Lesson 7: 手写 Promise A+ 规范
 * 
 * 任务：实现一个符合 Promise A+ 规范的 MyPromise 类。
 * 
 * 核心要求：
 * 1. 三个状态：PENDING, FULFILLED, REJECTED
 * 2. then 方法：支持链式调用
 * 3. 异步处理：处理 resolve/reject 在异步任务中的情况
 * 4. 值的穿透：then() 的参数如果不是函数，应被忽略
 */

const PENDING = 'PENDING';
const FULFILLED = 'FULFILLED';
const REJECTED = 'REJECTED';

class MyPromise {
    constructor(executor) {
        this.status = PENDING;
        this.value = undefined;
        this.reason = undefined;
        
        // 存放成功的回调
        this.onResolvedCallbacks = [];
        // 存放失败的回调
        this.onRejectedCallbacks = [];

        const resolve = (value) => {
            if (this.status === PENDING) {
                this.status = FULFILLED;
                this.value = value;
                // TODO: 执行成功回调
                this.onResolvedCallbacks.forEach(fn => fn(this.value));
            }
        };

        const reject = (reason) => {
            if (this.status === PENDING) {
                this.status = REJECTED;
                this.reason = reason;
                // TODO: 执行失败回调
                this.onRejectedCallbacks.forEach(fn => fn(this.reason));
            }
        };

        try {
            executor(resolve, reject);
        } catch (e) {
            reject(e);
        }
    }

    then(onFulfilled, onRejected) {
        onFulfilled = typeof onFulfilled === 'function' ? onFulfilled : v => v;
        onRejected = typeof onRejected === 'function' ? onRejected : e => { throw e };

        const promise2 = new MyPromise((resolve, reject) => {
            
            const fulfilledMicrotask = () => {
                queueMicrotask(() => {
                    try {
                        const x = onFulfilled(this.value);
                        // 【资深专家进阶】：处理 resolvePromise
                        resolvePromise(promise2, x, resolve, reject);
                    } catch (e) {
                        reject(e);
                    }
                });
            };

            const rejectedMicrotask = () => {
                queueMicrotask(() => {
                    try {
                        const x = onRejected(this.reason);
                        resolvePromise(promise2, x, resolve, reject);
                    } catch (e) {
                        reject(e);
                    }
                });
            };

            if (this.status === FULFILLED) fulfilledMicrotask();
            if (this.status === REJECTED) rejectedMicrotask();
            if (this.status === PENDING) {
                this.onResolvedCallbacks.push(fulfilledMicrotask);
                this.onRejectedCallbacks.push(rejectedMicrotask);
            }
        });

        return promise2;
    }
}

/**
 * 【核心】Promise Resolution Procedure
 * 解析 x 的类型，决定 promise2 的状态
 */
function resolvePromise(promise2, x, resolve, reject) {
    // 1. 防止循环引用
    if (promise2 === x) {
        return reject(new TypeError('Chaining cycle detected for promise'));
    }

    // 2. 如果 x 是 Promise，则递归解析
    if (x instanceof MyPromise) {
        x.then(
            y => resolvePromise(promise2, y, resolve, reject),
            r => reject(r)
        );
    } else if (x !== null && (typeof x === 'object' || typeof x === 'function')) {
        // 3. 处理 Thenable 对象（大厂加分项）
        let called = false;
        try {
            let then = x.then;
            if (typeof then === 'function') {
                then.call(x, y => {
                    if (called) return;
                    called = true;
                    resolvePromise(promise2, y, resolve, reject);
                }, r => {
                    if (called) return;
                    called = true;
                    reject(r);
                });
            } else {
                resolve(x);
            }
        } catch (e) {
            if (called) return;
            called = true;
            reject(e);
        }
    } else {
        // 4. 普通值，直接 resolve
        resolve(x);
    }
}

// --- 测试代码 ---
console.log('--- 实验开始：测试 MyPromise ---');

const p = new MyPromise((resolve, reject) => {
    setTimeout(() => {
        resolve('First');
    }, 100);
});

p.then(data => {
    console.log('Step 1:', data);
    // 返回一个 Promise
    return new MyPromise((resolve) => {
        setTimeout(() => resolve('Second (from nested Promise)'), 100);
    });
})
.then(data => {
    console.log('Step 2:', data); // 这里目前会打印 MyPromise 对象，而不是字符串
});

console.log('同步代码执行完毕');
