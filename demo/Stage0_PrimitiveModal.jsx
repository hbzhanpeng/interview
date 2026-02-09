import React, { useState } from 'react';

/**
 * 一个简单的 Modal 组件
 */
const SimpleModal = ({ visible, title, onConfirm, onCancel }) => {
  if (!visible) return null;
  
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>{title}</h3>
        <p>这是第 0 阶段：声明式弹窗</p>
        <div className="footer">
          <button onClick={onCancel}>取消</button>
          <button onClick={onConfirm}>确定</button>
        </div>
      </div>
      <style>{`
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; }
        .modal-content { background: white; padding: 20px; border-radius: 8px; width: 300px; text-align: center; }
        .footer { margin-top: 20px; display: flex; justify-content: center; gap: 10px; }
      `}</style>
    </div>
  );
};

/**
 * 业务页面
 */
export default function Page() {
  // 1. 在这里定义显隐状态
  const [isModalOpen, setIsModalOpen] = useState(false);
  // 2. 如果弹窗里有输入或变化，还得再定义数据状态
  const [modalTitle, setModalTitle] = useState('');

  const handleDelete = () => {
    setModalTitle('确定删除此记录吗？');
    setIsModalOpen(true);
  };

  const handleConfirm = () => {
    console.log('执行了删除');
    setIsModalOpen(false);
  };

  return (
    <div style={{ padding: '50px' }}>
      <h1>第 0 阶段：原始社会</h1>
      <p>问题：如果我有 10 个不同的弹窗，这个组件里会有 10 份这样的代码。</p>
      
      <button onClick={handleDelete}>删除记录</button>

      {/* 3. 在模板里显式声明 */}
      <SimpleModal 
        visible={isModalOpen} 
        title={modalTitle}
        onConfirm={handleConfirm}
        onCancel={() => setIsModalOpen(false)}
      />
    </div>
  );
}
