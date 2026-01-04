const fs = require('fs');
const path = 'e:\\APP\\Novel\\预设\\鹿鹿预设\\Mur.鹿鹿 反重力预设 3.0.json';
const outputPath = 'e:\\APP\\Novel\\my-story\\extract_result.txt';

try {
    const data = fs.readFileSync(path, 'utf8');
    const json = JSON.parse(data);

    const targetNames = [
        "##",
        "###",
        "*",
        "/#",
        "/##",
        "/###",
        "/@",
        "@",
        "？？？",
        "？？？？？"
    ];

    const prompts = json.prompts || [];
    const foundModules = {};

    prompts.forEach(p => {
        // Exact match check
        if (targetNames.includes(p.name)) {
            if (!foundModules[p.name]) {
                foundModules[p.name] = [];
            }
            foundModules[p.name].push(p.content);
        }
    });

    let output = "Found modules analysis:\n";
    for (const name of targetNames) {
        if (foundModules[name]) {
            output += `Name: "${name}", Count: ${foundModules[name].length}\n`;
            foundModules[name].forEach((content, index) => {
                output += `  Instance ${index + 1} Length: ${content.length}\n`;
                output += `  Preview: ${content.substring(0, 50).replace(/\n/g, '\\n')}...\n`;
            });
        } else {
            output += `Name: "${name}" NOT FOUND\n`;
        }
        output += "-------------------\n";
    }

    output += "\nAll available prompt names:\n";
    const allNames = prompts.map(p => p.name).filter((v, i, a) => a.indexOf(v) === i);
    output += allNames.map(n => `"${n}"`).join(", ");

    fs.writeFileSync(outputPath, output, 'utf8');
    console.log("Extraction complete. Results saved to " + outputPath);

} catch (err) {
    console.error("Error:", err);
    fs.writeFileSync(outputPath, "Error: " + err.message, 'utf8');
}
