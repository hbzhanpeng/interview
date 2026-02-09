import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';

// 二分查找：找到第一个 bottom > scrollTop 的项（即第一个可见项）
const binarySearch = (list, scrollTop) => {
    let start = 0;
    let end = list.length - 1;
    let tempIndex = -1;

    while (start <= end) {
        const mid = Math.floor((start + end) / 2);
        const midVal = list[mid].bottom;

        if (midVal === scrollTop) {
            return mid + 1;
        } else if (midVal < scrollTop) {
            start = mid + 1;
        } else {
            if (tempIndex === -1 || tempIndex > mid) tempIndex = mid;
            end = mid - 1;
        }
    }
    return tempIndex;
};

/**
 * 🌟 专家级实现：不定高度虚拟列表 (Dynamic Height)
 */
const DynamicVirtualList = ({ list, containerHeight = 500, estimatedItemHeight = 50, renderItem }) => {
    const [scrollTop, setScrollTop] = useState(0);
    const listRef = useRef(null);
    const itemsRef = useRef({}); // 存放所有已渲染 Item 的 DOM 引用

    // 1. 位置缓存 (Source of Truth)
    // 结构：{ index, height, top, bottom }
    const [positions, setPositions] = useState(() =>
        list.map((_, index) => ({
            index,
            height: estimatedItemHeight,
            top: index * estimatedItemHeight,
            bottom: (index + 1) * estimatedItemHeight,
            dft: true // 标记是否是预估值
        }))
    );

    // 2. 核心计算：根据二分查找确定 Range
    const startIndex = Math.max(0, binarySearch(positions, scrollTop));

    // 估算可视区能容纳几个（这里简单估算，也可以用 positions 计算）
    // 为了安全，多渲染几个 buffer
    const visibleCount = Math.ceil(containerHeight / estimatedItemHeight);
    const endIndex = Math.min(list.length, startIndex + visibleCount + 5);

    const visibleData = list.slice(startIndex, endIndex);

    // 3. 动态修正高度 (Core Logic)
    useEffect(() => {
        // 每次渲染后，检查真实 DOM 高度是否和缓存的一致
        let heightChanged = false;
        const newPositions = [...positions];

        visibleData.forEach((_, i) => {
            const index = startIndex + i;
            const node = itemsRef.current[index];
            if (node) {
                const { height } = node.getBoundingClientRect();
                const oldHeight = newPositions[index].height;
                const diff = height - oldHeight;

                if (diff !== 0) {
                    heightChanged = true;
                    // 更新当前项
                    newPositions[index].height = height;
                    newPositions[index].bottom = newPositions[index].bottom + diff;
                    newPositions[index].dft = false;

                    // 🔥 关键：累计修正后续所有项的位置
                    // (这是 O(n) 操作，生产环境可以用线段树或更高级数据结构优化)
                    for (let k = index + 1; k < newPositions.length; k++) {
                        newPositions[k].top = newPositions[k - 1].bottom;
                        newPositions[k].bottom = newPositions[k].bottom + diff;
                    }
                }
            }
        });

        if (heightChanged) {
            setPositions(newPositions);
        }
    }, [visibleData]); // 依赖 visibleData 变化触发

    // 4. 偏移量修正
    // 注意：不定高度时，offset 不能简单计算，必须取 buffer 第一项的 top
    const currentOffset = startIndex > 0 ? positions[startIndex].top : 0;

    // 底部撑开高度：最后一项的 bottom
    const totalHeight = positions[positions.length - 1].bottom;

    return (
        <div
            ref={listRef}
            style={{ height: containerHeight, overflow: 'auto', position: 'relative', border: '1px solid #999' }}
            onScroll={(e) => setScrollTop(e.target.scrollTop)}
        >
            <div style={{ height: totalHeight, visibility: 'hidden' }} />

            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', transform: `translateY(${currentOffset}px)` }}>
                {visibleData.map((item, i) => {
                    const index = startIndex + i;
                    return (
                        <div
                            key={item.id}
                            // 获取 DOM 引用，用于 measure
                            ref={(el) => { if (el) itemsRef.current[index] = el; }}
                        >
                            {renderItem({ item, index })}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// ================== 模拟数据生成器 ==================
export const DynamicListDemo = () => {
    // 生成带随机内容的数据
    const data = useMemo(() => Array.from({ length: 1000 }, (_, i) => {
        // 随机生成 1~5 句文本，模拟不同高度
        const sentences = Math.floor(Math.random() * 5) + 1;
        const text = `Row ${i}: ` + '🔥 Very long text content that might wrap multiple lines... '.repeat(sentences);
        return { id: i, text };
    }), []);

    return (
        <div style={{ padding: 20 }}>
            <h3>Dynamic Height Virtual List</h3>
            <DynamicVirtualList
                list={data}
                renderItem={({ item, index }) => (
                    <div style={{
                        padding: '10px',
                        borderBottom: '1px solid #eee',
                        background: index % 2 ? '#f5f5f5' : 'white',
                        lineHeight: '1.5'
                    }}>
                        <strong>#{index}</strong> {item.text}
                    </div>
                )}
            />
        </div>
    );
};
