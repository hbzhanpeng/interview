import React, { useState } from 'react';

/**
 * 🥚 Stage 1: 最原始的 "Props 配置化" 模式
 * 
 * 这是大部分初学者写出的第一个 Tab 组件。
 * 它的核心逻辑很简单：
 * 1. 父组件维护一个 activeTab string。
 * 2. 只有 id 匹配 activeTab 的内容才显示。
 */
const BasicTabs = () => {
    // 1. 状态就在这里，没有任何黑魔法
    const [activeTab, setActiveTab] = useState('account');

    return (
        <div style={{ padding: 20, border: '1px solid #ccc', maxWidth: 400 }}>
            {/* 
         🚧 这里的痛点：
         Tab按钮 和 activeTab 状态通过 onClick 和 style 强耦合在一起。
         如果你想把按钮换成图标？或者换个位置？都需要大改代码。
      */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                <button
                    onClick={() => setActiveTab('account')}
                    style={{ fontWeight: activeTab === 'account' ? 'bold' : 'normal' }}
                >
                    Account
                </button>
                <button
                    onClick={() => setActiveTab('security')}
                    style={{ fontWeight: activeTab === 'security' ? 'bold' : 'normal' }}
                >
                    Security
                </button>
            </div>

            {/* 内容区域：简单的条件渲染 */}
            <div style={{ minHeight: 50 }}>
                {activeTab === 'account' && <div>👤 这里是账户设置页面</div>}
                {activeTab === 'security' && <div>🔒 这里是密码修改页面</div>}
            </div>
        </div>
    );
};

export default BasicTabs;
