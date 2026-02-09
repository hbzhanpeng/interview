import { useContext, useSyncExternalStore, useEffect, useState, useRef } from 'react';
import jsonLogic from 'json-logic-js';
import { StoreContext } from '../StoreContext';

export interface UseFastFieldProps {
  name: string;
  logic?: any;
  asyncLogic?: (values: any) => Promise<any>;
}

export function useFastField({ name, logic, asyncLogic }: UseFastFieldProps) {
  const store = useContext(StoreContext);
  const [isLoading, setIsLoading] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  if (!store) {
    throw new Error('useFastField must be used within a StoreContext.Provider');
  }

  // 1. 自动注册与注销
  useEffect(() => {
    return () => store.depEngine.unregister(name);
  }, [name, store]);

  // 2. 订阅值变化
  const value = useSyncExternalStore(
    (onStoreChange) =>
      store.subscribe((changedPath: string) => {
        if (changedPath === name) {
          onStoreChange();
        }
      }),
    () => store.getFieldValue(name)
  );

  // 3. 处理异步联动逻辑
  useEffect(() => {
    if (!asyncLogic) return;

    // 订阅相关依赖的变化（通过逻辑中访问的变量）
    // 注意：这里我们简单地订阅 store 的所有变化，但只在依赖项变动时触发
    const unsubscribe = store.subscribe(async () => {
      // 获取当前受影响的所有路径，看是否有自己
      // 或者更简单：如果异步逻辑依赖的值变了，就触发
      // 这里为了演示，我们先假设它依赖于 store 的整体状态
      
      // 解决竞态：取消上一次请求
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      try {
        setIsLoading(true);
        const result = await asyncLogic(store.getSnapshot());
        if (!abortControllerRef.current.signal.aborted) {
          store.setFieldValue(name, result);
        }
      } catch (e) {
        console.error('Async logic error:', e);
      } finally {
        if (!abortControllerRef.current.signal.aborted) {
          setIsLoading(false);
        }
      }
    });

    return () => {
      unsubscribe();
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [name, asyncLogic, store]);

  // 4. 订阅可见性变化 (Getter-based Tracking)
  const isVisible = useSyncExternalStore(
    (onStoreChange) =>
      store.subscribe((changedPath: string) => {
        // 通过 DAG 引擎判断当前字段是否受变动路径影响
        const affectedPaths = store.depEngine.getAffectedPaths(changedPath);
        if (affectedPaths.includes(name) || changedPath === name) {
          onStoreChange();
        }
      }),
    () => {
      if (!logic) return true;
      try {
        // 核心：开启追踪 -> 执行逻辑 (通过 Proxy 触发 Getter) -> 停止追踪
        store.depEngine.startTracking(name);
        const result = !!jsonLogic.apply(logic, store.getTrackableState());
        store.depEngine.stopTracking();
        return result;
      } catch (e) {
        console.error(`Logic evaluation error for ${name}:`, e);
        store.depEngine.stopTracking();
        return true;
      }
    }
  );

  // 5. 订阅错误信息变化
  const error = useSyncExternalStore(
    (onStoreChange) =>
      store.subscribe((changedPath: string) => {
        if (changedPath === `error:${name}`) {
          onStoreChange();
        }
      }),
    () => store.getFieldError(name)
  );

  // 6. 订阅触碰状态变化
  const isTouched = useSyncExternalStore(
    (onStoreChange) =>
      store.subscribe((changedPath: string) => {
        if (changedPath === `touched:${name}`) {
          onStoreChange();
        }
      }),
    () => store.getFieldTouched(name)
  );

  return {
    value,
    isVisible,
    error,
    isTouched,
    isLoading, // 导出加载状态
    setValue: (val: any) => {
      store.setFieldValue(name, val);
      // 模拟校验逻辑：如果值为空则报错
      if (!val) {
        store.setFieldError(name, '该字段不能为空');
      } else {
        store.setFieldError(name, '');
      }
    },
    setTouched: (touched: boolean) => store.setFieldTouched(name, touched),
    store
  };
}
