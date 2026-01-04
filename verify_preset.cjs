const fs = require('fs');
const path = 'e:\\APP\\Novel\\my-story\\src\\data\\luluPreset.js';

try {
    const content = fs.readFileSync(path, 'utf8');

    // Naively extract between `identityReplacement: \`` and `\`,` matching the structure I wrote
    // Note: I wrote `identityReplacement: \`\n<...>`

    const startMarker = 'identityReplacement: `';
    const startIndex = content.indexOf(startMarker);

    if (startIndex === -1) {
        console.log('Error: identityReplacement not found in file!');
        process.exit(1);
    }

    const valStart = startIndex + startMarker.length;
    // Find next backtick... 
    // Wait, the content itself contains backticks (escaped as \`).
    // The closing backtick should be followed by `,\n` or just `,`
    // I added `\``, then `,\n` in my script.

    // Let's assume the string ends at the last backtick before `,\n` or `};`
    // My previous script wrote: `identityReplacement: \`${newContent}\`,\n`

    // We can count from valStart until we hit a backtick that is NOT preceded by a backslash?
    // Or just look for the known end sequence.

    // Be careful with newlines.

    const sub = content.substring(valStart);
    // Rough search for ending
    const endIndex = sub.lastIndexOf('`,');

    if (endIndex === -1) {
        console.log('Error: Closing marker not found!');
        process.exit(1);
    }

    const extracted = sub.substring(0, endIndex);

    // The content in file has escaped characters (e.g. \\` for `).
    // The user asked for "total character count" which usually means the length of the string *value*.
    // So I should unescape it to get real length? Or just report the file content length?
    // The user's original "9111" (or similar) was the raw content length before escaping probably?
    // Wait, step 115 view_file showed 9083 bytes for final_preset_content.txt.
    // Step 127 said 9111 bytes after I re-ran the builder.
    // That builder already escaped the content.
    // So the content inside `luluPreset.js` should match exactly that 9111 bytes (plus maybe lead/trail newline).

    console.log(`Extracted raw length in file: ${extracted.length}`);

    // If I unescape:
    // \\` -> `
    // \\b -> \b
    // \\$ -> $
    const unescaped = extracted.replace(/\\`/g, '`').replace(/\\b/g, '\b').replace(/\\\$/g, '$');
    console.log(`Unescaped length (approx actual string value): ${unescaped.length}`);

    // Also check trimming
    console.log(`Trimmed unescaped length: ${unescaped.trim().length}`);

} catch (e) {
    console.error(e);
}
