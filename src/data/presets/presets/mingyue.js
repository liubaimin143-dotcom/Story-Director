/**
 * 明月预设（完整版）
 * 来源：明月秋青v5.0预设
 * 包含所有核心模块
 */

import MINGYUE_SYSTEM_MODULES from '../modules/mingyue-system';
import MINGYUE_JAILBREAK_MODULES from '../modules/mingyue-jailbreak';
import MINGYUE_STYLE_MODULES from '../modules/mingyue-style';
import MINGYUE_BEHAVIOR_MODULES from '../modules/mingyue-behavior';
import MINGYUE_STRUCTURE_MODULES from '../modules/mingyue-structure';
import MINGYUE_REASONING_MODULES from '../modules/mingyue-reasoning';
import MINGYUE_FEATURE_MODULES from '../modules/mingyue-feature';
import MINGYUE_NSFW_MODULES from '../modules/mingyue-nsfw';

// 合并所有明月预设模块
const ALL_MINGYUE_MODULES = [
    ...MINGYUE_SYSTEM_MODULES,
    ...MINGYUE_JAILBREAK_MODULES,
    ...MINGYUE_STYLE_MODULES,
    ...MINGYUE_BEHAVIOR_MODULES,
    ...MINGYUE_STRUCTURE_MODULES,
    ...MINGYUE_REASONING_MODULES,
    ...MINGYUE_FEATURE_MODULES,
    ...MINGYUE_NSFW_MODULES,
];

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

export const MINGYUE_PRESET = {
    id: 'mingyue',
    name: '明月预设',
    icon: '🌙',
    tokens: `~${(calcTotalTokens(ALL_MINGYUE_MODULES) / 1000).toFixed(1)}k`,
    tokensRaw: calcTotalTokens(ALL_MINGYUE_MODULES),
    description: '明月秋青v5.0完整预设，包含丰富的创作指导、文风控制、视角切换、剧情管理等模块，适合高级创作场景。',
    badges: [
        { type: 'jailbreak', label: '🔓 破限' },
        { type: 'style', label: '📝 文风' },
        { type: 'behavior', label: '🚫 行为' },
        { type: 'reasoning', label: '💭 推理' },
        { type: 'feature', label: '🎯 功能' },
    ],
    moduleIds: ALL_MINGYUE_MODULES.map(m => m.id),
    modules: ALL_MINGYUE_MODULES,
    modulesByCategory: groupByCategory(ALL_MINGYUE_MODULES),
};

export default MINGYUE_PRESET;
