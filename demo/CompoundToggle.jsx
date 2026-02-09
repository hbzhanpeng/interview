import React, { createContext, useState, useContext, useMemo } from 'react';

// 1. 创建 Context (这就是隐形的数据管道)
const ToggleContext = createContext(null);
ToggleContext.displayName = "ToggleContext";

/**
 * 🧱 复合组件模式 (Compound Component)
 * 优势：API 极其灵活，用户可以像写 HTML 一样自由组合子组件
 */

// === Main Parent Component ===
const Toggle = ({ children, initialOn = false }) => {
    const [on, setOn] = useState(initialOn);
    const toggle = () => setOn((prev) => !prev);

    // memo value to prevent re-renders (Performance Optimization)
    const value = useMemo(() => ({ on, toggle }), [on]);

    return (
        <ToggleContext.Provider value={value}>
            <div style={styles.container}>{children}</div>
        </ToggleContext.Provider>
    );
};

// === Sub Component: Only renders when ON ===
const On = ({ children }) => {
    const { on } = useContext(ToggleContext);
    return on ? <span style={styles.textOn}>{children}</span> : null;
};

// === Sub Component: Only renders when OFF ===
const Off = ({ children }) => {
    const { on } = useContext(ToggleContext);
    return on ? null : <span style={styles.textOff}>{children}</span>;
};

// === Sub Component: The Switch Button ===
const Button = (props) => {
    const { on, toggle } = useContext(ToggleContext);
    return (
        <button
            onClick={toggle}
            style={{
                ...styles.switch,
                ...(on ? styles.switchOn : styles.switchOff),
                ...props.style
            }}
            {...props}
        />
    );
};

// 💡 关键操作：将子组件挂载到父组件上，形成命名空间
Toggle.On = On;
Toggle.Off = Off;
Toggle.Button = Button;

// ===================================
// 🎨 Demo 展示
// ===================================

const styles = {
    container: { display: 'flex', alignItems: 'center', gap: '8px' },
    textOn: { color: 'green', fontWeight: 'bold' },
    textOff: { color: 'gray' },
    switch: {
        width: '40px',
        height: '24px',
        borderRadius: '12px',
        border: 'none',
        cursor: 'pointer',
        position: 'relative',
        transition: '0.3s'
    },
    switchOn: { backgroundColor: '#4cd964' },
    switchOff: { backgroundColor: '#e5e5ea' },
};

export const CompoundToggleDemo = () => {
    return (
        <div style={{ padding: 20 }}>
            <h3>🧩 Compound Component Pattern</h3>

            <p>场景 1: 开关在右边</p>
            <Toggle>
                <Toggle.Off>已关闭</Toggle.Off>
                <Toggle.On>运行中</Toggle.On>
                <Toggle.Button />
            </Toggle>

            <hr />

            <p>场景 2: 开关在左边 (无需修改组件源码，直接调整顺序)</p>
            <Toggle>
                <Toggle.Button />
                <Toggle.On>不论你在哪，我都能响应！</Toggle.On>
            </Toggle>
        </div>
    );
};

export default Toggle;
