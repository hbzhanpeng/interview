import { DependencyEngine } from './DependencyEngine';
import { scheduler } from './TaskScheduler';

type Listener = (path: string) => void;

export class PathStore {
  private state: any;
  private errors: Record<string, string> = {};
  private touched: Record<string, boolean> = {};
  private listeners: Set<Listener>;
  public depEngine: DependencyEngine;
  private pendingUpdates: Set<string> = new Set();
  private isFlushScheduled = false;

  constructor(initialValues: any) {
    this.state = initialValues;
    this.listeners = new Set();
    this.depEngine = new DependencyEngine();
  }

  /**
   * 批量通知订阅者
   */
  private scheduleUpdate(path: string) {
    this.pendingUpdates.add(path);
    
    if (!this.isFlushScheduled) {
      this.isFlushScheduled = true;
      scheduler.scheduleTask(() => this.flushUpdates());
    }
  }

  private flushUpdates() {
    const updates = Array.from(this.pendingUpdates);
    this.pendingUpdates.clear();
    this.isFlushScheduled = false;

    // 批量执行通知
    updates.forEach(path => {
      this.listeners.forEach(l => l(path));
    });
  }

  getFieldValue = (path: string) => {
    // 动态依赖收集的关键：在读取值时记录访问
    this.depEngine.recordAccess(path);
    
    return path.split('.').reduce((obj, key) => {
      return obj && obj[key]
    }, this.state);
  };

  /**
   * 创建一个用于 JsonLogic 的代理对象，支持深层路径追踪
   */
  getTrackableState = () => {
    const createProxy = (target: any, path: string = ''): any => {
      if (typeof target !== 'object' || target === null) {
        return target;
      }

      return new Proxy(target, {
        get: (obj, prop) => {
          if (typeof prop === 'symbol') return obj[prop];
          
          const newPath = path ? `${path}.${prop}` : prop;
          
          // 如果访问的是一个基本类型，或者是对象本身，我们记录这个路径的访问
          // 对于 JsonLogic 来说，它通常访问 var("a.b.c")
          this.depEngine.recordAccess(newPath);

          const value = obj[prop];
          return createProxy(value, newPath);
        }
      });
    };

    return createProxy(this.state);
  };

  getFieldError = (path: string) => {
    return this.errors[path] || '';
  };

  getFieldTouched = (path: string) => {
    return !!this.touched[path];
  };

  /**
   * 设置字段值，并触发依赖传播
   */
  setFieldValue = (path: string, value: any) => {
    const newState = JSON.parse(JSON.stringify(this.state));
    const keys = path.split('.');
    const lastKey = keys.pop()!;
    const target = keys.reduce((obj, key) => obj[key], newState);
    
    // 如果值没变，不触发更新
    if (target[lastKey] === value) return;

    target[lastKey] = value;
    this.state = newState;

    // 1. 调度通知直接改变的路径
    this.scheduleUpdate(path);

    // 2. 通过 DAG 引擎计算所有受影响的下游路径 (依赖传播)
    const affectedPaths = this.depEngine.getAffectedPaths(path);
    affectedPaths.forEach(affectedPath => {
      this.scheduleUpdate(affectedPath);
    });
  };

  setFieldError = (path: string, error: string) => {
    if (this.errors[path] === error) return;
    this.errors[path] = error;
    this.scheduleUpdate(`error:${path}`);
  };

  setFieldTouched = (path: string, isTouched: boolean) => {
    if (this.touched[path] === isTouched) return;
    this.touched[path] = isTouched;
    this.scheduleUpdate(`touched:${path}`);
  };

  getSnapshot = () => this.state;

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
}
