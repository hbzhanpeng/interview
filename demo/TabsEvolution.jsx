import React, { useState, createContext, useContext } from 'react';

/**
 * 🥚 Stage 1: 最直观但最难用的写法 (The "Prop-Drilling" Way)
 * 
 * 痛点：
 * 1. 数据结构强耦合：必须传入一个 items 数组，导致内容灵活性极差。
 * 2. 无法自定义布局：Tab 和 Panel 的位置被死死锁在组件内部。
 * 3. 难以添加额外元素：比如我想在 Tab 栏右边加个“设置”按钮，做不到。
 */
export const RigidTabs = ({ items }) => {
    const [activeId, setActiveId] = useState(items[0].id);

    return (
        <div className="tabs-container">
            {/* TabList 逻辑写死 */}
            <div className="tab-list" style={{ display: 'flex', borderBottom: '1px solid #ddd' }}>
                {items.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveId(item.id)}
                        style={{
                            padding: '10px 20px',
                            border: 'none',
                            background: 'none',
                            fontWeight: activeId === item.id ? 'bold' : 'normal',
                            borderBottom: activeId === item.id ? '2px solid blue' : 'none',
                            cursor: 'pointer'
                        }}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            {/* Panel 逻辑写死 */}
            <div className="tab-panels" style={{ padding: 20 }}>
                {items.find(item => item.id === activeId)?.content}
            </div>
        </div>
    );
};

// ===========================================
// 🦋 Stage 2: 复合组件进化版 (The Compound Way)
// ===========================================

const TabsContext = createContext();

const Tabs = ({ children, defaultValue }) => {
    const [activeValue, setActiveValue] = useState(defaultValue);
    return (
        <TabsContext.Provider value={{ activeValue, setActiveValue }}>
            <div className="tabs-root">{children}</div>
        </TabsContext.Provider>
    );
};

const List = ({ children }) => (
    <div style={{ display: 'flex', borderBottom: '1px solid #ddd', gap: 10 }}>
        {children}
    </div>
);

const Tab = ({ children, value }) => {
    const { activeValue, setActiveValue } = useContext(TabsContext);
    const isActive = activeValue === value;

    return (
        <button
            onClick={() => setActiveValue(value)}
            style={{
                padding: '10px 20px',
                border: 'none',
                background: isActive ? '#e6f7ff' : 'transparent',
                color: isActive ? '#1890ff' : '#333',
                fontWeight: isActive ? 'bold' : 'normal',
                cursor: 'pointer',
                transition: 'all 0.3s'
            }}
        >
            {children}
        </button>
    );
};

const Panel = ({ children, value }) => {
    const { activeValue } = useContext(TabsContext);
    // 只渲染选中的那个 Panel
    if (activeValue !== value) return null;

    return <div style={{ padding: 20, animation: 'fadeIn 0.3s' }}>{children}</div>;
};

// 挂载
Tabs.List = List;
Tabs.Tab = Tab;
Tabs.Panel = Panel;

// ===========================================
// 🆚 对比演示
// ===========================================

export const TabsEvolutionDemo = () => {
    return (
        <div style={{ padding: 40, fontFamily: 'sans-serif' }}>
            <h1>React 组件进化论：Tabs</h1>

            <section style={{ marginBottom: 50 }}>
                <h3>🥚 Stage 1: 刚需版 (Rigid)</h3>
                <p style={{ color: '#666' }}>适合简单的、不需要定制的场景。但一旦想要给每个 Tab 加图标，数据结构就会变得很恶心。</p>
                <RigidTabs
                    items={[
                        { id: '1', label: 'Tab 1', content: 'Content 1' },
                        { id: '2', label: 'Tab 2', content: 'Content 2' }
                    ]}
                />
            </section>

            <section>
                <h3>🦋 Stage 2: 复合组件版 (Compound)</h3>
                <p style={{ color: '#666' }}>API 极其灵活，你可以随意插任何 DOM 进去。</p>
                <Tabs defaultValue="b">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f0f0f0', padding: 5, borderRadius: 8 }}>
                        <Tabs.List>
                            <Tabs.Tab value="a">Home 🏠</Tabs.Tab>
                            <Tabs.Tab value="b">Profile 👤</Tabs.Tab>
                        </Tabs.List>
                        <button style={{ marginRight: 10 }}>⚙️ Settings</button>
                    </div>

                    <div style={{ marginTop: 20, border: '1px solid #eee', borderRadius: 8 }}>
                        <Tabs.Panel value="a">
                            <h3>Home Dashboard</h3>
                            <p>Welcome back!</p>
                        </Tabs.Panel>
                        <Tabs.Panel value="b">
                            <h3>User Profile</h3>
                            <input placeholder="Username" />
                        </Tabs.Panel>
                    </div>
                </Tabs>
            </section>

            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
};
