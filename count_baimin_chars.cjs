const fs = require('fs');
const presetPath = 'e:\\APP\\Novel\\my-story\\src\\data\\luluPreset.js';

try {
    const content = fs.readFileSync(presetPath, 'utf8');

    // Extract the baiminLongWriter string content
    const match = content.match(/baiminLongWriter:\s*`([\s\S]*?)`,/);

    if (match && match[1]) {
        const text = match[1];
        console.log(`Character count: ${text.length}`);

        // Also show a preview of what's being counted
        // console.log('--- Content Preview ---');
        // console.log(text.substring(0, 100) + '...');
        // console.log('... (truncated) ...');
        // console.log(text.substring(text.length - 100));
    } else {
        console.log('Could not find baiminLongWriter content');
    }
} catch (err) {
    console.error(err);
}
