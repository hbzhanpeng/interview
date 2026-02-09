/**
 * Lesson 3: 手写 EventEmitter 源码
 * 
 * 任务：
 * 补全 MyEventEmitter 类，实现 Node.js 核心模块 events 的基本功能。
 * 1. on(event, listener): 订阅事件
 * 2. emit(event, ...args): 发布事件
 * 3. once(event, listener): 只执行一次的订阅
 * 4. off(event, listener): 取消订阅
 */


class MyEventEmitter {
    constructor() {
        this._events = {};
        this.maxListeners = 10; // 资深开发必加：防止内存泄漏
    }

    on(event, listener) {
        if (!this._events[event]) this._events[event] = [];
        
        // 监控监听器数量
        if (this._events[event].length >= this.maxListeners) {
            console.warn(`[Warning] MaxListenersExceededWarning: ${event} 监听器超过 ${this.maxListeners} 个`);
        }
        
        this._events[event].push(listener);
    }

    emit(event, ...args) {
        // 资深开发细节：如果触发 error 且没监听器，Node.js 必须崩溃
        if (event === 'error' && (!this._events.error || this._events.error.length === 0)) {
            throw args[0] instanceof Error ? args[0] : new Error('Unhandled error');
        }

        if (this._events[event]) {
            // 浅拷贝数组执行，防止在执行过程中数组被修改（如 once 场景）
            [...this._events[event]].forEach(fn => fn.apply(this, args));
        }
    }

    once(event, listener) {
        const wrapper = (...args) => {
            listener.apply(this, args);
            this.off(event, wrapper);
        };
        // 核心修正：挂载原始引用，让 off 能找到它
        wrapper.origin = listener; 
        this.on(event, wrapper);
    }

    off(event, listener) {
        if (this._events[event]) {
            this._events[event] = this._events[event].filter(
                l => l !== listener && l.origin !== listener // 同时匹配 wrapper 和原函数
            );
        }
    }
}

// --- 测试代码 (运行 node labs/architect_lab_5.js 验证) ---

const emitter = new MyEventEmitter();

const welcome = (name) => console.log(`Hello, ${name}!`);

emitter.on('greet', welcome);
emitter.on('greet', () => console.log('Welcome to the Lab!'));

console.log('--- 第一次 Emit ---');
emitter.emit('greet', 'Node Expert'); 

emitter.off('greet', welcome);

console.log('\n--- 第二次 Emit (取消 greet 后的结果) ---');
emitter.emit('greet', 'Node Expert');

emitter.once('single', (msg) => console.log(`Once: ${msg}`));

console.log('\n--- Once 测试 ---');
emitter.emit('single', 'First time');
emitter.emit('single', 'Second time'); // 这一行不应该有输出

// --- 进阶挑战测试：off 能否取消 once 的监听？ ---
console.log('\n--- 进阶挑战：off 取消 once 监听 ---');
const secret = () => console.log('This should not appear!');
emitter.once('secret', secret);
emitter.off('secret', secret); // 尝试在触发前取消
emitter.emit('secret'); // 如果 off 成功，这里不应该有输出
