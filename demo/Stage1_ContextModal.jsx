import React, { useState, createContext, useContext } from 'react';

/**
 * 1. 创建“管家”上下文
 * 这个上下文就像是一个对讲机频道，谁接入了谁就能跟管家通话。
 */
const ModalContext = createContext();

/**
 * 2. 创建提供者组件 (Provider)
 * 它负责真正持有【状态】，并提供【操作状态的方法】。
 */
export const ModalProvider = ({ children }) => {
  // 这里的 visible 状态是全局唯一的
  const [isVisible, setIsVisible] = useState(false);

  // 打开和关闭的方法
  const open = () => setIsVisible(true);
  const close = () => setIsVisible(false);

  return (
    <ModalContext.Provider value={{ open, close }}>
      {/* 渲染业务内容 */}
      {children}

      {/* 渲染全局弹窗组件 */}
      {isVisible && (
        <div style={modalStyle}>
          <div style={contentStyle}>
            <h3>我是第一阶段的全局弹窗</h3>
            <p>我现在不属于任何页面，我属于 ModalProvider。</p>
            <button onClick={close}>点我关闭</button>
          </div>
        </div>
      )}
    </ModalContext.Provider>
  );
};

// ---------------- 下面是使用部分 ----------------

/**
 * 3. 封装一个自定义 Hook，让别人用起来更爽
 */
export const useModal = () => useContext(ModalContext);

/**
 * 4. 业务组件：一个深深嵌套在页面里的按钮
 */
const DeepNestedButton = () => {
  const { open } = useModal();
  return (
    <div style={{ padding: '20px', border: '1px solid #ccc' }}>
      <p>我是一个嵌套很深的组件</p>
      <button onClick={open}>控制全局弹窗开启</button>
    </div>
  );
};

export default function App() {
  return (
    <ModalProvider>
      <div style={{ padding: '50px' }}>
        <h1>第一阶段：状态上云</h1>
        <DeepNestedButton />
      </div>
    </ModalProvider>
  );
}

// 简单的样式
const modalStyle = {
  position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center'
};
const contentStyle = {
  backgroundColor: 'white', padding: '30px', borderRadius: '8px', textAlign: 'center'
};
