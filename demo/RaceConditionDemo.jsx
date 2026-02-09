import React, { useState, useRef, useEffect } from 'react';

/**
 * 模拟异步 API 请求
 * @param {string} query 搜索词
 * @param {number} delay 模拟延迟（毫秒）
 * @param {AbortSignal} signal AbortController 的信号
 */
const mockFetchData = (query, delay, signal) => {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      resolve(`Result for "${query}" (after ${delay}ms)`);
    }, delay);

    // 监听取消信号
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new Error('Aborted'));
    });
  });
};

export const RaceConditionDemo = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState('No data');
  const [loading, setLoading] = useState(false);

  // 核心防御变量
  const versionRef = useRef(0); // Version ID: 追踪请求版本
  const abortControllerRef = useRef(null); // AbortController: 主动中断请求

  const handleSearch = async (e) => {
    const value = e.target.value;
    setQuery(value);

    if (!value) {
      setResult('No data');
      return;
    }

    // --- 竞态防御逻辑开始 ---
    
    // 1. 增加版本号
    const currentVersion = ++versionRef.current;
    
    // 2. 如果存在之前的请求，主动中断它
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    // 3. 创建新的控制中心
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);

    try {
      // 模拟一个随机延迟（模拟后发的请求先回来的情况）
      // 比如输入 "A"，延迟 3s；紧接着输入 "AB"，延迟 1s。
      const randomDelay = value.length === 1 ? 3000 : 1000;
      
      console.log(`[Request ${currentVersion}] Sending for "${value}" with ${randomDelay}ms delay...`);
      
      const data = await mockFetchData(value, randomDelay, controller.signal);

      // 4. 版本号校验：只有当前请求的版本号等于最新版本号时，才更新状态
      if (currentVersion === versionRef.current) {
        setResult(data);
        console.log(`[Request ${currentVersion}] SUCCESS: Updated UI with "${data}"`);
      } else {
        // 虽然 Promise 没报错（如果没用 AbortController），但版本不对，也要抛弃
        console.warn(`[Request ${currentVersion}] DISCARDED: Newer request ${versionRef.current} is in progress.`);
      }
    } catch (err) {
      if (err.name === 'AbortError' || err.message === 'Aborted') {
        console.log(`[Request ${currentVersion}] CANCELLED: Network request aborted.`);
      } else {
        console.error(`[Request ${currentVersion}] ERROR:`, err);
      }
    } finally {
      // 5. 只有最新版本请求结束时，才关闭 Loading
      if (currentVersion === versionRef.current) {
        setLoading(false);
      }
    }
    
    // --- 竞态防御逻辑结束 ---
  };

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif', maxWidth: 500, margin: 'auto' }}>
      <h2>🛡️ Race Condition Defense</h2>
      <p style={{ fontSize: '14px', color: '#666' }}>
        Try typing "A" then quickly "AB". <br/>
        "A" has 3s delay, "AB" has 1s delay.
      </p>
      
      <div style={{ marginBottom: 20 }}>
        <input
          type="text"
          value={query}
          onChange={handleSearch}
          placeholder="Type fast to test..."
          style={{ width: '100%', padding: '10px', fontSize: '16px' }}
        />
      </div>

      <div style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '8px', background: '#f9f9f9' }}>
        <strong>Status:</strong> {loading ? '⏳ Loading...' : '✅ Ready'} <br/>
        <strong>Final Result:</strong> <span style={{ color: '#0070f3', fontWeight: 'bold' }}>{result}</span>
      </div>

      <div style={{ marginTop: 20, fontSize: '12px', color: '#888' }}>
        Check Console (F12) to see Version ID logs.
      </div>
    </div>
  );
};

export default RaceConditionDemo;
