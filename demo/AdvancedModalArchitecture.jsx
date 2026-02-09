import React, { useState, useCallback, useContext, createContext } from 'react';
import { createPortal } from 'react-dom';

/**
 * ============================================================
 * 第一部分：中心化状态中心 (The Brain / Store)
 * ============================================================
 */
const ModalContext = createContext({
  show: () => {},
  hide: () => {},
  modals: {}
});

export const ModalProvider = ({ children }) => {
  const [modals, setModals] = useState({});

  const show = useCallback((id, props) => {
    return new Promise((resolve) => {
      setModals(prev => ({
        ...prev,
        [id]: { props, visible: true, resolve }
      }));
    });
  }, []);

  const hide = useCallback((id) => {
    setModals(prev => ({
      ...prev,
      [id]: { ...prev[id], visible: false }
    }));
    // 延迟销毁，等待动画结束
    setTimeout(() => {
      setModals(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }, 300);
  }, []);

  return (
    <ModalContext.Provider value={{ show, hide, modals }}>
      {children}
      {/* 统一渲染容器，解决层级问题 */}
      <ModalContainer />
    </ModalContext.Provider>
  );
};

/**
 * ============================================================
 * 第二部分：统一渲染容器 (The Container)
 * ============================================================
 */
const ModalContainer = () => {
  const { modals, hide } = useContext(ModalContext);

  return Object.entries(modals).map(([id, config]) => {
    // 假设组件已经通过 register 注册到了全局
    const Component = ModalRegistry[id];
    if (!Component) return null;

    return (
      <Component
        key={id}
        {...config.props}
        visible={config.visible}
        onClose={() => hide(id)}
        onResolve={(val) => {
          config.resolve(val);
          hide(id);
        }}
      />
    );
  });
};

/**
 * ============================================================
 * 第三部分：HOC 注册器与命令式触发器 (The Helper)
 * ============================================================
 */
const ModalRegistry = {};

export const createModal = (id, Component) => {
  // 1. 注册组件关联
  ModalRegistry[id] = Component;

  // 2. 返回一个命令式 Hook
  return () => {
    const { show, hide } = useContext(ModalContext);
    return {
      show: (props) => show(id, props),
      hide: () => hide(id)
    };
  };
};

/**
 * ============================================================
 * 业务演示：如何通过这套架构写复杂的“二次验证流”
 * ============================================================
 */

// A. 定义具体业务弹窗
const BasicModal = ({ title, content, visible, onClose, onResolve }) => {
  return createPortal(
    <div className={`modal-wrap ${visible ? 'active' : ''}`} onClick={onClose}>
      <div className="modal-inner" onClick={e => e.stopPropagation()}>
        <h3>{title}</h3>
        <div>{content}</div>
        <div className="footer">
          <button onClick={onClose}>取消</button>
          <button onClick={() => onResolve('PROCESSED')}>确定</button>
        </div>
      </div>
      <style>{`
        .modal-wrap { position: fixed; inset: 0; background: rgba(0,0,0,0.5); opacity: 0; pointer-events: none; transition: 0.3s; display: flex; align-items: center; justify-content: center; z-index: 100; }
        .modal-wrap.active { opacity: 1; pointer-events: auto; }
        .modal-inner { background: white; padding: 24px; border-radius: 12px; min-width: 320px; transform: translateY(20px); transition: 0.3s; }
        .modal-wrap.active .modal-inner { transform: translateY(0); }
        .footer { margin-top: 20px; display: flex; justify-content: flex-end; gap: 10px; }
      `}</style>
    </div>,
    document.body
  );
};

// B. 注册弹窗
const useConfirmModal = createModal('ConfirmModal', BasicModal);
const useAlertModal = createModal('AlertModal', BasicModal);

// C. 页面逻辑 (极致清爽)
export const MultiStepWorkflowPage = () => {
  const confirmModal = useConfirmModal();
  const alertModal = useAlertModal();

  const handleStartProcess = async () => {
    // 流程 1: 二次确认
    const res1 = await confirmModal.show({ 
      title: '第一步：风险提示', 
      content: '此操作将格式化磁盘，确定吗？' 
    });
    
    if (res1 !== 'PROCESSED') return;

    // 流程 2: 分支判断
    const res2 = await confirmModal.show({ 
      title: '第二步：进阶确认', 
      content: '你确定已经备份了吗？' 
    });

    if (res2 === 'PROCESSED') {
      // 流程 3: 结果展示
      await alertModal.show({ 
        title: '成功', 
        content: '数据已安全同步到云端。' 
      });
      console.log('流程全路径执行完成');
    }
  };

  return (
    <div style={{ padding: 100 }}>
      <h1>三位一体 Modal 架构演示</h1>
      <button onClick={handleStartProcess} style={{ padding: '12px 24px', fontSize: 18 }}>
        开启多步复杂审批流
      </button>
    </div>
  );
};
