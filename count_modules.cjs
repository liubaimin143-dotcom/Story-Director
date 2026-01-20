const fs = require('fs');
const path = 'e:\\APP\\Novel\\预设\\我的预设\\锚点长文模块_v1.0.md';

try {
    const content = fs.readFileSync(path, 'utf8');

    // Helper to extract content between "内容：" and "```"
    function extractContent(sectionName, fullText) {
        const sectionStart = fullText.indexOf(sectionName);
        if (sectionStart === -1) return null;

        // Find the code block start after the section header
        const codeBlockStart = fullText.indexOf('```', sectionStart);
        if (codeBlockStart === -1) return null;

        const contentMarker = '内容：\n';
        const contentStart = fullText.indexOf(contentMarker, codeBlockStart);
        if (contentStart === -1) return null;

        const actualStart = contentStart + contentMarker.length;
        const codeBlockEnd = fullText.indexOf('```', actualStart);

        if (codeBlockEnd === -1) return null;

        // Trim newlines at start/end if they are just formatting, 
        // but the prompt content itself might rely on them. 
        // Based on the file, the content starts immediately on the line after "内容："
        // and ends before the line with "```".

        let extracted = fullText.substring(actualStart, codeBlockEnd);
        // Usually we trim the trailing newline that comes before the closing ```
        extracted = extracted.replace(/\r?\n$/, '');

        return extracted;
    }

    // Module 1
    const mod1 = extractContent('## 【模块1】', content);

    // Module 2 (3500 words default)
    const mod2Regex = /名称：📏 3500字档（默认）[\s\S]*?内容：\n([\s\S]*?)```/;
    const mod2Match = content.match(mod2Regex);
    const mod2 = mod2Match ? mod2Match[1].replace(/\r?\n$/, '') : null;

    // Module 3
    const mod3 = extractContent('## 【模块3】', content);

    // Module 4
    const mod4 = extractContent('## 【模块4】', content);

    console.log('--- Character Counts ---');
    console.log(`Module 1 (Variables): ${mod1 ? mod1.length : 'Not Found'}`);
    console.log(`Module 2 (3500 Word Tier): ${mod2 ? mod2.length : 'Not Found'}`);
    console.log(`Module 3 (Core Engine): ${mod3 ? mod3.length : 'Not Found'}`);
    console.log(`Module 4 (Reminder): ${mod4 ? mod4.length : 'Not Found'}`);

    // Also print the content preview to verify
    // console.log('\n--- Previews ---');
    // console.log('Mod1:', mod1);

} catch (err) {
    console.error('Error:', err);
}
