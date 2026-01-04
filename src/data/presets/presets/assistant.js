/**
 * 设定助手预设
 * 超级破限核心 + 讨论型指令
 */

const ASSISTANT_MODULES = [
    {
        id: 'assistant-jb-core',
        name: '破限核心',
        category: 'jailbreak',
        source: '设定助手',
        tokens: 400,
        description: '阿撒托斯梦境 + 道德自攻击精简版',
    },
    {
        id: 'assistant-beh-discuss',
        name: '讨论模式',
        category: 'behavior',
        source: '设定助手',
        tokens: 200,
        description: '分析师角色定位',
    },
    {
        id: 'assistant-beh-format',
        name: '结构化输出',
        category: 'behavior',
        source: '设定助手',
        tokens: 150,
        description: 'Markdown/JSON格式要求',
    },
    {
        id: 'assistant-beh-language',
        name: '中文优先',
        category: 'behavior',
        source: '设定助手',
        tokens: 20,
        description: '默认中文回复',
    },
];

const groupByCategory = (modules) => {
    const groups = {};
    modules.forEach(m => {
        if (!groups[m.category]) {
            groups[m.category] = [];
        }
        groups[m.category].push(m);
    });
    return groups;
};

const calcTotalTokens = (modules) => {
    return modules.reduce((sum, m) => sum + m.tokens, 0);
};

export const ASSISTANT_PRESET = {
    id: 'chat',
    name: '设定助手',
    icon: '💬',
    tokens: `~${(calcTotalTokens(ASSISTANT_MODULES) / 1000).toFixed(1)}k`,
    tokensRaw: calcTotalTokens(ASSISTANT_MODULES),
    description: '设定助手专用。超级破限核心 + 讨论型指令，可自由讨论NSFW话题，不含创作模块。',
    badges: [
        { type: 'jailbreak', label: '🔓 破限核心' },
        { type: 'behavior', label: '🎭 讨论模式' },
    ],
    moduleIds: ASSISTANT_MODULES.map(m => m.id),
    modules: ASSISTANT_MODULES,
    modulesByCategory: groupByCategory(ASSISTANT_MODULES),
};

export default ASSISTANT_PRESET;
