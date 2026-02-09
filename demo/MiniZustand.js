/**
 * 🎯 你的任务：实现一个像 Zustand 一样的 Store 工厂
 */
const createStore = (createState) => {
  let state;
  // 💡 用来存放所有“订阅者”（即那些监听数据变化的函数）
  const listeners = new Set();

  const getState = () => {
    // TODO: 返回当前状态
    return state;
  };

  const setState = (partial) => {
    // TODO: 
    // 1. 更新 state (注意：Zustand 是浅合并，即把新旧状态 merge)
    // 2. 核心：通知所有的 listeners，告诉它们“数据变了，快去更新！”
    state = { ...state, ...partial}
    listeners.forEach(listener => listener(state))
  };

  const subscribe = (listener) => {
    // TODO: 
    // 1. 把 listener 加入到集合中
    // 2. 关键：返回一个“取消订阅”的函数，方便组件销毁时清理
    listeners.add(listener)
    return () => listeners.delete(listener)
  };

  // 初始化 state
  state = typeof createState === 'function' ? createState(setState, getState, store) : createState;

  return { getState, setState, subscribe };
};

/**
 * 💡 这是关键：将普通的 JS Store 封装成 React Hook
 */
const useStore = (store, selector = (state) => state) => {
  // ✅ 这是 React 18 的推荐做法
  return React.useSyncExternalStore(
    store.subscribe,          // 订阅函数
    () => selector(store.getState()), // 获取快照（由 selector 加工）
    () => selector(store.getState())  // 服务端渲染快照
  );
};

/**
 * 💡 进阶：Middleware (中间件) 模式
 * Zustand 的插件机制其实就是简单的装饰者模式
 */
const logger = (config) => (set, get, api) => 
  config(
    (args) => {
      console.log('  prev state:', get());
      console.log('  applying:', args);
      set(args);
      console.log('  next state:', get());
    },
    get,
    api
  );

/**
 * 💾 Persist Middleware: 极其简单的本地持久化
 */
const persist = (config, { name }) => (set, get, api) => {
  // 1. 初始化时尝试从 localStorage 读取
  const savedState = localStorage.getItem(name);
  const initialState = savedState ? JSON.parse(savedState) : null;

  // 2. 包装 set 方法，每次更新都自动保存
  const nextSet = (args) => {
    set(args);
    localStorage.setItem(name, JSON.stringify(get()));
  };

  // 3. 执行原有的创建逻辑
  const state = config(nextSet, get, api);
  
  // 4. 如果有缓存，合并它
  return initialState ? { ...state, ...initialState } : state;
};

// ================== 测试代码 (Middleware 实战) ==================

// 使用方式像极了真正的 Zustand!
const useMyStore = createStore(
  persist(
    logger((set) => ({
      count: 0,
      inc: () => set((state) => ({ count: state.count + 1 })),
    })),
    { name: 'my-app-storage' }
  )
);

console.log('--- 初始状态 ---', useMyStore.getState());
// useMyStore.getState().inc(); // 运行这行，刷新页面再看控制台