import React, { useState, useEffect, createContext, useContext } from 'react';
import { createPortal } from 'react-dom';

/**
 * 1. 基础 Modal 组件 (Portal + 样式隔离)
 */
const ModalBase = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  // 渲染到 body 下，解决 z-index 和 overflow 问题
  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {children}
      </div>
      <style>{`
        .modal-overlay {
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center;
          z-index: 9999;
        }
        .modal-content {
          background: white; border-radius: 8px; width: 400px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15); font-family: sans-serif;
        }
      `}</style>
    </div>,
    document.body
  );
};

/**
 * 2. 复合组件 API 设计 (Compound Components)
 */
const Header = ({ children }) => <div style={{ padding: '16px', borderBottom: '1px solid #eee', fontWeight: 'bold' }}>{children}</div>;
const Body = ({ children }) => <div style={{ padding: '16px' }}>{children}</div>;
const Footer = ({ children }) => <div style={{ padding: '12px', borderTop: '1px solid #eee', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>{children}</div>;

// 绑定导出
ModalBase.Header = Header;
ModalBase.Body = Body;
ModalBase.Footer = Footer;

/**
 * 3. 逻辑解耦：Promise 化调用 (The "Nice Modal" Pattern)
 */
const ModalContext = createContext();

export const ModalProvider = ({ children }) => {
  const [modalConfig, setModalConfig] = useState(null);

  // 命令式调用入口
  const openModal = (config) => {
    return new Promise((resolve, reject) => {
      setModalConfig({ 
        ...config, 
        resolve, 
        reject,
        isOpen: true 
      });
    });
  };

  const closeModal = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
  };

  return (
    <ModalContext.Provider value={openModal}>
      {children}
      {/* 全局共用一个 Modal 实例，动态渲染内容 */}
      {modalConfig && (
        <ModalBase isOpen={modalConfig.isOpen} onClose={closeModal}>
          <ModalBase.Header>{modalConfig.title}</ModalBase.Header>
          <ModalBase.Body>{modalConfig.content}</ModalBase.Body>
          <ModalBase.Footer>
            <button onClick={closeModal}>取消</button>
            <button 
              onClick={() => {
                modalConfig.resolve('CONFIRMED'); // 关键：通过 Promise 返回结果
                closeModal();
              }}
              style={{ background: '#007bff', color: 'white', border: 'none', padding: '4px 12px', borderRadius: '4px' }}
            >
              确定
            </button>
          </ModalBase.Footer>
        </ModalBase>
      )}
    </ModalContext.Provider>
  );
};

// Hook 使用
export const useNiceModal = () => useContext(ModalContext);

/**
 * 4. 业务侧使用示例 (展示逻辑解耦后的清爽)
 */
const AdminPage = () => {
  const openModal = useNiceModal();

  const handleUserDelete = async (userName) => {
    try {
      // 💡 像调用 API 一样调用 UI 弹窗
      const result = await openModal({
        title: '危险操作',
        content: `你确定要注销用户 "${userName}" 吗？此操作不可逆。`
      });

      if (result === 'CONFIRMED') {
        console.log('执行删除逻辑...');
        alert('删除成功');
      }
    } catch (e) {
      console.log('用户取消了操作');
    }
  };

  return (
    <div style={{ padding: '50px' }}>
      <h1>用户管理后台</h1>
      <button onClick={() => handleUserDelete('张三')}>删除用户</button>
      {/* 注意：页面中没有任何 <Modal /> 标签，也没有 [visible, setVisible] */}
    </div>
  );
};

export default AdminPage;
