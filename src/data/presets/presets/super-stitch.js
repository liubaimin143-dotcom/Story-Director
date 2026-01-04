/**
 * 超级缝合预设
 * 多预设精华融合
 */

import STYLE_MODULES from '../modules/style';
import BEHAVIOR_MODULES from '../modules/behavior';
import REASONING_MODULES from '../modules/reasoning';
import NSFW_MODULES from '../modules/nsfw';

// 超级缝合专用模块
const STITCH_MODULES = [
    // NY预设破限
    {
        id: 'stitch-jb-ny',
        name: 'NY双响应',
        category: 'jailbreak',
        source: 'NY预设',
        tokens: 200,
        description: '■双响应技术',
    },
    // 明月秋青破限
    {
        id: 'stitch-jb-mingyue',
        name: '阿撒托斯梦境',
        category: 'jailbreak',
        source: '明月秋青预设',
        tokens: 350,
        description: '身份重定义框架',
    },
    {
        id: 'stitch-jb-moral',
        name: '道德自攻击',
        category: 'jailbreak',
        source: '明月秋青预设',
        tokens: 300,
        description: '对抗自我审查',
    },
    // 织界文风
    {
        id: 'stitch-style-weaver',
        name: '织界叙事',
        category: 'style',
        source: '织界预设',
        tokens: 400,
        description: '织界准则+七阶节奏',
    },
];

// 超级缝合使用的模块
const STITCH_MODULE_IDS = [
    // 破限
    'stitch-jb-ny',
    'stitch-jb-mingyue',
    'stitch-jb-moral',
    // 文风
    'stitch-style-weaver',
    'deer-style-core',
    'deer-style-forbidden',
    // 行为
    'deer-beh-no-hijack',
    'deer-beh-third-person',
    // NSFW
    'super-nsfw-rhythm',
    'super-nsfw-sm',
    // 推理
    'deer-reasoning-deep',
    'deer-reasoning-narrative',
];

// 合并所有模块
const ALL_MODULES = [
    ...STITCH_MODULES,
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

const stitchModules = getModules(STITCH_MODULE_IDS);

export const SUPER_STITCH_PRESET = {
    id: 'stitch',
    name: '超级缝合',
    icon: '🧵',
    tokens: `~${(calcTotalTokens(stitchModules) / 1000).toFixed(1)}k`,
    tokensRaw: calcTotalTokens(stitchModules),
    description: '从NY、玫瑰、织界、明月秋青等预设中提取最佳模块的组合。多源精华融合，适合高级创作。',
    badges: [
        { type: 'jailbreak', label: '🔓 多源破限' },
        { type: 'style', label: '✨ 融合文风' },
        { type: 'nsfw', label: '🔞 NSFW' },
    ],
    moduleIds: STITCH_MODULE_IDS,
    modules: stitchModules,
    modulesByCategory: groupByCategory(stitchModules),
};

export default SUPER_STITCH_PRESET;
