import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';

// 1. 定义一个标准的 React 组件
const MyCard = ({ title }) => {
  const [count, setCount] = useState(0);

  return (
    <div className="card">
      <h2>{title} [React inside Shadow DOM]</h2>
      <p>Current Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Add +1</button>
      
      {/* 这里的样式只在 Shadow DOM 内生效，不会污染全局 */}
      <style>{`
        .card {
          border: 2px solid #61dafb;
          padding: 20px;
          border-radius: 8px;
          background-color: #282c34;
          color: white;
          font-family: sans-serif;
        }
        button {
          padding: 10px 20px;
          background: #61dafb;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 16px;
        }
        button:hover {
          background: #4fa8d1;
        }
      `}</style>
    </div>
  );
};

// 2. 定义 Web Component
class ReactWidget extends HTMLElement {
  connectedCallback() {
    // 确保只挂载一次
    if (!this.mountPoint) {
      // A. 创建 Shadow DOM
      const shadow = this.attachShadow({ mode: 'open' });
      
      // B. 创建挂载点
      this.mountPoint = document.createElement('div');
      shadow.appendChild(this.mountPoint);
      
      // C. 获取属性 (Props)
      const title = this.getAttribute('title') || 'Default Title';

      // D. 挂载 React 应用
      // 注意：这里我们把 React 渲染到了 Shadow DOM 内部
      const root = ReactDOM.createRoot(this.mountPoint);
      root.render(<MyCard title={title} />);
    }
  }

  // 可选：监听属性变化响应式更新
  static get observedAttributes() {
    return ['title'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'title' && this.mountPoint) {
       // 在这里可以重新 render React 树来更新 Props
       // 实际项目中通常会封装一个 update 方法
       const root = ReactDOM.createRoot(this.mountPoint);
       root.render(<MyCard title={newValue} />);
    }
  }
}

// 3. 注册 Custom Element
// 浏览器环境检查，防止 SSR 报错
if (typeof window !== 'undefined' && !customElements.get('react-widget')) {
  customElements.define('react-widget', ReactWidget);
}

export default ReactWidget;
