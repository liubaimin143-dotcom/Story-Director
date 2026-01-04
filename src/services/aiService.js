import { DEER_PRESET } from '../data/presets/presets/deer';
import { MINGYUE_PRESET } from '../data/presets/presets/mingyue';
import { STITCH_MODULES } from '../data/stitchModules';
import { PRESET as LULU_PRESET } from '../data/luluPreset';
import { JAILBREAK_PRESETS } from '../data/luluPresetExtra';

/**
 * AI 服务
 * 负责调用 OpenAI 兼容的 API
 * 整合 Navbar 的 API 配置 + 导演模式的预设配置
 */

// 获取 API 配置（从 Navbar 保存的 localStorage）
export function getApiConfig() {
    try {
        const saved = localStorage.getItem('apiConfig');
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (e) {
        console.warn('Failed to load API config:', e);
    }
    return { type: 'openai', url: '', key: '' };
}

// 获取导演模式的 AI 配置（模型 + 预设选择）
export function getDirectorConfig() {
    try {
        const saved = localStorage.getItem('director-mode-config');
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (e) {
        console.warn('Failed to load director config:', e);
    }
    return null;
}

// 获取当前激活的预设模块状态
// 根据指定的预设类型(novel/chat/stitch)返回对应的模块配置
export function getPresetModuleStates(presetType = 'novel') {
    const directorConfig = getDirectorConfig();
    if (!directorConfig) return {};

    // 根据预设类型返回对应的模块状态
    if (presetType === 'chat') {
        return directorConfig.chatPresetState || {};
    }
    if (presetType === 'stitch') {
        return directorConfig.stitchPresetState || {};
    }
    return directorConfig.novelPresetState || {};
}

// 获取缝合模块的开关状态
export function getStitchModuleStates() {
    const directorConfig = getDirectorConfig();
    return directorConfig?.stitchModuleState || {};
}

// 获取底部破限模式
export function getJailbreakMode() {
    const directorConfig = getDirectorConfig();
    return directorConfig?.jailbreakMode || 'think';
}

// 获取 AI1 配置
export function getAI1Config() {
    const directorConfig = getDirectorConfig();
    return directorConfig?.ai1Config || { model: 'claude-opus-4.5-thinking', preset: 'novel' };
}

// 获取 AI2 配置
export function getAI2Config() {
    const directorConfig = getDirectorConfig();
    return directorConfig?.ai2Config || { model: 'claude-opus-4.5-thinking', preset: 'novel' };
}

// 获取 AI3 配置
export function getAI3Config() {
    const directorConfig = getDirectorConfig();
    return directorConfig?.ai3Config || { model: 'gemini-3-pro-high', preset: 'novel' };
}

// 适配内置预设格式为 API 格式
function adaptBuiltinPreset(builtin) {
    if (!builtin) return null;
    return {
        name: builtin.name,
        description: builtin.description,
        prompts: builtin.modules.map(m => ({
            identifier: m.id,
            name: m.name,
            content: m.content || '',
            tokenCount: m.tokens || 0,
            enabled: true, // 内置版默认全开，由 DirectorMode 过滤
            category: m.category
        }))
    };
}

/**
 * 加载预设数据（从后端 API）
 */
export async function loadPresetData(presetType) {
    // 1. 处理内置备份版
    if (presetType === 'deer-builtin') {
        return adaptBuiltinPreset(DEER_PRESET);
    }
    if (presetType === 'mingyue-builtin') {
        return adaptBuiltinPreset(MINGYUE_PRESET);
    }

    // 2. 处理服务器版
    const presetFiles = {
        deer: { folder: 'lulu', file: 'Mur鹿鹿 反重力预设 2. 0.json' },
        mingyue: { folder: 'mingyue', file: '明月秋青v5.0.json' },
    };

    const config = presetFiles[presetType];
    if (!config) {
        console.warn(`Unknown preset type: ${presetType}`);
        return null;
    }

    try {
        const response = await fetch(
            `http://localhost:3001/api/preset/${config.folder}/${config.file}`
        );
        const data = await response.json();
        if (data.success) {
            return data.data;
        }
    } catch (e) {
        console.error('Failed to load preset:', e);
    }
    return null;
}

/**
 * 根据模块状态构建系统提示
 * @param {Array} prompts - 预设的 prompts 数组
 * @param {Object} moduleStates - 模块启用状态 {identifier: boolean}
 */
export function buildSystemPrompt(prompts, moduleStates) {
    if (!prompts || prompts.length === 0) return '';

    const enabledPrompts = prompts.filter(p => {
        // 优先使用用户的配置，否则使用预设默认值
        const isEnabled = moduleStates[p.identifier] ?? p.enabled;
        return isEnabled && p.content;
    });

    // 按 role 分组并合并
    const systemContent = enabledPrompts
        .filter(p => p.role === 'system')
        .map(p => p.content)
        .join('\n\n');

    return systemContent;
}

/**
 * 构建完整的预设提示（包含鹿鹿预设 + 底部破限 + 缝合模块）
 * 这是实际发送给 AI 的完整系统提示
 * @param {string} presetType - 'novel' | 'chat' | 'stitch'
 * @returns {string} 完整的系统提示
 */
export function buildFullPresetPrompt(presetType = 'novel') {
    const parts = [];

    // 1. 获取鹿鹿预设的模块状态
    const moduleStates = getPresetModuleStates(presetType);

    // 2. 拼接启用的鹿鹿预设模块
    const luluModuleIds = [
        'systemPrompt', 'writingStyle', 'cot', 'wordCount', 'thirdPerson',
        'forbiddenWords', 'femaleVocab', 'maleVocab', 'roleRestriction',
        'preventAccidents', 'awakenKnowledge', 'identityReplacement', 'jailbreak35', 'antigravitySuffix'
    ];

    luluModuleIds.forEach(id => {
        if (moduleStates[id] && LULU_PRESET[id]) {
            parts.push(LULU_PRESET[id]);
        }
    });

    // 3. 添加底部破限
    const jailbreakMode = getJailbreakMode();
    if (jailbreakMode && JAILBREAK_PRESETS[jailbreakMode]) {
        parts.push(JAILBREAK_PRESETS[jailbreakMode]);
    }

    // 4. 如果是缝合模式，添加缝合模块
    if (presetType === 'stitch') {
        const stitchStates = getStitchModuleStates();
        Object.keys(stitchStates).forEach(id => {
            if (stitchStates[id] && STITCH_MODULES[id]) {
                parts.push(`\n<!-- 缝合模块: ${STITCH_MODULES[id].name} -->\n${STITCH_MODULES[id].content}`);
            }
        });
    }

    return parts.join('\n\n');
}

/**
 * 调用 AI API
 * @param {Object} options
 * @param {string} options.model - 模型名称
 * @param {string} options.systemPrompt - 系统提示
 * @param {Array} options.messages - 对话历史 [{role, content}]
 * @param {string} options.userMessage - 用户当前消息
 */
export async function callAI({ model, systemPrompt, messages = [], userMessage }) {
    const apiConfig = getApiConfig();

    if (!apiConfig.url || !apiConfig.key) {
        throw new Error('请先在设置中配置 API URL 和 Key');
    }

    // 构建请求消息
    const requestMessages = [];

    // 添加系统提示
    if (systemPrompt) {
        requestMessages.push({
            role: 'system',
            content: systemPrompt,
        });
    }

    // 添加历史消息
    messages.forEach(msg => {
        requestMessages.push({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.text,
        });
    });

    // 添加当前用户消息
    if (userMessage) {
        requestMessages.push({
            role: 'user',
            content: userMessage,
        });
    }

    // 规范化 URL 智能处理
    let baseUrl = apiConfig.url.replace(/\/$/, '');

    // 智能补全 /v1
    if (!baseUrl.includes('/v1') && !baseUrl.includes('azure') && !baseUrl.includes('workers.dev')) {
        baseUrl = `${baseUrl}/v1`;
    }

    const requestUrl = `${baseUrl}/chat/completions`;

    console.log('🔗 [AI Service] Final Request URL:', requestUrl);

    // 发送请求
    const response = await fetch(requestUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiConfig.key}`,
        },
        body: JSON.stringify({
            model: model,
            messages: requestMessages,
            temperature: 0.7,
            max_tokens: 4096,
        }),
    });

    if (!response.ok) {
        let errorText = await response.text().catch(() => response.statusText);
        // 尝试解析JSON错误
        try {
            const json = JSON.parse(errorText);
            if (json.error && json.error.message) {
                errorText = json.error.message;
            }
        } catch (e) { /* ignore */ }

        throw new Error(`API 请求失败 (${response.status}) [${requestUrl}]: ${errorText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
}

/**
 * 流式调用 AI API
 * @param {Object} options - 同 callAI
 * @param {Function} onChunk - 收到数据块时的回调
 */
export async function callAIStream({ model, systemPrompt, messages = [], userMessage }, onChunk) {
    const apiConfig = getApiConfig();

    if (!apiConfig.url || !apiConfig.key) {
        throw new Error('请先在设置中配置 API URL 和 Key');
    }

    // 构建请求消息
    const requestMessages = [];

    if (systemPrompt) {
        requestMessages.push({ role: 'system', content: systemPrompt });
    }

    messages.forEach(msg => {
        requestMessages.push({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.text,
        });
    });

    if (userMessage) {
        requestMessages.push({ role: 'user', content: userMessage });
    }

    // 规范化 URL 智能处理
    // 1. 去除末尾斜杠
    let baseUrl = apiConfig.url.replace(/\/$/, '');

    // 2. 智能补全 /v1 (如果用户没填且不是本地服务)
    // 大多数中转服务都需要 /v1，但如果是 localhost 或特殊地址则不强加
    if (!baseUrl.includes('/v1') && !baseUrl.includes('azure') && !baseUrl.includes('workers.dev')) {
        baseUrl = `${baseUrl}/v1`;
    }

    const requestUrl = `${baseUrl}/chat/completions`;

    console.log('🔗 [AI Service] Final Request URL:', requestUrl);

    const response = await fetch(requestUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiConfig.key}`,
        },
        body: JSON.stringify({
            model: model,
            messages: requestMessages,
            temperature: 0.7,
            max_tokens: 4096,
            stream: true,
        }),
    });

    if (!response.ok) {
        let errorText = await response.text().catch(() => response.statusText);
        // 尝试解析JSON错误
        try {
            const json = JSON.parse(errorText);
            if (json.error && json.error.message) {
                errorText = json.error.message;
            }
        } catch (e) { /* ignore */ }

        throw new Error(`API 请求失败 (${response.status}) [${requestUrl}]: ${errorText}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullContent = '';
    let buffer = '';

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // 使用 stream: true 来保持流式解码状态
        buffer += decoder.decode(value, { stream: true });

        // 按行分割
        const lines = buffer.split('\n');

        // 最后一行可能是不完整的，将其保留在 buffer 中等待下一次数据
        // 如果最后一行恰好是空行（完整结束），buffer 就会变成空字符串，这也没问题
        buffer = lines.pop();

        for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;

            if (trimmedLine.startsWith('data: ')) {
                const data = trimmedLine.slice(6);
                if (data === '[DONE]') continue;

                try {
                    const parsed = JSON.parse(data);
                    const content = parsed.choices?.[0]?.delta?.content || '';
                    if (content) {
                        fullContent += content;
                        onChunk(content, fullContent);
                    }
                } catch (e) {
                    console.warn('SSE Parse Error:', e);
                }
            }
        }
    }

    // 处理剩余的 buffer (通常 SSE 最后应该以 newline 结束，但以防万一)
    if (buffer && buffer.startsWith('data: ')) {
        try {
            const data = buffer.slice(6);
            if (data !== '[DONE]') {
                const parsed = JSON.parse(data);
                const content = parsed.choices?.[0]?.delta?.content || '';
                if (content) {
                    fullContent += content;
                    onChunk(content, fullContent);
                }
            }
        } catch (e) {
            console.warn('SSE Final Parse Error:', e);
        }
    }

    return fullContent;
}

export default {
    getApiConfig,
    getDirectorConfig,
    getPresetModuleStates,
    getStitchModuleStates,
    getJailbreakMode,
    getAI1Config,
    getAI2Config,
    getAI3Config,
    loadPresetData,
    buildSystemPrompt,
    buildFullPresetPrompt,
    callAIStream,
};

/**
 * AI1 (主脑) 系统提示增强
 * 强制 JSON 输出格式
 */
export function buildAI1SystemPrompt(baseSystemPrompt) {
    const jsonFormat = `
你必须严格遵守以下 JSON 格式输出，不要包含任何其他废话：

\`\`\`json
{
  "thought": "你的思考过程，包括策略分析、角色心理分析等",
  "script": [
    {
      "id": 1,
      "name": "李思雨",
      "changes": {
        "light": "🔴", 
        "stress": 85,
        "status": "极度恐惧",
        "stage": "崩溃前夕",
        "clothes": "衣衫不整"
      },
      "danmaku": "（针对接下来的剧情预热吐槽）"
    }
  ],
  "outline": "这里是给 AI2 (文豪) 的剧情大纲，包含具体的场景描写指导、对话要点、感官描写要求等。字数应在 500-1000 字之间。"
}
\`\`\`

注意：
1. "script" 数组中只包含状态发生变化的角色。
2. "outline" 必须足够详细，以便 AI2 据此直接写作。
`;
    return `${baseSystemPrompt}\n\n${jsonFormat}`;
}

/**
 * 提取 JSON 内容
 * 支持标准 JSON 和 ```json ``` 代码块
 */
export function extractJSON(text) {
    if (!text) return null;

    // 1. 预处理：去除 <think> 标签 (Claude/DeepSeek 等思考过程)
    let cleanText = text.replace(/<(think|thinking|thought)>[\s\S]*?<\/\1>/gi, '').trim();

    // 2. 尝试从 Markdown 代码块提取
    const codeBlockRegex = /```(?:json)?\s*(\{[\s\S]*?\})\s*```/i;
    const match = cleanText.match(codeBlockRegex);
    if (match) {
        try {
            return JSON.parse(match[1]);
        } catch (e) {
            console.warn('Failed to parse JSON from code block:', e);
        }
    }

    // 3. 尝试提取最外层的大括号内容
    // 从第一个 '{' 到最后一个 '}'
    const startIndex = cleanText.indexOf('{');
    const endIndex = cleanText.lastIndexOf('}');

    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
        const potentialJson = cleanText.substring(startIndex, endIndex + 1);
        try {
            return JSON.parse(potentialJson);
        } catch (e) {
            console.warn('Failed to parse bracketed content:', e);
            // 尝试修复常见错误 (如末尾逗号) - 简单尝试
            try {
                // 这是一个非常粗糙的修复，但在某些情况下有效
                const fixed = potentialJson.replace(/,\s*}/g, '}');
                return JSON.parse(fixed);
            } catch (e2) {/* ignore */ }
        }
    }

    // 4. 最后尝试直接解析 (万一原本就是纯 JSON)
    try {
        return JSON.parse(cleanText);
    } catch (e) {
        // failed
    }

    return null;
}

/**
 * AI2 (文豪) 后台写作调用
 * 接收 AI1 的大纲，流式生成正文
 */
export async function callAI2Stream({ model, outline, presetPrompts = [] }, onChunk) {
    const apiConfig = getApiConfig();
    const systemPrompt = `你是一个纯文学风格的写作 AI (文豪)。
你的任务是根据主脑 (AI1) 提供的剧情大纲，撰写具体的互动小说正文。

**写作要求**：
1. 文风优美，描写细腻，注重感官体验。
2. 严格遵循大纲的剧情走向。
3. 不需要输出任何解释或对话，直接输出小说正文。
4. 使用 Markdown 格式。

${presetPrompts.join('\n\n')}
`;

    const userMessage = `请根据以下大纲写作：\n\n${outline}`;

    return callAIStream({
        model: model,
        systemPrompt: systemPrompt,
        messages: [],
        userMessage: userMessage,
    }, onChunk);
}

// ----------------------------------------------------------------------
// 正则脚本扩展功能
// ----------------------------------------------------------------------

const PRESET_API_BASE = 'http://localhost:3001';

// 获取正则脚本
export async function getRegexScripts(folderName = '明月秋清预设') {
    try {
        const response = await fetch(`${PRESET_API_BASE}/api/regex-scripts`);
        if (!response.ok) return [];
        const json = await response.json();
        if (!json.success) return [];

        // 筛选目标文件夹的脚本（或 source 包含关键词）
        // 这里的筛选逻辑要稍微宽容一点，因为api返回名字可能不完全一致
        let scripts = json.data.filter(s =>
            (s.folderName && s.folderName.includes('明月')) ||
            (s.source && s.source.includes('明月'))
        );

        // 智能筛选 (按需加载 Logic)
        // 1. 如果存在美化版 (01, 03c, 04a)，则排除对应的隐藏/简化版 (00, 03a, 03b, 04b)
        const hasPrettyCoT = scripts.some(s => s.name.includes('01-思维链完整'));
        const hasPrettySum = scripts.some(s => s.name.includes('03c-小总结美化'));
        const hasPrettyTucao = scripts.some(s => s.name.includes('04a-吐槽剧场美化'));

        scripts = scripts.filter(s => {
            if (hasPrettyCoT && s.name.includes('00-去除思维链')) return false;
            if (hasPrettySum && (s.name.includes('03a') || s.name.includes('03b'))) return false;
            if (hasPrettyTucao && s.name.includes('04b')) return false;
            return true;
        });

        // 排序
        return scripts.sort((a, b) => a.name.localeCompare(b.name));
    } catch (e) {
        console.error("Failed to load regex scripts:", e);
        return [];
    }
}

// 解析正则字符串 "/pattern/flags" -> RegExp 对象
function parseRegex(regexStr) {
    if (!regexStr) return null;
    try {
        const match = regexStr.match(/^\/(.*?)\/([gimsuy]*)$/);
        if (match) {
            return new RegExp(match[1], match[2]);
        }
        return new RegExp(regexStr, 'g');
    } catch (e) {
        console.error("Invalid regex:", regexStr, e);
        return null;
    }
}

// 应用正则替换
export function applyRegexScripts(text, scripts) {
    if (!text || !scripts || scripts.length === 0) return text;

    let processed = text;

    // 按 placement 筛选，这里我们默认处理 Output (placement=[2] or empty)
    // 如果 placement 包含 1 (Input)，则跳过 (除非专门指明处理 Input)
    const outputScripts = scripts.filter(s => !s.placement || s.placement.length === 0 || s.placement.includes(2));

    for (const script of outputScripts) {
        if (script.disabled) continue;

        // 解析 Regex
        const regex = parseRegex(script.findRegex);
        if (!regex) continue;

        try {
            // 执行替换
            // 注意: replaceString 可能是空字符串
            const replacement = script.replaceString || '';
            processed = processed.replace(regex, replacement);
        } catch (e) {
            console.error(`Error applying script ${script.name}:`, e);
        }
    }
    return processed;
}
