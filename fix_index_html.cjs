const fs = require('fs');
const path = require('path');

const indexHtmlPath = 'e:\\APP\\Novel\\fawn-chat\\index.html';
const contentPath = 'e:\\APP\\Novel\\my-story\\final_preset_content.txt';

try {
    let indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
    const newContent = fs.readFileSync(contentPath, 'utf8');

    // Marker for the property start
    const startMarker = 'identityReplacement: `';
    const startIndex = indexHtml.indexOf(startMarker);

    if (startIndex === -1) {
        throw new Error('Could not find identityReplacement start marker.');
    }
    const contentStartIndex = startIndex + startMarker.length;

    // Marker for the object end
    // We assume 8 spaces indentation based on previous view_file
    const objectEndMarker = '\n        };';
    const objectEndIndex = indexHtml.indexOf(objectEndMarker, startIndex);

    if (objectEndIndex === -1) {
        throw new Error('Could not find PRESET object end marker.');
    }

    // Find the last backtick before the object end
    // We assume the property value ends with a backtick (and optionally a comma)
    const substringToCheck = indexHtml.substring(startIndex, objectEndIndex);
    const lastBacktickRelativeIndex = substringToCheck.lastIndexOf('`');

    if (lastBacktickRelativeIndex === -1 || lastBacktickRelativeIndex < startMarker.length) {
        throw new Error('Could not find closing backtick for identityReplacement.');
    }

    const contentEndIndex = startIndex + lastBacktickRelativeIndex;

    // Perform replacement
    const updatedHtml = indexHtml.substring(0, contentStartIndex) +
        newContent +
        indexHtml.substring(contentEndIndex);

    fs.writeFileSync(indexHtmlPath, updatedHtml, 'utf8');
    console.log('Successfully fixed identityReplacement in index.html');
    console.log(`Replaced content length: ${contentEndIndex - contentStartIndex}`);
    console.log(`New content length: ${newContent.length}`);

} catch (err) {
    console.error('Error fixing index.html:', err);
    process.exit(1);
}
