import React, { useState, useRef, useMemo } from 'react';

/**
 * 🚀 高性能虚拟列表 (Virtual List) - 固定高度版
 * 
 * 原理：
 * 1. Phantom Div: 一个看不见的 div，高度 = 总数据量 * 单行高度，用来“撑开”容器，伪造滚动条。
 * 2. Visible Area: 通过计算 scrollTop，只截取 list 中当前需要显示的片段 (slice)。
 * 3. Transform: 把显示出来的片段，使用 transform: translateY(...) 移动到正确位置。
 */
const VirtualList = ({ list = [], containerHeight = 400, itemHeight = 50, renderItem }) => {
    const [scrollTop, setScrollTop] = useState(0);

    // 1. 计算总高度
    const totalHeight = list.length * itemHeight;

    // 2. 核心计算公式
    // 起始索引：滚过去了多少个元素
    const startIndex = Math.floor(scrollTop / itemHeight);

    // 可视区能放多少个元素 (向上取整防止留白)
    const visibleCount = Math.ceil(containerHeight / itemHeight);

    // 结束索引：起始 + 可视 + 缓冲区 (Buffer，多渲染2个防止滚动闪烁)
    const endIndex = Math.min(list.length, startIndex + visibleCount + 2);

    // 3. 当前需要显示的子列表
    const visibleData = list.slice(startIndex, endIndex);

    // 4. 偏移量：这部分数据应该显示在什么位置
    // 注意：不需要精确对齐每个像素（那样会很卡），只需要对齐到每个 Item 的顶部即可
    const offsetY = startIndex * itemHeight;

    const onScroll = (e) => {
        // 💡 必须使用 requestAnimationFrame 吗？
        // 在现代浏览器中，React 18 的自动批处理 + 浏览器的 scroll 优化通常足够。
        // 如果非常卡，可以加防抖，但对于“虚拟列表”这种要求实时性的，直接 setScrollTop 体验最好。
        setScrollTop(e.target.scrollTop);
    };

    return (
        <div
            style={{
                height: containerHeight,
                overflow: 'auto',
                position: 'relative',
                border: '1px solid #ccc'
            }}
            onScroll={onScroll}
        >
            {/* 👻 幽灵占位区：纯粹为了撑开高度 */}
            <div style={{ height: totalHeight, visibility: 'hidden' }} />

            {/* 🎭 真实渲染区 */}
            <div
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    // 关键：利用 GPU 加速移动列表容器
                    transform: `translateY(${offsetY}px)`
                }}
            >
                {visibleData.map((item, index) => {
                    // 注意：index 是相对 visibleData 的，需要加上 startIndex 才是真实的 index
                    const realIndex = startIndex + index;
                    return renderItem({ item, index: realIndex, style: { height: itemHeight } });
                })}
            </div>
        </div>
    );
};

// ============================================================
// 🎮 演示组件：渲染 10 万条数据
// ============================================================

export const VirtualListDemo = () => {
    // 生成 100,000 条数据
    const largeData = useMemo(() =>
        Array.from({ length: 100000 }, (_, i) => ({ id: i, text: `Item #${i} - 🚀 High Performance` }))
        , []);

    return (
        <div style={{ padding: 20 }}>
            <h2>🏎️ Virtual List Challenge</h2>
            <p>Rendering 100,000 items with constant DOM size!</p>

            <VirtualList
                list={largeData}
                containerHeight={500}
                itemHeight={60}
                renderItem={({ item, index, style }) => (
                    <div
                        key={item.id}
                        style={{
                            ...style,
                            display: 'flex',
                            alignItems: 'center',
                            paddingLeft: 20,
                            borderBottom: '1px solid #eee',
                            backgroundColor: index % 2 === 0 ? '#fff' : '#f9f9f9', // 斑马纹
                            color: '#333'
                        }}
                    >
                        <strong>{index}</strong>
                        <span style={{ marginLeft: 10 }}>{item.text}</span>
                    </div>
                )}
            />
        </div>
    );
};
