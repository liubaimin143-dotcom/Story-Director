/**
 * Token 计算工具
 * 估算模块内容的 Token 消耗
 */

/**
 * 估算文本的 Token 数量
 * 规则：中文 2 token/字，英文 1.3 token/词，其他 0.5 token/字符
 * @param {string} text - 要计算的文本
 * @returns {number} 估算的 Token 数量
 */
export function estimateTokens(text) {
    if (!text) return 0;

    // 中文字符数
    const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;

    // 英文单词数
    const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;

    // 其他字符（标点、数字、空格等）
    const otherChars = text.length - chineseChars -
        (text.match(/[a-zA-Z]+/g) || []).join('').length;

    // 估算：中文 2 token/字，英文 1.3 token/词，其他 0.5 token/字符
    const tokens = Math.ceil(
        chineseChars * 2 +
        englishWords * 1.3 +
        otherChars * 0.5
    );

    return tokens;
}

/**
 * 计算模块列表的总 Token 数量
 * @param {Array} modules - 模块列表
 * @param {boolean} enabledOnly - 是否只计算启用的模块
 * @returns {number} 总 Token 数量
 */
export function calculateTotalTokens(modules, enabledOnly = true) {
    return modules.reduce((total, module) => {
        if (enabledOnly && !module.enabled) return total;
        return total + estimateTokens(module.content);
    }, 0);
}

/**
 * 按分类统计 Token 消耗
 * @param {Array} modules - 模块列表
 * @returns {Object} 分类 Token 统计 { category: tokenCount }
 */
export function getTokensByCategory(modules) {
    const stats = {};

    modules.forEach(module => {
        if (!module.enabled) return;

        const category = module.category || 'other';
        const tokens = estimateTokens(module.content);

        if (!stats[category]) {
            stats[category] = 0;
        }
        stats[category] += tokens;
    });

    return stats;
}

/**
 * 格式化 Token 数量显示
 * @param {number} tokens - Token 数量
 * @returns {string} 格式化后的字符串（如 "1.2K"）
 */
export function formatTokenCount(tokens) {
    if (tokens >= 1000) {
        return `${(tokens / 1000).toFixed(1)}K`;
    }
    return String(tokens);
}
