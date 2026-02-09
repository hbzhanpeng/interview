import React, { useEffect, useRef, useState } from 'react';
import { JSSandbox } from '../utils/Sandbox';

/**
 * ShadowContainer: 利用原生 Shadow DOM 实现样式绝对隔离的容器
 * 同时集成了 JS 沙箱机制
 */
export const ShadowContainer: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shadowRoot, setShadowRoot] = useState<ShadowRoot | null>(null);
  const sandboxRef = useRef<JSSandbox | null>(null);

  useEffect(() => {
    if (containerRef.current && !shadowRoot) {
      const root = containerRef.current.attachShadow({ mode: 'open' });
      setShadowRoot(root);
      
      // 初始化沙箱
      sandboxRef.current = new JSSandbox();
    }

    return () => {
      if (sandboxRef.current) {
        sandboxRef.current.deactivate();
      }
    };
  }, [shadowRoot]);

  const runSafeScript = (code: string) => {
    if (sandboxRef.current) {
      sandboxRef.current.execute(code);
      console.log('沙箱内部状态:', sandboxRef.current.getSandboxState());
    }
  };

  return (
    <div className="my-8 border-2 border-dashed border-purple-400 p-4 rounded-3xl relative">
      <div className="absolute -top-3 left-6 px-2 bg-white text-purple-600 text-xs font-bold uppercase tracking-widest">
        Dual Isolation Layer: {title}
      </div>
      
      <div ref={containerRef} />

      {/* 暴露沙箱运行接口给子组件（仅演示用） */}
      {shadowRoot && (
        <ShadowContent root={shadowRoot} onRunScript={runSafeScript}>
          {children}
        </ShadowContent>
      )}
    </div>
  );
};

const ShadowContent: React.FC<{ 
  root: ShadowRoot; 
  children: React.ReactNode;
  onRunScript?: (code: string) => void;
}> = ({ root, children, onRunScript }) => {
  return (
    <div className="shadow-content-wrapper">
      <style>{`
        .box {
          width: 100%;
          padding: 20px;
          background: #6366f1;
          color: white;
          border-radius: 12px;
          font-weight: bold;
          text-align: center;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        }
        h3 {
          color: #f43f5e !important;
          text-transform: uppercase;
        }
        .sandbox-btn {
          margin-top: 1rem;
          padding: 0.5rem 1rem;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          font-size: 10px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          cursor: pointer;
          transition: all 0.2s;
        }
        .sandbox-btn:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}</style>
      {children}
      {onRunScript && (
        <button 
          className="sandbox-btn"
          onClick={() => onRunScript(`
            // 尝试污染全局变量
            window.HackerName = '大黑客';
            alert('沙箱执行成功！\\n尝试写入 window.HackerName = "大黑客"');
            console.log('沙箱内部读取 HackerName:', window.HackerName);
          `)}
        >
          🚀 运行沙箱隔离脚本 (Proxy Sandbox)
        </button>
      )}
    </div>
  );
};
