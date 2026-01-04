/**
 * 明月预设专用解析器
 * 将明月预设的模块按照特定规则分类为:
 * 1. 互斥选择组（几选一）
 * 2. 可选模块（默认关闭，可开启）
 */

/**
 * 明月预设模块分组配置
 * 基于模块名称前缀和内容进行分类
 */
export const MINGYUE_MODULE_GROUPS = {
    // 互斥选择组（几选一）
    selectableOne: {
        'world-logic': {
            name: '世界观',
            icon: '🌍',
            description: '选择一种世界观逻辑',
            keywords: ['去user中心', 'user为中心', '病名为爱', '性格锚点'],
        },
        'writing-style': {
            name: '文风选择',
            icon: '📝',
            description: '选择一种写作风格',
            keywords: ['文风-', '📝 文风'],
        },
        'pov': {
            name: '视角选择',
            icon: '🎥',
            description: '选择叙事视角',
            keywords: ['🎥 第一人称', '🎥 第二人称', '🎥 第三人称'],
        },
        'echo-mode': {
            name: '转述模式',
            icon: '💬',
            description: '是否转述用户输入',
            keywords: ['💬 转述', '💬 禁止转述'],
        },
        'control-mode': {
            name: '抢话控制',
            icon: '🎮',
            description: '是否允许抢话',
            keywords: ['💬 抢话', '💬 防抢话'],
        },
        'dialogue-ratio': {
            name: '对话比例',
            icon: '💬',
            description: '对话与描写的比例',
            keywords: ['💬 对话为主', '💬 对话平衡', '💬 描写为主', '💬 NSFW专用'],
        },
        'plot-mode': {
            name: '剧情类型',
            icon: '📖',
            description: '当前剧情的基调',
            keywords: ['📖 日常剧情', '📖 推进剧情', '📖 情感剧情', '📖 色色剧情'],
        },
        'thinking-chain': {
            name: '思维链',
            icon: '💭',
            description: '选择思维链版本',
            keywords: ['💭 秋青子思考ing'],
        },
    },

    // 可选单体模块（默认关闭）
    optionalSingle: {
        'protection': {
            name: '防护增强',
            icon: '🚫',
            description: '各种防护功能',
            keywords: ['🚫 防'],
        },
        'nsfw': {
            name: 'NSFW增强',
            icon: '🔞',
            description: 'NSFW相关功能',
            keywords: ['🔞'],
        },
        'extra': {
            name: '额外功能',
            icon: '✨',
            description: '其他可选功能',
            keywords: ['超强防抢话', '用户输出格式', '字数加强', '吐槽小剧场', '剧情选项', '平行世界', '小巧思', '大总结', '时空栏'],
        },
    },
};

/**
 * 判断模块是否为分隔符/标记（无实际内容）
 */
function isMarkerModule(module) {
    const name = module.name || '';
    // 以 —— 开头结尾的是分隔符
    if (/^——.*——$/.test(name)) return true;
    // marker 为 true
    if (module.marker === true) return true;
    // 内容为空
    if (!module.content || module.content.trim().length === 0) return true;
    // 纯结构性模块
    if (['worldInfoBefore', 'worldInfoAfter', 'charDescription', 'charPersonality', 'scenario', 'dialogueExamples', 'chatHistory', 'personaDescription'].includes(module.identifier)) {
        return true;
    }
    return false;
}

/**
 * 判断模块是否为核心模块（始终启用，不显示在选择界面）
 */
function isCoreModule(module) {
    const name = module.name || '';
    const coreKeywords = [
        '📋 作者声明',
        '🔓 破限',
        '🔓 道德自攻击',
        '⚙️  变量初始化',
        '⚙️ 基础设置',
        '📖 创作思路',
        '📝 写作指导',
        '📝 写作指导结束',
        '📖 字数',
        '🌙 故事开始',
        '🌙 故事结束',
        '聊天记录开始',
        '聊天记录结束',
        '结构',
        '⭐【功能区】开始',
        '⭐【功能区】结束',
        '💭 秋青子开始思考',
        '💭 秋青子思考结束',
        '🎯 输出格式',
        '🔓 输入强调',
        '🐍  秋青子吃掉了原生思维链',
        '➡️', // 正则相关
        '🌙 大总结放置处',
    ];
    return coreKeywords.some(kw => name.includes(kw));
}

/**
 * 匹配模块到互斥组
 */
function matchSelectableGroup(module) {
    const name = module.name || '';

    for (const [groupId, config] of Object.entries(MINGYUE_MODULE_GROUPS.selectableOne)) {
        if (config.keywords.some(kw => name.includes(kw))) {
            return groupId;
        }
    }
    return null;
}

/**
 * 匹配模块到可选单体组
 */
function matchOptionalGroup(module) {
    const name = module.name || '';

    for (const [groupId, config] of Object.entries(MINGYUE_MODULE_GROUPS.optionalSingle)) {
        if (config.keywords.some(kw => name.includes(kw))) {
            return groupId;
        }
    }
    return null;
}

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
 * 解析明月预设，返回分类后的模块
 * @param {Object} presetData - 原始预设JSON数据
 * @returns {Object} 分类后的模块数据
 */
export function parseMingyuePreset(presetData) {
    const prompts = presetData.prompts || [];

    const result = {
        name: presetData.name || '明月预设',
        // 互斥选择组
        selectableGroups: {},
        // 可选单体模块
        optionalModules: {},
        // 核心模块（参考用，不显示）
        coreModules: [],
        // 所有模块的原始列表（带分类标记）
        allModules: [],
        // 统计信息
        stats: {
            totalModules: 0,
            selectableGroups: 0,
            optionalModules: 0,
            coreModules: 0,
        },
    };

    // 初始化分组
    for (const groupId of Object.keys(MINGYUE_MODULE_GROUPS.selectableOne)) {
        result.selectableGroups[groupId] = {
            ...MINGYUE_MODULE_GROUPS.selectableOne[groupId],
            modules: [],
        };
    }

    for (const groupId of Object.keys(MINGYUE_MODULE_GROUPS.optionalSingle)) {
        result.optionalModules[groupId] = {
            ...MINGYUE_MODULE_GROUPS.optionalSingle[groupId],
            modules: [],
        };
    }

    // 遍历所有模块进行分类
    prompts.forEach((prompt, index) => {
        // 跳过分隔符
        if (isMarkerModule(prompt)) return;

        const module = {
            id: prompt.identifier || `mingyue_${index}`,
            name: prompt.name || `模块 ${index}`,
            content: prompt.content || '',
            enabled: prompt.enabled !== false,
            role: prompt.role || 'system',
            tokens: estimateTokens(prompt.content || ''),
            originalIndex: index,
        };

        // 判断模块类型
        if (isCoreModule(prompt)) {
            module.moduleType = 'core';
            result.coreModules.push(module);
            result.stats.coreModules++;
        } else {
            const selectableGroup = matchSelectableGroup(prompt);
            if (selectableGroup) {
                module.moduleType = 'selectable-one';
                module.mutuallyExclusive = selectableGroup;
                result.selectableGroups[selectableGroup].modules.push(module);
                result.stats.selectableGroups++;
            } else {
                const optionalGroup = matchOptionalGroup(prompt);
                if (optionalGroup) {
                    module.moduleType = 'optional-single';
                    module.optionalGroup = optionalGroup;
                    result.optionalModules[optionalGroup].modules.push(module);
                    result.stats.optionalModules++;
                }
            }
        }

        result.allModules.push(module);
        result.stats.totalModules++;
    });

    // 清理空分组
    for (const groupId of Object.keys(result.selectableGroups)) {
        if (result.selectableGroups[groupId].modules.length === 0) {
            delete result.selectableGroups[groupId];
        }
    }

    for (const groupId of Object.keys(result.optionalModules)) {
        if (result.optionalModules[groupId].modules.length === 0) {
            delete result.optionalModules[groupId];
        }
    }

    return result;
}

/**
 * 获取当前启用的模块列表
 * @param {Object} parsedPreset - 解析后的预设
 * @returns {Array} 启用的模块列表
 */
export function getEnabledModules(parsedPreset) {
    return parsedPreset.allModules.filter(m => m.enabled);
}

/**
 * 计算启用模块的总Token
 * @param {Object} parsedPreset - 解析后的预设
 * @returns {number} 总Token数
 */
export function calculateTotalTokens(parsedPreset) {
    return parsedPreset.allModules
        .filter(m => m.enabled)
        .reduce((sum, m) => sum + (m.tokens || 0), 0);
}

export default {
    parseMingyuePreset,
    getEnabledModules,
    calculateTotalTokens,
    MINGYUE_MODULE_GROUPS,
};
