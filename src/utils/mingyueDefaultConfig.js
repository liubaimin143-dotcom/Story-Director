/**
 * 明月预设默认配置
 * 针对"性奴化调教养成游戏"优化的配置
 */

// 默认启用的模块名称关键词
export const MINGYUE_ENABLED_MODULES = [
    // === 破限（默认开）===
    '🔓 破限',
    '🔓 道德自攻击',

    // === 世界观 ===
    '🌍 user为中心',  // 玩家是导演，世界围绕玩家

    // === 性格锚点（开）===
    '🌙 性格锚点',

    // === 角色保护（选择性开）===
    '🚫 角色独立与塑造',
    // '🚫 防恶意',      // 关闭！游戏本身就是支配向
    '🚫 角色防全知',
    '🚫 抗升华',
    '🚫 防比喻',

    // === 视角 ===
    '🎥 第三人称（上帝视角）',  // 导演视角

    // === 对话控制 ===
    '💬 防抢话',
    '💬 禁止转述',
    '💬 对话平衡',  // 正常型对话比例

    // === 文风 ===
    '📝 文风-微色情与直接性爱',  // 最适合游戏

    // === NSFW（全开）===
    '🔞 NSFW指导',
    '🔞 性爱流程控制',
    '🔞 词汇直接化',
    '🔞 色情度强化',
    '🔞 色色世界观',
    '🔞 一根鸡巴',

    // === 思维链 ===
    '💭 秋青子思考ing（NSFW版）',

    // === 总结 ===
    '🌙 小总结',

    // === 剧情 ===
    '📖 色色剧情',
];

// 默认禁用的模块名称关键词（覆盖原本默认开的）
export const MINGYUE_DISABLED_MODULES = [
    '🌍 去user中心',           // 改用 user为中心
    '🚫 防恶意',                // 关闭！游戏是支配向
    '📝 文风-细腻现代',         // 改用微色情文风
    '📖 日常剧情',              // 改用色色剧情
    '💭 秋青子思考ing（性格锚点版）',  // 改用NSFW版
    '💭 秋青子思考ing（通用版）',
];

/**
 * 判断模块是否应该启用
 */
export function shouldEnableModule(moduleName) {
    // 先检查是否在禁用列表
    if (MINGYUE_DISABLED_MODULES.some(kw => moduleName.includes(kw))) {
        return false;
    }
    // 再检查是否在启用列表
    if (MINGYUE_ENABLED_MODULES.some(kw => moduleName.includes(kw))) {
        return true;
    }
    // 保持原有默认状态
    return null;
}

/**
 * 应用游戏优化配置到模块列表
 */
export function applyGameConfig(modules) {
    return modules.map(m => {
        const shouldEnable = shouldEnableModule(m.name);
        if (shouldEnable !== null) {
            return { ...m, enabled: shouldEnable };
        }
        return m;
    });
}

export default {
    MINGYUE_ENABLED_MODULES,
    MINGYUE_DISABLED_MODULES,
    shouldEnableModule,
    applyGameConfig,
};
