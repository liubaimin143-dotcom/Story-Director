const fs = require('fs');
const path = 'e:\\APP\\Novel\\预设\\鹿鹿预设\\Mur.鹿鹿 反重力预设 3.0.json';
const outputPath = 'e:\\APP\\Novel\\my-story\\final_preset_content.txt';

try {
    const data = fs.readFileSync(path, 'utf8');
    const json = JSON.parse(data);
    const prompts = json.prompts || [];

    // Helper to find content by name and approximate length
    function findContent(name, exactLength, tolerance = 5) {
        const findings = prompts.filter(p => p.name === name);
        if (findings.length === 0) return null;

        // If specific length requested, try to match it
        if (exactLength) {
            const match = findings.find(p => Math.abs(p.content.length - exactLength) <= tolerance);
            if (match) return match.content;
        }

        // Fallback to the first one or the longest one if multiple
        return findings.sort((a, b) => b.content.length - a.content.length)[0].content;
    }

    // Define the order and expected lengths from user request
    const modulesToFetch = [
        { name: "##", length: 6889 },
        { name: "###", length: 23 },
        { name: "*", length: 57 },
        { name: "/#", length: 762 },
        { name: "/##", length: 25 },
        { name: "/###", length: 21 },
        { name: "/@", length: 41 },
        { name: "@", length: 40 },
        { name: "？？？", length: 428 },
        { name: "？？？？？", length: 757 }
    ];

    let finalString = "";

    for (const mod of modulesToFetch) {
        const content = findContent(mod.name, mod.length);
        if (content) {
            // Escape backspaces for JS template string safety: \x08 -> \\b
            let safeContent = content.replace(/\x08/g, '\\b');
            // Escape backticks: ` -> combined with template string is tricky, usually \`
            safeContent = safeContent.replace(/`/g, '\\`');
            // Escape $ sign to avoid interpolation issues if any (though usually fine in this context, but safer)
            safeContent = safeContent.replace(/\$/g, '\\$');

            finalString += safeContent + "\n\n"; // Add spacing between modules
        } else {
            console.warn(`Warning: Could not find module "${mod.name}" with length ~${mod.length}`);
        }
    }

    fs.writeFileSync(outputPath, finalString, 'utf8');
    console.log(`Successfully created final content string. Length: ${finalString.length}`);

} catch (err) {
    console.error("Error:", err);
}
