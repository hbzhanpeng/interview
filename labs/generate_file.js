const fs = require('fs');
const path = require('path');

const fileName = path.join(__dirname, 'large_test.txt');
console.log(`正在生成 50MB 测试文件: ${fileName}...`);

// 使用流式写入，避免生成文件本身占用过多内存影响后续实验
const writeStream = fs.createWriteStream(fileName);
const chunk = Buffer.alloc(1024 * 1024, 'X'); // 1MB 的块

let i = 0;
function write() {
    let ok = true;
    while (i < 50 && ok) {
        ok = writeStream.write(chunk);
        i++;
    }
    if (i < 50) {
        writeStream.once('drain', write);
    } else {
        writeStream.end(() => {
            console.log('✅ 50MB 测试文件生成完毕！');
        });
    }
}

write();
