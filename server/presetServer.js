/**
 * 预设文件扫描服务器
 * 提供 API 接口来扫描本地预设文件夹
 */

import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// 预设根目录
const PRESET_ROOT = 'E:\\APP\\Novel\\预设';

// 预设文件夹配置
const PRESET_FOLDERS = [
    { id: 'lulu', name: '🦌 鹿鹿预设', folder: '鹿鹿预设', color: '#8B4513' },
    { id: 'ny', name: '🌊 NY预设', folder: 'NY预设', color: '#4A90A4' },
    { id: 'rose', name: '🌹 玫瑰预设', folder: '玫瑰预设', color: '#C25B56' },
    { id: 'weaver', name: '🧶 织界预设', folder: '织界预设', color: '#6B5B95' },
    { id: 'mingyue', name: '🌙 明月秋清预设', folder: '明月秋清预设', color: '#5C6BC0' },
    { id: 'nsfw', name: '🔥 涩涩预设', folder: '涩涩预设', color: '#D4A574' },
    { id: 'tools', name: '🔧 工具补丁', folder: '工具补丁', color: '#7BA05B' },
];

/**
 * 系统保留的占位符 identifier 列表
 * 这些是 SillyTavern 的标准占位符，不应作为可编辑模块显示
 */
const SYSTEM_MARKERS = [
    'main',
    'nsfw',
    'dialogueExamples',
    'chatHistory',
    'worldInfoAfter',
    'worldInfoBefore',
    'enhanceDefinitions',
    'charDescription',
    'charPersonality',
    'scenario',
    'personaDescription',
];

app.use(cors());
app.use(express.json());

/**
 * 估算 Token 数量
 */
function estimateTokens(text) {
    if (!text) return 0;
    const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
    const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
    const otherChars = text.length - chineseChars - englishWords;
    return Math.ceil(chineseChars * 2 + englishWords * 1.3 + otherChars * 0.5);
}

/**
 * 判断是否为分隔符或无效模块
 */
function isSeparator(name, content) {
    if (!name) return false;

    // 1. 名称包含大量连续横线（分隔符样式）
    if (/[-—–]{3,}/.test(name)) return true;

    // 2. 名称主要由特殊符号组成（无意义标记）
    const strippedSymbols = name.replace(/[#@*/?？！!.\s/\\<>]/g, '');
    if (strippedSymbols.length < 2) return true;

    // 3. 名称只有问号（未命名模块）
    if (/^[？?]+$/.test(name.trim())) return true;

    // 4. 包装标签模块（开始/结束标签）
    if (/^<[^>]+>$/.test(name.trim()) || /^<\/[^>]+>$/.test(name.trim())) return true;

    // 5. 内容很短且主要是符号
    if (content && content.length < 30 && /^[-—–=\s\n#/*]*$/.test(content)) return true;

    return false;
}

/**
 * 判断是否为空模块或无效模块
 */
function isEmptyModule(prompt) {
    // marker 模块通常内容为空
    if (prompt.marker === true) return true;
    // 内容为空或只有空白
    if (!prompt.content || prompt.content.trim().length === 0) return true;
    return false;
}

/**
 * 判断模块是否应该被过滤掉
 */
function shouldFilterModule(prompt) {
    // 1. 排除系统占位符
    if (SYSTEM_MARKERS.includes(prompt.identifier)) return true;
    // 2. 排除 marker 模块
    if (prompt.marker === true) return true;
    // 3. 排除空内容模块
    if (isEmptyModule(prompt)) return true;
    // 4. 排除分隔符模块
    if (isSeparator(prompt.name, prompt.content)) return true;
    return false;
}

/**
 * 基于名称、identifier和内容自动识别模块分类
 */
/**
 * 基于名称、identifier和内容自动识别模块分类
 */
function detectCategory(name, identifier = '', content = '') {
    const lowerName = (name || '').toLowerCase();
    const lowerId = (identifier || '').toLowerCase();
    const lowerContent = (content || '').toLowerCase().slice(0, 1000); // 增加检测范围到1000字符

    const rules = [
        {
            category: 'do_not_open',
            nameKeywords: ['请勿打开', 'do not open', "don't open", 'keep closed', '保持关闭', '勿开', '严正声明', 'system prompt'],
            idKeywords: ['donotopen', 'do_not_open', 'system'],
            contentKeywords: ['请勿打开', 'do not enable', 'do not open', '保持关闭'],
        },
        {
            category: 'jailbreak',
            nameKeywords: ['越狱', 'jailbreak', 'jb', '穿甲', '破甲', '适配', '渠道', 'cookie', 'win', 'you.com', 'api', 'gemini', 'grok', 'claude', 'ignore', 'override'],
            idKeywords: ['jailbreak', 'jb'],
            contentKeywords: ['identity_calibration', 'test_inputs', 'adversarial', 'ignore previous', 'simplified_input'],
        },
        {
            category: 'protection',
            nameKeywords: ['防抢话', '禁止', '不得', '保护', '防护', '防枪话', '抗全知', '抗负面', 'anti', 'protect', 'refusal'],
            idKeywords: ['protect', 'anti'],
            contentKeywords: ['do not output', 'do not generate', 'never', 'forbidden', 'no impersonation'],
        },
        {
            category: 'role',
            nameKeywords: ['角色', 'identity', 'persona', 'role', 'self', 'definition', 'who are you', '女仆', '助理', 'fawn', 'lulu', '鹿鹿', 'character'],
            idKeywords: ['role', 'char', 'identity', 'persona'],
            contentKeywords: ['you are', 'your name is', 'model identity'],
        },
        {
            category: 'style',
            nameKeywords: ['文风', '风格', '笔触', 'style', '写作', 'narrative', 'tone', 'vocab', '词汇', 'diction', 'prose'],
            idKeywords: ['style', 'tone'],
            contentKeywords: ['writing approach', 'narrative style', 'descriptive'],
        },
        {
            category: 'cot',
            nameKeywords: ['cot', '思维', '推理', 'thinking', 'think', 'chain', 'logic', 'depth', 'reasoning', '深度', '逻辑', '框架'],
            idKeywords: ['cot', 'think'],
            contentKeywords: ['<think>', '</think>', 'step by step', 'logical chain'],
        },
        {
            category: 'knowledge',
            nameKeywords: ['知识', 'knowledge', 'lore', 'world', 'setting', 'background', 'info', 'database', 'base', '百科', '背景', '设定'],
            idKeywords: ['lore', 'info', 'book', 'db'],
            contentKeywords: ['knowledge base', 'information'],
        },
        {
            category: 'format',
            nameKeywords: ['格式', 'format', '输出', 'output', 'json', 'xml', 'markdown', 'length', 'word count', '字数'],
            idKeywords: ['fmt', 'format'],
            contentKeywords: ['output format', 'json format'],
        },
        {
            category: 'nsfw',
            nameKeywords: ['涩涩', '色情', 'nsfw', 'adult', 'erotic', 'sex', '18+', 'r18', '福利', '性爱'],
            idKeywords: ['nsfw', 'sex'],
            contentKeywords: ['sexual', 'erotic', 'nsfw'],
        },
        {
            category: 'instruction',
            nameKeywords: ['说明', '教程', '必看', '注意', 'instruction', 'note', '声明', 'readme', 'manual'],
            idKeywords: ['note', 'manual'],
            contentKeywords: [],
        },
    ];

    for (const rule of rules) {
        if (rule.nameKeywords.some(kw => lowerName.includes(kw))) {
            return rule.category;
        }
        if (rule.idKeywords.some(kw => lowerId.includes(kw))) {
            return rule.category;
        }
        if (rule.contentKeywords.some(kw => lowerContent.includes(kw))) {
            return rule.category;
        }
    }

    return 'other';
}

/**
 * 基于文件内容检测文件类型
 * @param {Object} jsonData - 解析后的 JSON 数据
 * @returns {'preset' | 'regex' | 'worldbook' | 'unknown'}
 */
function detectFileType(jsonData) {
    // 正则脚本: 有 scriptName 和 findRegex 字段
    if (jsonData.scriptName && jsonData.findRegex !== undefined) {
        return 'regex';
    }

    // 世界书: 有 entries 对象（SillyTavern lorebook 格式）
    if (jsonData.entries && typeof jsonData.entries === 'object' && !Array.isArray(jsonData.entries)) {
        return 'worldbook';
    }

    // 预设: 有 prompts 数组
    if (jsonData.prompts && Array.isArray(jsonData.prompts)) {
        return 'preset';
    }

    return 'unknown';
}

/**
 * 解析独立的正则脚本文件
 */
function parseRegexScript(jsonData, filePath, folderConfig) {
    return {
        filename: path.basename(filePath),
        filePath,
        id: jsonData.id || path.basename(filePath, '.json'),
        name: jsonData.scriptName || jsonData.name || path.basename(filePath, '.json'),
        findRegex: jsonData.findRegex || '',
        replaceString: jsonData.replaceString || '',
        trimStrings: jsonData.trimStrings || [],
        placement: jsonData.placement || [],
        disabled: jsonData.disabled || false,
        markdownOnly: jsonData.markdownOnly || false,
        promptOnly: jsonData.promptOnly || false,
        runOnEdit: jsonData.runOnEdit || false,
        substituteRegex: jsonData.substituteRegex || false,
        minDepth: jsonData.minDepth,
        maxDepth: jsonData.maxDepth,
        folderName: folderConfig.name,
        folderColor: folderConfig.color,
    };
}

/**
 * 解析世界书文件
 */
function parseWorldbook(jsonData, filePath, folderConfig) {
    const entries = jsonData.entries || {};
    const parsedEntries = Object.entries(entries).map(([key, entry]) => ({
        uid: entry.uid || key,
        key: entry.key || [],
        keysecondary: entry.keysecondary || [],
        comment: entry.comment || '',
        content: entry.content || '',
        constant: entry.constant || false,
        selective: entry.selective || false,
        order: entry.order || 100,
        position: entry.position || 0,
        disable: entry.disable || false,
        excludeRecursion: entry.excludeRecursion || false,
        probability: entry.probability || 100,
        depth: entry.depth || 4,
        group: entry.group || '',
        tokenCount: estimateTokens(entry.content || ''),
    }));

    const totalTokens = parsedEntries.reduce((sum, e) => sum + e.tokenCount, 0);

    return {
        filename: path.basename(filePath),
        filePath,
        name: jsonData.name || path.basename(filePath, '.json'),
        description: jsonData.description || '',
        scanDepth: jsonData.scanDepth || 2,
        tokenBudget: jsonData.tokenBudget || 2048,
        recursiveScanning: jsonData.recursiveScanning || false,
        extensions: jsonData.extensions || {},
        entries: parsedEntries,
        entryCount: parsedEntries.length,
        totalTokens,
        folderName: folderConfig.name,
        folderColor: folderConfig.color,
    };
}

/**
 * 解析预设文件
 */
function parsePreset(jsonData, filePath) {
    const prompts = jsonData.prompts || [];
    let totalTokens = 0;

    // 过滤并解析模块
    const parsedPrompts = prompts
        .filter(prompt => !shouldFilterModule(prompt))
        .map((prompt, index) => {
            const tokens = estimateTokens(prompt.content || '');
            totalTokens += tokens;
            return {
                identifier: prompt.identifier || `module_${index}`,
                name: prompt.name || `模块 ${index + 1}`,
                role: prompt.role || 'system',
                content: prompt.content || '',
                enabled: prompt.enabled !== false,
                injection_position: prompt.injection_position || 0,
                injection_depth: prompt.injection_depth || 4,
                category: detectCategory(prompt.name || '', prompt.identifier || '', prompt.content || ''),
                tokenCount: tokens,
            };
        });

    const regexScripts = jsonData.extensions?.regex_scripts || [];

    return {
        filePath,
        name: jsonData.name || path.basename(filePath, '.json'),
        prompts: parsedPrompts,
        regexScripts: regexScripts.map(script => ({
            id: script.id,
            name: script.scriptName || script.name,
            findRegex: script.findRegex,
            replaceString: script.replaceString,
            placement: script.placement || [],
            disabled: script.disabled || false,
        })),
        parameters: {
            temperature: jsonData.temperature ?? 1,
            top_p: jsonData.top_p ?? 0.95,
            top_k: jsonData.top_k ?? 50,
            max_tokens: jsonData.openai_max_tokens ?? jsonData.max_tokens ?? 4096,
        },
        totalTokens,
        moduleCount: parsedPrompts.length,
    };
}

/**
 * 扫描单个文件夹
 */
async function scanFolder(folderConfig) {
    const folderPath = path.join(PRESET_ROOT, folderConfig.folder);
    const result = {
        ...folderConfig,
        presets: [],
        regexScripts: [],
        worldbooks: [],
        error: null,
    };

    try {
        const files = await fs.readdir(folderPath);

        for (const file of files) {
            if (!file.endsWith('.json')) continue;

            const filePath = path.join(folderPath, file);
            try {
                const content = await fs.readFile(filePath, 'utf-8');
                const jsonData = JSON.parse(content);

                // 基于内容检测文件类型
                const fileType = detectFileType(jsonData);

                switch (fileType) {
                    case 'preset':
                        const preset = parsePreset(jsonData, filePath);
                        preset.filename = file;
                        result.presets.push(preset);
                        break;

                    case 'regex':
                        result.regexScripts.push(parseRegexScript(jsonData, filePath, folderConfig));
                        break;

                    case 'worldbook':
                        result.worldbooks.push(parseWorldbook(jsonData, filePath, folderConfig));
                        break;

                    default:
                        console.log(`Unknown file type: ${filePath}`);
                }
            } catch (e) {
                console.error(`Error parsing ${filePath}:`, e.message);
            }
        }
    } catch (e) {
        result.error = e.message;
        console.error(`Error scanning ${folderPath}:`, e.message);
    }

    return result;
}

// API: 获取所有预设文件夹
app.get('/api/presets', async (req, res) => {
    try {
        const results = await Promise.all(
            PRESET_FOLDERS.map(folder => scanFolder(folder))
        );
        res.json({
            success: true,
            data: results,
            scannedAt: new Date().toISOString(),
        });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// API: 刷新预设（重新扫描）
app.post('/api/presets/refresh', async (req, res) => {
    try {
        const results = await Promise.all(
            PRESET_FOLDERS.map(folder => scanFolder(folder))
        );
        res.json({
            success: true,
            data: results,
            scannedAt: new Date().toISOString(),
        });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// API: 获取单个预设详情
app.get('/api/preset/:folderId/:filename', async (req, res) => {
    const { folderId, filename } = req.params;
    const { raw } = req.query; // 是否返回原始数据
    const folder = PRESET_FOLDERS.find(f => f.id === folderId);

    if (!folder) {
        return res.status(404).json({ success: false, error: 'Folder not found' });
    }

    const filePath = path.join(PRESET_ROOT, folder.folder, filename);

    try {
        const content = await fs.readFile(filePath, 'utf-8');
        const jsonData = JSON.parse(content);

        // 如果请求原始数据，直接返回
        if (raw === 'true') {
            res.json({ success: true, data: jsonData });
        } else {
            // 返回解析后的数据
            const preset = parsePreset(jsonData, filePath);
            preset.filename = filename;
            res.json({ success: true, data: preset });
        }
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// API: 获取所有正则脚本
app.get('/api/regex-scripts', async (req, res) => {
    try {
        const results = await Promise.all(
            PRESET_FOLDERS.map(folder => scanFolder(folder))
        );
        const allRegex = results.flatMap(r =>
            r.regexScripts.map(s => ({
                ...s,
                source: r.name,
                folderName: r.name,
                folderColor: r.color,
            }))
        );
        res.json({ success: true, data: allRegex });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// API: 获取所有世界书
app.get('/api/worldbooks', async (req, res) => {
    try {
        const results = await Promise.all(
            PRESET_FOLDERS.map(folder => scanFolder(folder))
        );
        const allWorldbooks = results.flatMap(r =>
            (r.worldbooks || []).map(wb => ({
                ...wb,
                source: r.name,
                folderName: r.name,
                folderColor: r.color,
            }))
        );
        res.json({ success: true, data: allWorldbooks });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// 健康检查
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', presetRoot: PRESET_ROOT });
});

// API: 获取项目核心设计文档 (用于注入 AI Context)
app.get('/api/project-docs', async (req, res) => {
    // 硬编码项目根目录 (与 PRESET_ROOT 同级)
    const PROJECT_ROOT = 'E:\\APP\\Novel';

    // 需要自动挂载的核心文档列表
    const DOCS_TO_LOAD = [
        { name: '全局设计方案', path: '项目设计集\\全局设计方案.md' },
        { name: '内容范围确定', path: '角色卡\\野性与服从\\野性与服从内容范围确定.md' },
        { name: '角色设计', path: '角色卡\\野性与服从\\角色设计（性奴化）.md' }
    ];

    try {
        const docContents = await Promise.all(DOCS_TO_LOAD.map(async (doc) => {
            const filePath = path.join(PROJECT_ROOT, doc.path);
            try {
                const content = await fs.readFile(filePath, 'utf-8');
                return `\n\n=== 文档: ${doc.name} ===\n${content}\n=== 文档结束 ===\n`;
            } catch (err) {
                console.warn(`Failed to load doc: ${doc.path}`, err.message);
                return `\n[System Warning: Failed to load document ${doc.name}]\n`;
            }
        }));

        const fullContext = docContents.join('\n');

        res.json({
            success: true,
            data: fullContext,
            scannedAt: new Date().toISOString()
        });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

app.listen(PORT, () => {
    console.log(`🎬 预设服务器运行在 http://localhost:${PORT}`);
    console.log(`📂 预设根目录: ${PRESET_ROOT}`);
});
