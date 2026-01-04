/**
 * 鹿鹿预设（完整版）
 * 包含所有核心模块
 */

import JAILBREAK_MODULES from '../modules/jailbreak';
import STYLE_MODULES from '../modules/style';
import BEHAVIOR_MODULES from '../modules/behavior';
import REASONING_MODULES from '../modules/reasoning';
import NSFW_MODULES from '../modules/nsfw';

// 鹿鹿预设使用的模块ID
// 注意：底部模块三选一（纯4底部 / 4 think底部 / 4 Thought for底部）
const DEER_MODULE_IDS = [
    // 破限（底部三选一，UI中选择）
    'deer-jb-pure4-bottom',        // 纯4底部（非Thinking模型）
    'deer-jb-think-bottom',        // 4 think底部
    'deer-jb-thought-for-bottom',  // 4 Thought for底部（独立板块）
    'deer-jb-positive',
    'deer-jb-negative',
    'deer-jb-api-adapt',
    // 文风
    'deer-style-universal',        // 通用文风规则（必需，始终启用）
    'deer-style-core',             // mr 鹿鹿 文风（二选一）
    // 'deer-style-ensemble',      // 第三份文风（二选一，默认不启用）
    'deer-style-female-vocab',
    'deer-style-male-vocab',
    'deer-style-forbidden',
    'deer-style-wordcount',
    'deer-style-knowledge',
    'deer-style-suffix',
    // 行为
    'deer-beh-no-hijack',
    'deer-beh-third-person',
    'deer-beh-no-accident',
    'deer-beh-language',
    'deer-beh-seamless',
    'deer-beh-sandbox',
    // 推理
    'deer-cot-start',
    'deer-cot-end',
    'deer-reasoning-deep',
    'deer-reasoning-narrative',
    'deer-reasoning-framework',
    // NSFW
    'deer-nsfw-deep',
];

// 合并所有模块
const ALL_MODULES = [
    ...JAILBREAK_MODULES,
    ...STYLE_MODULES,
    ...BEHAVIOR_MODULES,
    ...REASONING_MODULES,
    ...NSFW_MODULES,
];

// 获取模块详情
const getModules = (ids) => {
    return ids.map(id => ALL_MODULES.find(m => m.id === id)).filter(Boolean);
};

// 按分类分组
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

// 计算总token
const calcTotalTokens = (modules) => {
    return modules.reduce((sum, m) => sum + m.tokens, 0);
};

const deerModules = getModules(DEER_MODULE_IDS);

export const DEER_PRESET = {
    id: 'deer',
    name: '鹿鹿预设',
    icon: '🦌',
    tokens: `~${(calcTotalTokens(deerModules) / 1000).toFixed(1)}k`,
    tokensRaw: calcTotalTokens(deerModules),
    description: '鹿鹿原版完整预设，经过优化的Claude适配方案。包含破限、文风、行为、推理全套模块。',
    badges: [
        { type: 'jailbreak', label: '🔓 破限' },
        { type: 'style', label: '✨ 文风' },
        { type: 'behavior', label: '🎭 行为' },
        { type: 'reasoning', label: '🧠 推理' },
    ],
    moduleIds: DEER_MODULE_IDS,
    modules: deerModules,
    modulesByCategory: groupByCategory(deerModules),
};

export default DEER_PRESET;
