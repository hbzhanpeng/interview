import React, { useState, useEffect, useMemo, useCallback, useContext, createContext } from 'react';
import { createPortal } from 'react-dom';

/**
 * ============================================================
 * 第一部分：Mini Zustand 核心 (带中间件支持)
 * ============================================================
 */
export const createStore = (createState) => {
    let state;
    const listeners = new Set();

    const getState = () => state;

    const setState = (partial) => {
        const nextState = typeof partial === 'function' ? partial(state) : partial;
        if (nextState !== state) {
            state = { ...state, ...nextState };
            listeners.forEach((listener) => listener(state));
        }
    };

    const subscribe = (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
    };

    const api = { getState, setState, subscribe };
    state = typeof createState === 'function' ? createState(setState, getState, api) : createState;

    return api;
};

export const useStore = (store, selector = (s) => s) => {
    return React.useSyncExternalStore(
        store.subscribe,
        () => selector(store.getState()),
        () => selector(store.getState())
    );
};

// 中间件：Logger
const logger = (config) => (set, get, api) =>
    config(
        (args) => {
            console.log('--- Action Triggered ---');
            set(args);
            console.log('Next State:', get());
        },
        get,
        api
    );

// 中间件：Persist
const persist = (config, { name }) => (set, get, api) => {
    const saved = localStorage.getItem(name);
    const initialState = saved ? JSON.parse(saved) : null;

    const nextSet = (args) => {
        set(args);
        localStorage.setItem(name, JSON.stringify(get()));
    };

    const state = config(nextSet, get, api);
    return initialState ? { ...state, ...initialState } : state;
};

/**
 * ============================================================
 * 第二部分：Promise-ified Modal 架构
 * ============================================================
 */
const ModalContext = createContext();

export const ModalProvider = ({ children }) => {
    const [modal, setModal] = useState({ visible: false, config: null, resolve: null });

    const show = useCallback((config) => {
        return new Promise((resolve) => {
            setModal({ visible: true, config, resolve });
        });
    }, []);

    const hide = useCallback(() => {
        setModal((prev) => ({ ...prev, visible: false }));
    }, []);

    return (
        <ModalContext.Provider value={{ show, hide }}>
            {children}
            {modal.visible && <GlobalModal {...modal.config} onConfirm={(val) => { modal.resolve(val); hide(); }} onCancel={() => { modal.resolve(null); hide(); }} />}
        </ModalContext.Provider>
    );
};

const GlobalModal = ({ title, content, onConfirm, onCancel }) => {
    return createPortal(
        <div style={styles.modalOverlay}>
            <div style={styles.modalContent}>
                <h3>{title}</h3>
                <p>{content}</p>
                <div style={styles.modalActions}>
                    <button style={styles.btnCancel} onClick={onCancel}>Cancel</button>
                    <button style={styles.btnConfirm} onClick={() => onConfirm(true)}>Confirm</button>
                </div>
            </div>
        </div>,
        document.body
    );
};

/**
 * ============================================================
 * 第三部分：业务逻辑 (Zustand Store)
 * ============================================================
 */
const taskStore = createStore(
    persist(
        logger((set) => ({
            tasks: [],
            addTask: (text) => set((s) => ({ tasks: [...s.tasks, { id: Date.now(), text }] })),
            removeTask: (id) => set((s) => ({ tasks: s.tasks.filter(t => t.id !== id) })),
            clearTasks: () => set({ tasks: [] })
        })),
        { name: 'task-v1' }
    )
);

/**
 * ============================================================
 * 第四部分：UI 界面
 * ============================================================
 */
export const CommandCenterApp = () => {
    const { tasks, addTask, removeTask, clearTasks } = useStore(taskStore);
    const { show } = useContext(ModalContext);
    const [input, setInput] = useState('');

    const handleAdd = async () => {
        if (!input.trim()) return;
        const confirmed = await show({ title: 'Add Task?', content: `Confirm adding: "${input}"` });
        if (confirmed) {
            addTask(input);
            setInput('');
        }
    };

    const handleClear = async () => {
        const confirmed = await show({ title: 'Danger Zone', content: 'Are you sure you want to clear ALL tasks?' });
        if (confirmed) clearTasks();
    };

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <h1>🚀 Command Center</h1>
                <p>A fusion of MiniZustand & Promise Modal</p>
            </header>

            <main style={styles.main}>
                <div style={styles.inputGroup}>
                    <input
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder="What needs to be done?"
                        style={styles.input}
                    />
                    <button onClick={handleAdd} style={styles.btnAdd}>Add Task</button>
                </div>

                <ul style={styles.list}>
                    {tasks.map(task => (
                        <li key={task.id} style={styles.listItem}>
                            {task.text}
                            <button onClick={() => removeTask(task.id)} style={styles.btnDelete}>×</button>
                        </li>
                    ))}
                </ul>

                {tasks.length > 0 && (
                    <button onClick={handleClear} style={styles.btnClear}>Clear All Data</button>
                )}
            </main>
        </div>
    );
};

const styles = {
    container: { maxWidth: 500, margin: '50px auto', fontFamily: 'system-ui', padding: 20, background: '#f9f9f9', borderRadius: 16, boxShadow: '0 10px 30px rgba(0,0,0,0.1)' },
    header: { textAlign: 'center', marginBottom: 30 },
    main: { display: 'flex', flexDirection: 'column', gap: 20 },
    inputGroup: { display: 'flex', gap: 10 },
    input: { flex: 1, padding: '12px', borderRadius: 8, border: '1px solid #ddd' },
    btnAdd: { padding: '12px 24px', background: '#007AFF', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold' },
    list: { listStyle: 'none', padding: 0 },
    listItem: { background: 'white', padding: '12px 16px', borderRadius: 8, marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
    btnDelete: { background: 'none', border: 'none', color: '#FF3B30', fontSize: 20, cursor: 'pointer' },
    btnClear: { marginTop: 20, padding: 10, background: 'none', border: '1px solid #FF3B30', color: '#FF3B30', borderRadius: 8, cursor: 'pointer' },
    modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyCenter: 'center', zIndex: 1000 },
    modalContent: { background: 'white', padding: 24, borderRadius: 12, minWidth: 300, margin: 'auto', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' },
    modalActions: { marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 12 },
    btnCancel: { padding: '8px 16px', background: '#eee', border: 'none', borderRadius: 6, cursor: 'pointer' },
    btnConfirm: { padding: '8px 16px', background: '#007AFF', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' },
};

// 导出包装后的 Provider
export default () => (
    <ModalProvider>
        <CommandCenterApp />
    </ModalProvider>
);
