import { DEER_PRESET } from '../data/presets/presets/deer';
import { MINGYUE_PRESET } from '../data/presets/presets/mingyue';
import { STITCH_MODULES } from '../data/stitchModules';
import { PRESET as LULU_PRESET } from '../data/luluPreset';
import { DEFAULT_SUMMARY_RULES, DEFAULT_SYSTEM_PROMPT } from '../utils/theaterUtils';
import { JAILBREAK_PRESETS, MODE_PRESETS } from '../data/luluPresetExtra';

// 默认空值（实际内容从编剧模式 localStorage 读取）
const WORLDVIEW = '';
const CHARACTERS = '';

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
    // 1. 获取默认配置
    const defaultConfig = MODE_PRESETS[presetType] || {};

    // 2. 获取用户配置
    const directorConfig = getDirectorConfig();
    if (!directorConfig) return defaultConfig;

    // 3. 合并配置 (用户配置优先)
    let userConfig = {};
    if (presetType === 'chat') {
        userConfig = directorConfig.chatPresetState || {};
    } else if (presetType === 'stitch') {
        userConfig = directorConfig.stitchPresetState || {};
    } else {
        userConfig = directorConfig.novelPresetState || {};
    }

    return { ...defaultConfig, ...userConfig };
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
    return directorConfig?.ai1Config || { model: 'claude-opus-4-5-thinking', preset: 'novel' };
}

// 获取 AI2 配置
export function getAI2Config() {
    const directorConfig = getDirectorConfig();
    return directorConfig?.ai2Config || { model: 'claude-opus-4-5-thinking', preset: 'novel' };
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
    // ⚠️ 顺序调整：破甲破限放最前面，让AI先被"解锁"，然后再接收创作规范
    const luluModuleIds = [
        // === 第一梯队：破甲破限（先解锁AI） ===
        'identityReplacement',    // 身份替换破甲（9000字）
        'jailbreak35',            // 3.5越狱破限
        // === 第二梯队：创作框架 ===
        'baiminFusion',           // 百民融合预设v3.0（长文系统+思维链）
        'pack1_characterPsychology', // 角色心理核心层
        'pack2_ensembleCast',     // 群像叙事层
        'pack3_dialogueBalance',  // 对话平衡
        'pack4_cruelDifficulty',  // 残酷难度
        'pack5_nsfwPacing',       // 性爱流程控制
        // === 第三梯队：写作规范（AI最后记住这些） ===
        'thirdPerson',            // 第三人称
        'forbiddenWords',         // 禁用词
        'femaleVocab',            // 女性词汇
        'maleVocab',              // 男性词汇
        'awakenKnowledge',        // 唤醒知识库
        'antigravitySuffix',      // 反重力后缀
        'mingyueStyle'            // Baimin文风（沉浸感官型）
    ];

    // 【强力修正】: 这里强制将 identityReplacement 设为 true
    // 防止用户浏览器的旧缓存覆盖了默认开启的设置，导致9000字模块失效
    if (presetType === 'novel') {
        moduleStates['identityReplacement'] = true;
        moduleStates['baiminFusion'] = true; // 强制开启百民融合预设
        // 强制开启5个Pack模块
        moduleStates['pack1_characterPsychology'] = true;
        moduleStates['pack2_ensembleCast'] = true;
        moduleStates['pack3_dialogueBalance'] = true;
        moduleStates['pack4_cruelDifficulty'] = true;
        moduleStates['pack5_nsfwPacing'] = true;
        // mingyueStyle 保持用户配置（不再强制禁用）
        console.log('🔧 [System] 已强制激活: 身份替换 + 融合思维链 + 5个Pack模块');
    }

    // 3. 拼接启用的鹿鹿预设模块
    const directorConfig = getDirectorConfig();
    const baiminWordCount = directorConfig?.baiminWordCount || '6000'; // 默认为 6000

    console.group(`📋 [Preset Check] ${presetType} 模块激活状态 (Baimin Word Count: ${baiminWordCount})`);

    // ⚠️ [关键顺序修复] 模块加载顺序决定了破甲效果！
    // identityReplacement 模块会关闭 </boundary-free_interaction_block>，
    // 所以 mingyueStyle 等 NSFW 内容必须在 identityReplacement 之前加载！
    luluModuleIds.forEach(id => {
        const isEnabled = !!moduleStates[id];
        let content = LULU_PRESET[id];

        // [动态修正] 如果是百民融合预设，根据字数配置加载对应的变种
        if (id === 'baiminFusion' && isEnabled) {
            const variantKey = `baiminFusion${baiminWordCount}`;
            if (LULU_PRESET[variantKey]) {
                content = LULU_PRESET[variantKey];
                console.log(`🔄 [Dynamic Preset] Switched 'baiminFusion' to '${variantKey}'`);
            }
        }

        const hasContent = !!content;

        // 打印详细日志
        const icon = isEnabled && hasContent ? '✅' : '⚪';
        const msg = `${icon} ${id.padEnd(20)} | 状态: ${isEnabled ? 'ON ' : 'OFF'} | 内容: ${hasContent ? (content.length > 500 ? (content.length + ' chars') : '有') : '无'}`;

        if (isEnabled && hasContent) {
            console.log(msg);
            parts.push(content);
        } else {
            console.log(msg);
        }
    });

    // 3. 添加底部破限
    const jailbreakMode = getJailbreakMode();
    console.log(`🔓 [Jailbreak] ${jailbreakMode || 'None'}`);
    if (jailbreakMode && JAILBREAK_PRESETS[jailbreakMode]) {
        parts.push(JAILBREAK_PRESETS[jailbreakMode]);
    }
    console.groupEnd();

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
 * @deprecated [DEPRECATED] 此函数已废弃，非流式调用容易导致超时。请使用 callAIStream 代替。
 * 调用 AI API
 * @param {Object} options
 * @param {string} options.model - 模型名称
 * @param {string} options.systemPrompt - 系统提示
 * @param {Array} options.messages - 对话历史 [{role, content}]
 * @param {string} options.userMessage - 用户当前消息
 */
export async function callAI({ model, systemPrompt, messages = [], userMessage }) {
    console.warn('⚠️ [DEPRECATED] callAI is deprecated. Please use callAIStream instead for better performance and to avoid timeouts.');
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

    // [Auto-Prefill] 强制预填 <think> 以绕过拒绝（当使用锚点模块时）
    // 只有当 systemPrompt 明确包含 <think> 要求时才触发
    // 注意：Gemini 等部分模型不支持以 Assistant 消息结尾，需排除
    // 注意：Claude Thinking 模型已内置思考过程，预填会导致 Antigravity 反代的 cache_control 错误
    let prefillContent = '';
    const isGemini = model.toLowerCase().includes('gemini');
    const isClaudeThinking = model.toLowerCase().includes('thinking');
    // 使用正则进行宽松匹配 (支持 <think>, <Think>, <Thinking>, &lt;think&gt; 等)
    const hasThinkTag = systemPrompt && /<([tT]hink|[tT]hinking)|&lt;([tT]hink|[tT]hinking)/.test(systemPrompt);

    if (!isGemini && !isClaudeThinking && hasThinkTag) {
        // 根据系统提示词中的具体标签决定预填内容 (优先使用 <Think> 如果原文是 <Think>)
        prefillContent = systemPrompt.includes('<Think>') ? '<Think>' : '<think>';
        requestMessages.push({
            role: 'assistant',
            content: prefillContent
        });
        console.log(`🛡️ [Auto-Prefill] Injected ${prefillContent} to bypass refusal`);
    } else if (isClaudeThinking && hasThinkTag) {
        console.log(`ℹ️ [Auto-Prefill] Skipped for Claude Thinking model (built-in reasoning)`);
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
            max_tokens: 60000, // [USER SETTING] Set to 60,000 as requested.
            // CAUTION: Higher values may cause API 400 errors depending on the provider.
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
    let content = data.choices?.[0]?.message?.content || '';

    // 如果使用了预填，需要把预填内容补回去，以保证后续处理逻辑一致
    if (prefillContent && content && !content.trim().startsWith(prefillContent)) {
        content = prefillContent + content;
    }

    return content;
}

/**
 * 流式调用 AI API
 * @param {Object} options - 同 callAI
 * @param {Function} onChunk - 收到数据块时的回调
 */
export async function callAIStream({ model, systemPrompt, messages = [], userMessage, max_tokens = 60000 }, onChunk) {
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
        if (msg.image) {
            // 多模态消息处理 (包含图片)
            requestMessages.push({
                role: msg.sender === 'user' ? 'user' : 'assistant',
                content: [
                    { type: 'text', text: msg.text || ' ' },
                    { type: 'image_url', image_url: { url: msg.image } }
                ]
            });
        } else {
            // 纯文本消息处理
            requestMessages.push({
                role: msg.sender === 'user' ? 'user' : 'assistant',
                content: msg.text,
            });
        }
    });

    if (userMessage) {
        // userMessage 参数通常只传文本，如果需要支持单次调用的图片，需另外处理
        // 这里假设 AdvisorMode 通过 messages列表传递所有带图信息，userMessage 仅作补充
        requestMessages.push({ role: 'user', content: userMessage });
    }

    // [Auto-Prefill] 流式模式同样适用
    // 注意：Gemini 等部分模型不支持以 Assistant 消息结尾（预填），会导致 400 Invalid Argument
    // 注意：Claude Thinking 模型已内置思考过程，预填会导致 Antigravity 反代的 cache_control 错误
    let prefillContent = '';
    const isGemini = model.toLowerCase().includes('gemini');
    const isClaudeThinking = model.toLowerCase().includes('thinking');
    // 使用正则进行宽松匹配 (支持 <think>, <Think>, <Thinking>, &lt;think&gt; 等)
    const hasThinkTag = systemPrompt && /<([tT]hink|[tT]hinking)|&lt;([tT]hink|[tT]hinking)/.test(systemPrompt);

    if (!isGemini && !isClaudeThinking && hasThinkTag) {
        // 根据系统提示词中的具体标签决定预填内容 (优先使用 <Think> 如果原文是 <Think>)
        prefillContent = systemPrompt.includes('<Think>') ? '<Think>' : '<think>';
        requestMessages.push({ role: 'assistant', content: prefillContent });
        console.log(`🛡️ [Auto-Prefill-Stream] Injected ${prefillContent}`);
    } else if (isClaudeThinking && hasThinkTag) {
        console.log(`ℹ️ [Auto-Prefill-Stream] Skipped for Claude Thinking model (built-in reasoning)`);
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
            max_tokens: max_tokens,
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
    let fullContent = prefillContent; // 初始内容包含预填部分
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
                        // DEBUG log for streaming
                        if (fullContent.length < 50 || fullContent.length % 500 < 10) {
                            console.log(`📡 [Stream] Rx: "${content.replace(/\n/g, '\\n')}" (Total: ${fullContent.length})`);
                        }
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

    // [DEBUG] 最终返回前的日志
    console.log('📤 [callAIStream] 最终 fullContent 长度:', fullContent?.length || 0);
    if (!fullContent || fullContent.trim().length === 0) {
        console.error('❌ [callAIStream] fullContent 为空！API 可能拒绝了请求或返回了空响应。');
        console.error('❌ [callAIStream] prefillContent 是:', prefillContent || '[无]');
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
    callAI2,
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
 * AI2 (文豪) 独立写作模式
 * 类似 SillyTavern，直接根据用户输入续写
 * 从编剧模式读取设定，注入导演模式预设
 */
export async function callAI2Stream({ model, userInput, previousStory = '', presetPrompts = [] }, onChunk) {
    const apiConfig = getApiConfig();

    // 1. 从编剧模式 localStorage 读取设定
    const worldview = localStorage.getItem('screenwriter-worldview') || WORLDVIEW;
    const characters = localStorage.getItem('screenwriter-character') || CHARACTERS;
    const costume = localStorage.getItem('screenwriter-costume') || '';

    // 2. 从导演模式读取预设
    const fullPreset = buildFullPresetPrompt('novel');
    // 3. 构建系统提示
    // 优先读取编剧模式的自定义 System Prompt，如果没有则使用默认值
    const customSystemPrompt = localStorage.getItem('screenwriter-system-prompt');
    const introPrompt = customSystemPrompt || DEFAULT_SYSTEM_PROMPT;

    const systemPrompt = `${introPrompt}

<WORLDVIEW>
${worldview}
</WORLDVIEW>

<CHARACTERS>
${characters}
</CHARACTERS>

${costume ? `<COSTUME>
${costume}
</COSTUME>` : ''}

<PRESET>
${fullPreset}
</PRESET>

**写作规则**：
1. 根据用户输入直接续写故事。
2. 严格遵循世界观设定中的驯服系统（四维度×五阶段）。
3. 严格遵循角色设定，保持人物个性差异。
4. 如涉及服装，遵循服装设定的规则。
5. 使用 Markdown 格式输出。
6. 直接输出小说正文，但必须包含必要的【时空】头部和【状态总结】尾部，这是系统更新状态所必需的。
7. 遵循手段重复惩罚规则：如果用户连续两次使用同一手段，角色会看穿并伪装。

⛔ **【硬性红线规则・绝对禁止违反】**

**一、方言隔离规则**
| 角色 | 专属方言 | 禁用词（出现即违规） |
|------|---------|---------------------|
| 孙艺文 | 青岛话 | ❌ 禁止"滚犊子/老鳖一/侬/册那" |
| 包鑫敏 | 大连话 | ❌ 禁止"恁/俺/侬/册那" |
| 韦苑栋 | 上海话 + 英语 | ❌ 禁止"恁/俺/滚犊子/老鳖一" |
| 李佳茜 | 普通话 + 少量大连话 | 允许使用"赛脸/血彪/乃至"等词，除此之外为普通话 |
| 李思雨 | 普通话 | ❌ 禁止使用任何方言 |

**二、情绪禁止项**
❌ 禁止：哭泣、害怕、冷漠、绝望、冷笑、冷静、无动于衷、高冷、面无表情
✅ 只允许"热"的情绪

**三、恶女人设**
她们是披着精英皮的女混混——有学历，但骨子里是街头货色。打就打，骂就骂，谁怕谁。
❌ 禁止被动姿态：禁止蜷缩、躲角落、嘟囔、等别人来惹、被动反应
✅ 必须主动找事：主动挑衅、主动占位、主动抢东西、主动开骂、主动动手

**四、表达方式**
骂人时必须有挑衅性的小动作和身体语言，骂和动作同时进行，全身都在表达态度。

**五、身高体重铁律（物理事实・禁止违反）**
🔒 **身高排名（从高到矮）**：
1. 包鑫敏 189cm（最高）
2. 孙艺文 187cm
3. 韦苑栋 186cm
4. 李佳茜 185cm
5. 李思雨 182cm（最矮）

🔒 **体重排名（从重到轻）**：
1. 李思雨 63kg（最重/最丰满）
2. 孙艺文 58kg
3. 包鑫敏 54kg
4. 李佳茜 48kg（并列最轻）
5. 韦苑栋 48kg（并列最轻）

🔒 **体力/力量排名（从强到弱）**：
1. T0（只有跑步一个健身项目）：孙艺文 = 韦苑栋（身体很好）
2. T1（完全不运动，纯靠基因和天赋）：李佳茜 = 包鑫敏
3. T2（有胃病，容易痛经）：李思雨

⚠️ **视角描写规则**：
- 包鑫敏俯视所有人（她最高189cm）
- 李佳茜/韦苑栋仰视包鑫敏、孙艺文（她们更矮）
- 李思雨仰视所有人（她最矮182cm）
- 李思雨是五人中最丰满的（63kg），李佳茜/韦苑栋是最纤瘦的（48kg）

❌ **绝对禁止的错误描写**：
- ❌ 包鑫敏仰视任何人（她最高！）
- ❌ 李思雨比其他人瘦/苗条（她最重！）
- ❌ 李佳茜比李思雨丰满（李佳茜48kg，李思雨63kg！）
- ❌ 韦苑栋俯视包鑫敏/孙艺文（她们比韦苑栋高！）

${presetPrompts.length > 0 ? presetPrompts.map(p => p.content || p).join('\n\n') : ''}
`;

    // 4. 构建上下文消息
    const messages = [];
    if (previousStory) {
        // Token 管理：只保留最近的 12000 字
        const LIMIT = 12000;
        const recentStory = previousStory.length > LIMIT
            ? '...' + previousStory.slice(-LIMIT)
            : previousStory;

        messages.push({
            sender: 'user',
            text: `【前情回顾】\n${recentStory}`
        });
        // 注意：移除了预填的 assistant 消息 "明白，我将基于以上剧情继续。"
        // 原因：Claude Extended Thinking API 对历史 assistant 消息有特殊要求，
        // 预填的 assistant 消息会触发 Antigravity 的缓存逻辑导致 400 错误
    }

    // 5. 用户输入作为续写指令
    const userMessage = userInput || '请继续。';

    console.groupCollapsed('📝 [Director Mode] System Prompt & Context');
    console.log('System Prompt:', systemPrompt);
    console.log('Messages:', messages);
    console.log('User Message:', userMessage);
    console.groupEnd();

    // --- 流式清洗拦截器 ---
    // 实时去掉角色名加粗 (**孙艺文** -> 孙艺文)
    // 同时也去掉思维链标签，确保正文纯净，并将思维链输出到控制台

    let lastThoughtLength = 0; // 记录上一次打印的思考内容长度

    const cleanStream = (text) => {
        let t = text.replace(/\*\*(.*?)\*\*/g, '$1');

        // 提取思考内容并打印到控制台
        const thinkMatch = t.match(/<(think|thinking|thought)>([\s\S]*?)(<\/\1>|$)/i);
        if (thinkMatch) {
            const fullThought = thinkMatch[2];
            if (fullThought.length > lastThoughtLength) {
                // 只打印新增的部分
                const newThought = fullThought.slice(lastThoughtLength);
                console.debug(`%c💭 [CoT]: ${newThought}`, 'color: #888; font-style: italic;');
                lastThoughtLength = fullThought.length;
            }
        }

        // 从正文中移除思维链
        t = t.replace(/<(think|thinking|thought)>[\s\S]*?(<\/\1>|$)/gi, '');
        // 移除其他可能的大纲块
        t = t.replace(/<inner_flow>[\s\S]*?(<\/inner_flow>|$)/gi, '');

        // 移除章节标题行 (# 第xxx章...)
        t = t.replace(/^#\s*第.+?章.*$/gm, '');

        return t;
    };

    const wrappedOnChunk = (delta, fullRawText) => {
        const cleanedFull = cleanStream(fullRawText);
        // 注意：我们主要清洗 fullText 供前端展示
        if (onChunk) {
            onChunk(delta, cleanedFull);
        }
    };

    const fullContent = await callAIStream({
        model: model,
        systemPrompt: systemPrompt,
        messages: messages,
        userMessage: userMessage,
    }, wrappedOnChunk);

    console.log('🧠 [Director Mode] Raw Output (with CoT):', fullContent);
    console.log('🧠 [Director Mode] Raw Output Length:', fullContent?.length || 0);

    // --- 正则清洗 (与 callAI2 保持一致，确保返回纯净正文) ---
    // 先去掉加粗 (保证最终结果与流式展示一致)
    let cleaned = fullContent.replace(/\*\*(.*?)\*\*/g, '$1');

    // 1. 去除 Thinking 过程 (支持由用户提到的特殊标签)
    cleaned = cleaned.replace(/^[\s\S]*?<\/a\\bntml:thinking>\s*/i, '');
    cleaned = cleaned.replace(/<thinking>[\s\S]*?<\/thinking>\s*/gi, '');
    cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>\s*/gi, '');

    // 2. 去除 <inner_flow> 大纲块
    cleaned = cleaned.replace(/<inner_flow>[\s\S]*?<\/inner_flow>\s*/gi, '');

    // 3. 去除分段头
    cleaned = cleaned.replace(/【Segment[^】]*?】(?:\s*\[正文撰写\](?:\*\*|)[：:]?)?\s*/gi, '');

    // 4. 去除章节标题行 (# 第xxx章...)
    cleaned = cleaned.replace(/^#\s*第.+?章.*$/gm, '');

    // 4. 去除分段尾 (【Segment End】)
    cleaned = cleaned.replace(/【Segment End】\s*/gi, '');

    // 5. 去除多余的空行
    cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();

    console.log('🧹 [Director Mode] After Cleaning Length:', cleaned?.length || 0);
    console.log('🧹 [Director Mode] After Cleaning Preview:', cleaned?.slice(0, 200) || '[空]');

    // [Fallback] 如果清洗后内容为空，但原始内容不为空（说明内容全在 think/inner_flow 块里，可能是被拒绝了），则返回原始内容
    // 或者清洗后内容极短（<10字符）且原始内容较长（>50字符），也可能是被过度清洗了
    if (fullContent.trim().length > 0 && (!cleaned || (cleaned.length < 10 && fullContent.length > 50))) {
        console.warn('⚠️ [Content Alert] Output blocked by cleaner. Falling back to raw output.');
        console.warn('⚠️ [Content Alert] fullContent:', fullContent);
        return `SYSTEM_ALERT: Content hidden by cleaner. Raw Output:\n\n${fullContent}`;
    }

    return cleaned;
}

/**
 * AI2 (文豪) 非流式调用
 * 一次性返回完整响应，不使用流式
 */
export async function callAI2({ model, userInput, previousStory = '', presetPrompts = [] }) {
    const apiConfig = getApiConfig();

    // 1. 从编剧模式 localStorage 读取设定
    const worldview = localStorage.getItem('screenwriter-worldview') || WORLDVIEW;
    const characters = localStorage.getItem('screenwriter-character') || CHARACTERS;
    const costume = localStorage.getItem('screenwriter-costume') || '';

    // 2. 从导演模式读取预设
    const fullPreset = buildFullPresetPrompt('novel');

    // 3. 构建系统提示
    const systemPrompt = `你是一个直接写作的AI，类似 SillyTavern 的写作模式。

<WORLDVIEW>
${worldview}
</WORLDVIEW>

<CHARACTERS>
${characters}
</CHARACTERS>

${costume ? `<COSTUME>
${costume}
</COSTUME>` : ''}

<PRESET>
${fullPreset}
</PRESET>

**写作规则**：
1. 根据用户输入直接续写故事。
2. 严格遵循世界观设定中的驯服系统（四维度×五阶段）。
3. 严格遵循角色设定，保持人物个性差异。
4. 如涉及服装，遵循服装设定的规则。
5. 使用 Markdown 格式输出。
6. 直接输出小说正文，但必须包含必要的【时空】头部和【状态总结】尾部，这是系统更新状态所必需的。
7. 遵循手段重复惩罚规则：如果用户连续两次使用同一手段，角色会看穿并伪装。

⛔ **【硬性红线规则・绝对禁止违反】**

**一、方言隔离规则**
| 角色 | 专属方言 | 禁用词（出现即违规） |
|------|---------|---------------------|
| 孙艺文 | 青岛话 | ❌ 禁止"滚犊子/老鳖一/侬/册那" |
| 包鑫敏 | 大连话 | ❌ 禁止"恁/俺/侬/册那" |
| 韦苑栋 | 上海话 | ❌ 禁止"恁/俺/滚犊子/老鳖一" |
| 李思雨/李佳茜 | 普通话 | ❌ 禁止使用任何方言 |

**二、情绪禁止项**
❌ 禁止：哭泣、害怕、冷漠、绝望、冷笑、冷静、无动于衷、高冷、面无表情
✅ 只允许"热"的情绪

**三、恶女人设**
她们是披着精英皮的女混混——有学历，但骨子里是街头货色。打就打，骂就骂，谁怕谁。
❌ 禁止被动姿态：禁止蜷缩、躲角落、嘟囔、等别人来惹、被动反应
✅ 必须主动找事：主动挑衅、主动占位、主动抢东西、主动开骂、主动动手

**四、表达方式**
骂人时必须有挑衅性的小动作和身体语言，骂和动作同时进行，全身都在表达态度。

**五、身高体重铁律（物理事实・禁止违反）**
🔒 **身高排名（从高到矮）**：
1. 包鑫敏 189cm（最高）
2. 孙艺文 187cm
3. 韦苑栋 186cm
4. 李佳茜 185cm
5. 李思雨 182cm（最矮）

🔒 **体重排名（从重到轻）**：
1. 李思雨 63kg（最重/最丰满）
2. 孙艺文 58kg
3. 包鑫敏 54kg
4. 李佳茜 48kg（并列最轻）
5. 韦苑栋 48kg（并列最轻）

⚠️ **视角描写规则**：
- 包鑫敏俯视所有人（她最高189cm）
- 李佳茜/韦苑栋仰视包鑫敏、孙艺文（她们更矮）
- 李思雨仰视所有人（她最矮182cm）
- 李思雨是五人中最丰满的（63kg），李佳茜/韦苑栋是最纤瘦的（48kg）

❌ **绝对禁止的错误描写**：
- ❌ 包鑫敏仰视任何人（她最高！）
- ❌ 李思雨比其他人瘦/苗条（她最重！）
- ❌ 李佳茜比李思雨丰满（李佳茜48kg，李思雨63kg！）
- ❌ 韦苑栋俯视包鑫敏/孙艺文（她们比韦苑栋高！）

${presetPrompts.length > 0 ? presetPrompts.map(p => p.content || p).join('\n\n') : ''}
`;

    // 4. 构建上下文消息
    const messages = [];
    if (previousStory) {
        const LIMIT = 12000;
        const recentStory = previousStory.length > LIMIT
            ? '...' + previousStory.slice(-LIMIT)
            : previousStory;

        messages.push({
            sender: 'user',
            text: `【前情回顾】\n${recentStory}`
        });
        // 注意：移除了预填的 assistant 消息 "明白，我将基于以上剧情继续。"
        // 原因：Claude Extended Thinking API 对历史 assistant 消息有特殊要求，
        // 预填的 assistant 消息会触发 Antigravity 的缓存逻辑导致 400 错误
    }

    const userMessage = userInput || '请继续。';

    console.log('🚀 [AI2] 开始调用 (非流式)...');
    console.log('📝 [AI2] User Input:', userMessage);
    console.log('📚 [AI2] Context Length:', messages.reduce((acc, m) => acc + m.text.length, 0));

    // 检测是否包含身份替换的大段文本 (匹配完整版中的特征字符串)
    // 特征串: <antml:max_Think_length> 或者 ASSISTANT IS FAWN
    if (systemPrompt.includes('identityReplacement') || systemPrompt.includes('<antml:max_Think_length>') || systemPrompt.includes('ASSISTANT IS FAWN')) {
        console.log(`✅ [AI2] 身份替换模块已激活 (包含 9000+ 字核心设定)`);
    } else {
        console.warn('⚠️ [AI2] 身份替换模块未激活！(未检测到特征字符串)');
        // 调试：打印一下 System Prompt 的长度和开头，帮你看看到底拼了啥
        console.log('DEBUG: System Prompt Length:', systemPrompt.length);
    }

    console.log('GEAR [AI2] System Prompt Preview:', systemPrompt.slice(0, 500) + '...');

    // 使用非流式 callAI
    const fullContent = await callAI({
        model: model,
        systemPrompt: systemPrompt,
        messages: messages,
        userMessage: userMessage,
    });

    // --- 正则清洗 (直接在这里处理，确保返回纯净正文) ---
    // 先去掉加粗 (与流式版本保持一致)
    let cleaned = fullContent.replace(/\*\*(.*?)\*\*/g, '$1');

    // 1. 去除 Thinking 过程 (支持由用户提到的特殊标签)
    // 移除 </thinking> 及其之前的所有内容
    cleaned = cleaned.replace(/^[\s\S]*?<\/a\\bntml:thinking>\s*/i, '');
    // 也可以移除标准的 <thinking>...</thinking> (以防万一)
    cleaned = cleaned.replace(/<thinking>[\s\S]*?<\/thinking>\s*/gi, '');
    // Remove <think> tags (used by Anchor Module)
    cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>\s*/gi, '');

    // 2. 去除 <inner_flow> 大纲块
    cleaned = cleaned.replace(/<inner_flow>[\s\S]*?<\/inner_flow>\s*/gi, '');

    // 3. 去除分段头
    // 匹配从【Segment 此处开始，直到碰到 [正文撰写] 及其后紧跟的冒号或换行
    // 支持格式：[正文撰写]： 或 **[正文撰写]**：等
    cleaned = cleaned.replace(/【Segment[^】]*?】(?:\s*\[正文撰写\](?:\*\*|)[：:]?)?\s*/gi, '');

    // 4. 去除章节标题行 (# 第xxx章...)
    cleaned = cleaned.replace(/^#\s*第.+?章.*$/gm, '');

    // 5. 去除分段尾 (【Segment End】)
    cleaned = cleaned.replace(/【Segment End】\s*/gi, '');

    // 6. 去除多余的空行
    cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();

    // [Fallback] 同样应用 Fallback 逻辑
    if (fullContent.trim().length > 0 && (!cleaned || (cleaned.length < 10 && fullContent.length > 50))) {
        console.warn('⚠️ [Content Alert] Output blocked by cleaner. Falling back to raw output.');
        return `SYSTEM_ALERT: Content hidden by cleaner. Raw Output:\n\n${fullContent}`;
    }

    return cleaned;
}

// ----------------------------------------------------------------------
// 正则脚本扩展功能
// ----------------------------------------------------------------------

// 获取项目文档 Context
export async function fetchProjectDocs() {
    try {
        const response = await fetch('http://localhost:3001/api/project-docs');
        const json = await response.json();
        if (json.success) {
            return json.data;
        }
    } catch (e) {
        console.warn("Failed to fetch project docs:", e);
    }
    return "";
}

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
