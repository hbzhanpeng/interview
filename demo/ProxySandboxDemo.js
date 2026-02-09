/**
 * 模拟微前端代理沙箱 (Proxy Sandbox) 的精简实现
 * 面试时如果能写出这个结构，架构深度直接拉满。
 */

class ProxySandbox {
  constructor(name) {
    this.name = name;
    this.proxy = null;
    this.fakeWindow = {}; // 存放子应用的全局变量
    this.sandboxActive = false;

    const _this = this;
    this.proxy = new Proxy(window, {
      set(target, p, value) {
        if (_this.sandboxActive) {
          _this.fakeWindow[p] = value;
          return true;
        }
        return true;
      },
      get(target, p) {
        if (_this.sandboxActive) {
          // 优先从 fakeWindow 取值，找不到再从原生 window 取
          return p in _this.fakeWindow ? _this.fakeWindow[p] : target[p];
        }
        return target[p];
      }
    });
  }

  active() {
    this.sandboxActive = true;
  }

  inactive() {
    this.sandboxActive = false;
  }
}

// --- 使用示例 ---
const sandbox1 = new ProxySandbox('App1');
const sandbox2 = new ProxySandbox('App2');

sandbox1.active();
sandbox1.proxy.globalVar = 'I am App1';
console.log('App1 active:', window.globalVar); // undefined (原生 window 未受污染)
console.log('App1 fakeWindow:', sandbox1.fakeWindow.globalVar); // 'I am App1'

sandbox1.inactive();
sandbox2.active();
sandbox2.proxy.globalVar = 'I am App2';
console.log('App2 value:', sandbox2.proxy.globalVar); // 'I am App2'
console.log('App1 value (inactive):', sandbox1.proxy.globalVar); // undefined (读的是原生 window)
