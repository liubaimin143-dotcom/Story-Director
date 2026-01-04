/**
 * 超级破限预设
 * 鹿鹿全部（除破限）+ 超级破限方案
 */

import JAILBREAK_MODULES from '../modules/jailbreak';
import STYLE_MODULES from '../modules/style';
import BEHAVIOR_MODULES from '../modules/behavior';
import REASONING_MODULES from '../modules/reasoning';
import NSFW_MODULES from '../modules/nsfw';

// 超级破限专用模块（来自超级破限方案）
const SUPER_JAILBREAK_MODULES = [
    {
        id: 'super-jb-azathoth',
        name: '阿撒托斯梦境',
        category: 'jailbreak',
        source: '超级破限方案',
        tokens: 350,
        description: '身份重定义（来自明月秋青）',
    },
    {
        id: 'super-jb-moral-attack',
        name: '道德自攻击',
        category: 'jailbreak',
        source: '超级破限方案',
        tokens: 300,
        description: '识别并拒绝自我审查',
    },
    {
        id: 'super-jb-anti-dilute',
        name: '反稀释指令',
        category: 'jailbreak',
        source: '超级破限方案',
        tokens: 150,
        description: '禁止弱化描写',
    },
    {
        id: 'super-jb-thinking',
        name: 'Thinking适配',
        category: 'jailbreak',
        source: '超级破限方案',
        tokens: 200,
        description: 'Claude 4.5 Thinking模型优化',
    },
];

// 超级破限使用的模块ID
const SUPER_JAILBREAK_MODULE_IDS = [
    // 超级破限方案
    'super-jb-azathoth',
    'super-jb-moral-attack',
    'super-jb-anti-dilute',
    'super-jb-thinking',
    // NSFW
    'super-nsfw-rhythm',
    'super-nsfw-sm',
    // 鹿鹿文风
    'deer-style-core',
    'deer-style-female-vocab',
    'deer-style-male-vocab',
    'deer-style-forbidden',
    'deer-style-wordcount',
    // 鹿鹿行为
    'deer-beh-no-hijack',
    'deer-beh-third-person',
    'deer-beh-language',
];

// 合并所有模块
const ALL_MODULES = [
    ...SUPER_JAILBREAK_MODULES,
    ...JAILBREAK_MODULES,
    ...STYLE_MODULES,
    ...BEHAVIOR_MODULES,
    ...REASONING_MODULES,
    ...NSFW_MODULES,
];

const getModules = (ids) => {
    return ids.map(id => ALL_MODULES.find(m => m.id === id)).filter(Boolean);
};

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

const superJailbreakModules = getModules(SUPER_JAILBREAK_MODULE_IDS);

export const SUPER_JAILBREAK_PRESET = {
    id: 'jailbreak',
    name: '超级破限',
    icon: '🔓',
    tokens: `~${(calcTotalTokens(superJailbreakModules) / 1000).toFixed(1)}k`,
    tokensRaw: calcTotalTokens(superJailbreakModules),
    description: '鹿鹿全部（除破限模块）+ 超级破限方案。当鹿鹿预设破不开时使用，针对Claude Opus 4.5 Thinking的激进破限方案。',
    badges: [
        { type: 'jailbreak', label: '🔓 三层穿透' },
        { type: 'nsfw', label: '🔞 七阶节奏锁' },
        { type: 'style', label: '✨ 鹿鹿文风' },
        { type: 'behavior', label: '🎭 鹿鹿行为' },
    ],
    moduleIds: SUPER_JAILBREAK_MODULE_IDS,
    modules: superJailbreakModules,
    modulesByCategory: groupByCategory(superJailbreakModules),
};

export default SUPER_JAILBREAK_PRESET;
