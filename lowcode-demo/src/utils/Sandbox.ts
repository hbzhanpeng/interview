/**
 * JSSandbox: 基于 Proxy 的简易 JS 沙箱
 * 核心原理：通过拦截对 window 的操作，实现逻辑隔离
 */
export class JSSandbox {
  private fakeWindow: Record<string, any> = {};
  public proxy: any;
  private active = true;

  constructor() {
    const { fakeWindow } = this;
    
    // 创建代理拦截器
    this.proxy = new Proxy(window, {
      set: (target, p, value) => {
        if (this.active) {
          // 所有的写操作都记录在虚假的 window 上
          fakeWindow[p as string] = value;
          return true;
        }
        return (target as any)[p] = value;
      },
      get: (target, p) => {
        // 优先从沙箱取，取不到再去真实的 window 取
        if (p === 'window' || p === 'self' || p === 'globalThis') {
          return this.proxy;
        }
        return p in fakeWindow ? fakeWindow[p as string] : (target as any)[p];
      },
      has: (target, p) => {
        return p in fakeWindow || p in target;
      }
    });
  }

  /**
   * 在沙箱环境中执行一段代码
   */
  execute(code: string) {
    // 使用 with 改变作用域链，将代码里的 window 强制指向 proxy
    const script = `
      with (proxy) {
        ${code}
      }
    `;
    try {
      const run = new Function('proxy', script);
      run(this.proxy);
    } catch (e) {
      console.error('Sandbox execution error:', e);
    }
  }

  /**
   * 关闭沙箱
   */
  deactivate() {
    this.active = false;
  }

  /**
   * 获取沙箱内部修改的状态
   */
  getSandboxState() {
    return this.fakeWindow;
  }
}
