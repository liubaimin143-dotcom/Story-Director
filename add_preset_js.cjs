const fs = require('fs');
const path = 'e:\\APP\\Novel\\my-story\\src\\data\\luluPreset.js';
const contentPath = 'e:\\APP\\Novel\\my-story\\final_preset_content.txt';

try {
    let presetFile = fs.readFileSync(path, 'utf8');
    const newContent = fs.readFileSync(contentPath, 'utf8');

    // Check if identityReplacement already exists
    if (presetFile.includes('identityReplacement:')) {
        console.log('identityReplacement already exists in luluPreset.js. Updating it...');
        // Simple regex replace if it exists, assuming standard key: `value` format
        // But since it's large multiline, regex might be tricky.
        // Let's assume it's valid JS. 
        // Current file from view_file (step 175) DOES NOT have it.
        // So we can skip complex replacement logic for now and just append.
    }

    // Find the end of the PRESET object
    const lastBraceIndex = presetFile.lastIndexOf('};');
    if (lastBraceIndex === -1) {
        throw new Error('Could not find closing brace of PRESET object');
    }

    // Prepare text to insert
    const insertText = `
  identityReplacement: \`
${newContent}
\`,
`;

    // Insert before the last brace
    const updated = presetFile.substring(0, lastBraceIndex) + insertText + presetFile.substring(lastBraceIndex);

    fs.writeFileSync(path, updated, 'utf8');
    console.log('Successfully added identityReplacement to luluPreset.js');
    console.log('Content length added:', newContent.length);

} catch (err) {
    console.error('Error:', err);
}
