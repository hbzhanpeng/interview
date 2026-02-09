import React, { useState, createContext, useContext } from 'react';

/**
 * 🏆 Compound Component Pattern: Tabs (Final Version)
 * 具备生产级代码的三个特征：
 * 1. 命名空间 (Namespace)
 * 2. 也是最重要的 Context 传递
 * 3. 样式封装 (Styled with inline-styles for demo purposes)
 */

const TabsContext = createContext();

// 1. Root Component
const Tabs = ({ children, defaultValue, className = "", style = {} }) => {
    const [activeValue, setActiveValue] = useState(defaultValue);

    return (
        <TabsContext.Provider value={{ activeValue, setActiveValue }}>
            <div
                className={`tabs-root ${className}`}
                style={{ fontFamily: 'system-ui, sans-serif', ...style }}
            >
                {children}
            </div>
        </TabsContext.Provider>
    );
};

// 2. Sub Component: Tab List Container
const List = ({ children }) => {
    return (
        <div style={{
            display: 'flex',
            borderBottom: '2px solid #f0f0f0',
            marginBottom: 16,
            gap: 24
        }}>
            {children}
        </div>
    );
};

// 3. Sub Component: Individual Tab
const Tab = ({ children, value }) => {
    const { activeValue, setActiveValue } = useContext(TabsContext);
    const isActive = activeValue === value;

    return (
        <button
            onClick={() => setActiveValue(value)}
            style={{
                padding: '12px 0',
                background: 'none',
                border: 'none',
                borderBottom: isActive ? '2px solid #0070f3' : '2px solid transparent',
                marginBottom: -2, // pull down to overlap border
                color: isActive ? '#0070f3' : '#666',
                fontWeight: isActive ? 600 : 400,
                cursor: 'pointer',
                fontSize: '16px',
                transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => { if (!isActive) e.target.style.color = '#333' }}
            onMouseLeave={(e) => { if (!isActive) e.target.style.color = '#666' }}
        >
            {children}
        </button>
    );
};

// 4. Sub Component: Content Panel
const Panel = ({ children, value }) => {
    const { activeValue } = useContext(TabsContext);
    if (activeValue !== value) return null;

    return (
        <div style={{
            animation: 'slideUp 0.3s ease-out',
            lineHeight: 1.6,
            color: '#333'
        }}>
            {children}
        </div>
    );
};

// 🔒 Namespace Attachment
Tabs.List = List;
Tabs.Tab = Tab;
Tabs.Panel = Panel;

// ===================================
// 🚀 Usage Demo
// ===================================

export const TabsFinalDemo = () => {
    return (
        <div style={{ padding: 40, maxWidth: 600, margin: '0 auto', border: '1px solid #eee', borderRadius: 12, boxShadow: '0 8px 30px rgba(0,0,0,0.05)' }}>
            <h2 style={{ marginTop: 0 }}>Project Settings</h2>

            <Tabs defaultValue="general">
                <Tabs.List>
                    <Tabs.Tab value="general">General</Tabs.Tab>
                    <Tabs.Tab value="team">Team Members</Tabs.Tab>
                    <Tabs.Tab value="billing">Billing</Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="general">
                    <h3>General Information</h3>
                    <p>Optimize your workflow with our advanced settings.</p>
                    <button style={{ padding: '8px 16px', background: 'black', color: 'white', border: 'none', borderRadius: 6 }}>Save Changes</button>
                </Tabs.Panel>

                <Tabs.Panel value="team">
                    <h3>Team Management</h3>
                    <ul style={{ paddingLeft: 20 }}>
                        <li>Alice (Owner)</li>
                        <li>Bob (Editor)</li>
                        <li>Charlie (Viewer)</li>
                    </ul>
                </Tabs.Panel>

                <Tabs.Panel value="billing">
                    <div style={{ padding: 20, background: '#f7f7f7', borderRadius: 8 }}>
                        <strong>Current Plan: Pro</strong>
                        <p>$19/month</p>
                    </div>
                </Tabs.Panel>
            </Tabs>

            <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
};

export default Tabs;
