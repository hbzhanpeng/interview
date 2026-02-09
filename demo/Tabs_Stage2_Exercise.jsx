import React, { useState, createContext, useContext } from 'react';

/**
 * 🚧 Stage 2 练习：拆分组件与 Context 通信
 * 
 * 任务目标：
 * 1. 创建 Context
 * 2. 在 Tabs 组件中提供数据
 * 3. 在 Tab 和 Panel 中消费数据
 */

// TODO 1: 创建一个 Context 对象 (名字叫 TabsContext)
//const TabsContext = ...
const TabsContext = createContext();

const Tabs = ({ children, defaultValue }) => {
    const [activeValue, setActiveValue] = useState(defaultValue);

    // TODO 2: 使用 Context.Provider 包裹 children
    // 提示：value 需要包含 activeValue 和 setActiveValue
    return (
        <TabsContext.Provider value={{ activeValue, setActiveValue }}>
            <div style={{ border: '1px solid #999', padding: 20 }}>
                {children}
            </div>
        </TabsContext.Provider>
    );
};

const Tab = ({ children, value }) => {
    // TODO 3: 从 Context 中获取 setActiveValue 和 activeValue
    // const { ... } = useContext(TabsContext);

    // 临时模拟的代码 (当你完成了 TODO 3 后，请删除下面这行)
    const { activeValue, setActiveValue } = useContext(TabsContext)

    const isActive = activeValue === value;

    return (
        <button
            onClick={() => setActiveValue(value)}
            style={{
                fontWeight: isActive ? 'bold' : 'normal',
                color: isActive ? 'blue' : 'black',
                marginRight: 10
            }}
        >
            {children}
        </button>
    );
};

const Panel = ({ children, value }) => {
    // TODO 4: 从 Context 中获取 activeValue
    // const { ... } = useContext(TabsContext);
    const { activeValue } = useContext(TabsContext)


    // TODO 5: 只有当 activeValue 等于 value 时才渲染 activeValue
    if (activeValue !== value) return null;

    return <div>{children}</div>;
};

// ===================================
// 验证区域 (不要修改)
// ===================================
export const TabsStage2Demo = () => {
    return (
        <Tabs defaultValue="a">
            <div style={{ marginBottom: 20 }}>
                <Tab value="a">Tab A</Tab>
                <Tab value="b">Tab B</Tab>
            </div>

            <Panel value="a">Content for A 🍎</Panel>
            <Panel value="b">Content for B 🍌</Panel>
        </Tabs>
    );
};
