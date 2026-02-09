import { useState, createContext } from "react";



const ModalContext = createContext();

export const ModalProvider = ({ children }) => {
    const [modalInfo, setModalInfo] = useState({
        visible: false,
        id: null,
        props: {}
    })

    const [resolveCb, setResolveCb] = useState(null)

    const openModal = (id, props) => {
        return new Promise((resolve) => {
            setModalInfo({ visible: true, id, props });
            setResolveCb(() => resolve);
        })
    };

    const handleConfirm = (returnValue) => {
        if (resolveCb) resolveCb(returnValue)
        setModalInfo(prev => ({ ...prev, visible: false }))
    }

    return (
        <ModalContext.Provider value={{ openModal }}>
            {children}
            {modalInfo.visible && (
                (() => {
                    const RealComponent = ModalRegistry[modalInfo.id];
                    return RealComponent ? (
                        <RealComponent
                            {...modalInfo.props}
                            onConfirm={handleConfirm}
                            onClose={() => setModalInfo(prev => ({ ...prev, visible: false }))}
                        />
                    ) : null;
                })() // 💡 注意这里的 ()，代表立即执行
            )}
        </ModalContext.Provider>
    )
}

const SuccessModal = ({ title, onConfirm }) => (
    <div style={{ border: '2px solid green', padding: 20, background: '#e6fffa' }}>
        <h2 style={{ color: 'green' }}>✓ {title}</h2>
        <button onClick={() => onConfirm('DONE')}>我知道了</button>
    </div>
)

const DeleteModal = ({ itemName, onConfirm, onClose }) => (
    <div style={{ border: '2px solid red', padding: 20, background: '#fff5f5' }}>
        <h2 style={{ color: 'red' }}>⚠ 危险操作</h2>
        <p>你确定要删除 <strong>{itemName}</strong> 吗？</p>
        <button onClick={onClose}>取消</button>
        <button onClick={() => onConfirm('DELETED')}>确定删除</button>
    </div>
);

const ModalRegistry = {};

export const createModal = (id, Component) => {
    ModalRegistry[id] = Component;

    return () => {
        const { openModal } = useContext(ModalContext);
        return {
            show: (props) => openModal(id, props) // 💡 现在传的是 ID
        };
    }
}

const useSuccessModal = createModal('SUCCESS_POPUP', SuccessModal);
const useDeleteModal = createModal('DELETE_CONFIRM', DeleteModal);

export default function Page() {
    const successModal = useSuccessModal();
    const deleteModal = useDeleteModal();

    const handleOpenModal = async () => {
        const res = await successModal.show({ title: '注册完成！' });
        console.log('结果:', res);
    }

    const handleDelete = async () => {
        // 💡 弹出删除确认，并传参
        const res = await deleteModal.show({ itemName: '秘密文件' });
        if (res === 'DELETED') alert('删掉啦！');
    };

    return (
        <div style={{ padding: '50px' }}>
            <h1>第四阶段：完美封装</h1>
            <button onClick={handleOpenModal}>打开弹窗</button>
            <button onClick={handleDelete}>点我体验危险感</button>
        </div>
    );
}

export const App = () => (
    <ModalProvider>
        <Page />
    </ModalProvider>
);


