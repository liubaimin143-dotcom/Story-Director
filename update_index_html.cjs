const fs = require('fs');
const path = require('path');

const indexHtmlPath = 'e:\\APP\\Novel\\fawn-chat\\index.html';
const contentPath = 'e:\\APP\\Novel\\my-story\\final_preset_content.txt';

try {
    let indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
    const newContent = fs.readFileSync(contentPath, 'utf8');

    // Define the start marker for the identityReplacement property
    const startMarker = 'identityReplacement: `';
    const startIndex = indexHtml.indexOf(startMarker);

    if (startIndex === -1) {
        throw new Error('Could not find identityReplacement start marker.');
    }

    // Determine where the content starts (after the backtick)
    const contentStartIndex = startIndex + startMarker.length;

    // Find the end marker: a backtick followed by a comma (`,)
    // We search starting from contentStartIndex to ensure we find the closing one
    // Note: The new content might contain escaped backticks (\`), but the closing one should be unescaped.
    // However, in the JS file context, it's just a backtick character.
    // We assume the current content doesn't have unescaped backticks inside it.

    // To be safe, look for `,\r\n` or `,\n` or just `,` if it's compact?
    // Based on previous view_file: `</standard_input>\`,\n\n`
    const endIndex = indexHtml.indexOf('`,', contentStartIndex);

    if (endIndex === -1) {
        throw new Error('Could not find identityReplacement end marker.');
    }

    // Perform the replacement
    // We keep everything before contentStartIndex, insert newContent, and keep everything from endIndex
    const updatedHtml = indexHtml.substring(0, contentStartIndex) +
        newContent +
        indexHtml.substring(endIndex);

    fs.writeFileSync(indexHtmlPath, updatedHtml, 'utf8');
    console.log('Successfully updated identityReplacement in index.html');
    console.log(`Replaced content length: ${endIndex - contentStartIndex}`);
    console.log(`New content length: ${newContent.length}`);

} catch (err) {
    console.error('Error updating index.html:', err);
    process.exit(1);
}
