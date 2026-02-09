/**
 * Lesson 2: Buffer 与 Stream - 内存占用对比实验
 * 
 * 已经通过 generate_file.js 生成了 50MB 的 large_test.txt
 */

const fs = require('fs');
const path = require('path');

const fileName = path.join(__dirname, 'large_test.txt');

if (!fs.existsSync(fileName)) {
    console.error('❌ 错误：请先运行 node labs/generate_file.js 生成测试文件');
    process.exit(1);
}

console.log('--- 实验开始 (文件大小: 50MB) ---');

function formatMemory(bytes) {
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
}

// 方式 A：普通读取 (fs.readFile)
async function testReadFile() {
    console.log('\n[1. 开始 fs.readFile 测试]');
    const startMemory = process.memoryUsage().heapUsed;
    
    return new Promise((resolve) => {
        fs.readFile(fileName, (err, data) => {
            const endMemory = process.memoryUsage().heapUsed;
            console.log(`读取完成，当前堆内存占用: ${formatMemory(endMemory)}`);
            console.log(`堆内存增长: ${formatMemory(endMemory - startMemory)}`);
            // 保持引用一段时间，确保内存被记录
            setTimeout(() => {
                data = null; // 释放引用
                resolve();
            }, 1000);
        });
    });
}

// 方式 B：流式读取 (Stream)
async function runStreamTest() {
    console.log('\n[2. 开始 Stream 测试]');
    // 强制尝试 GC (如果启动时带了 --expose-gc)
    if (global.gc) global.gc();
    
    const startMemory = process.memoryUsage().heapUsed;
    const reader = fs.createReadStream(fileName);
    
    return new Promise((resolve) => {
        reader.on('data', (chunk) => {
            // 模拟处理数据，但不存储
        });

        reader.on('end', () => {
            const endMemory = process.memoryUsage().heapUsed;
            console.log(`读取完成，当前堆内存占用: ${formatMemory(endMemory)}`);
            console.log(`堆内存增长: ${formatMemory(endMemory - startMemory)}`);
            resolve();
        });
    });
}

async function main() {
    await testReadFile();
    await runStreamTest();
    console.log('\n--- 实验结束 ---');
    console.log('💡 结论：readFile 会将整个文件加载进内存，而 Stream 始终只占用极小的缓冲区。');
}

main();
