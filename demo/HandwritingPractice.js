/**
 * 大厂 1面/2面 高频手写题练习
 * 建议练习次数：3次以上，直到能盲写。
 */

// --- 1. 异步并发控制 (asyncPool) ---
// 场景：有 100 个请求，但浏览器限制同时只能发 5 个，如何实现？
async function asyncPool(limit, array, iteratorFn) {
  const ret = []; // 存储所有异步任务
  const executing = []; // 存储正在执行的任务
  for (const item of array) {
    const p = Promise.resolve().then(() => iteratorFn(item));
    ret.push(p);

    if (limit <= array.length) {
      const e = p.then(() => executing.splice(executing.indexOf(e), 1));
      executing.push(e);
      if (executing.length >= limit) {
        await Promise.race(executing); // 等待最快的一个完成
      }
    }
  }
  return Promise.all(ret);
}

// --- 2. 深拷贝 (处理循环引用) ---
function deepClone(obj, map = new WeakMap()) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (map.has(obj)) return map.get(obj);

  const target = Array.isArray(obj) ? [] : {};
  map.set(obj, target);

  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      target[key] = deepClone(obj[key], map);
    }
  }
  return target;
}

// --- 3. 防抖 (Debounce) 与 节流 (Throttle) ---
function debounce(fn, delay) {
  let timer = null;
  return function(...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

function throttle(fn, interval) {
  let last = 0;
  return function(...args) {
    const now = Date.now();
    if (now - last > interval) {
      last = now;
      fn.apply(this, args);
    }
  };
}

// --- 4. 发布订阅模式 (EventEmitter) ---
class EventEmitter {
  constructor() {
    this.events = {};
  }
  on(name, cb) {
    if (!this.events[name]) this.events[name] = [];
    this.events[name].push(cb);
  }
  emit(name, ...args) {
    if (this.events[name]) {
      this.events[name].forEach(cb => cb(...args));
    }
  }
  off(name, cb) {
    if (this.events[name]) {
      this.events[name] = this.events[name].filter(f => f !== cb);
    }
  }
}

// --- 测试示例 ---
const sleep = (ms) => new Promise(resolve => setTimeout(() => resolve(ms), ms));
// asyncPool(2, [1000, 500, 300, 200], sleep).then(res => console.log('AsyncPool Result:', res));
