const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/data/luluPreset.js');
const content = fs.readFileSync(filePath, 'utf8');

// 提取 identityReplacement 的内容
// 注意：正则需要匹配包含反引号的字符串内容，从 identityReplacement: ` 开始，直到 `, 结束
const match = content.match(/identityReplacement:\s*`([\s\S]*?)`,\s*baiminLongWriter/);

if (match) {
    const text = match[1];
    console.log('----------------------------------------');
    console.log(`Identity Replacement Module Stats:`);
    console.log(`Total Characters: ${text.length}`);
    console.log(`Estimated Tokens (approx chars / 4): ${Math.round(text.length / 4)}`);
    console.log('----------------------------------------');
    console.log('First 100 chars:', text.slice(0, 100).replace(/\n/g, '\\n'));
    console.log('----------------------------------------');
    console.log('Last 100 chars:', text.slice(-100).replace(/\n/g, '\\n'));
} else {
    console.log('Could not find identityReplacement module via regex.');
    // 尝试直接查找位置
    const startIdx = content.indexOf('identityReplacement: `');
    if (startIdx !== -1) {
        // 找下一个 `,` 且后面跟着 baiminLongWriter
        // 这里只是为了调试
        console.log('Found start at:', startIdx);
    }
}
