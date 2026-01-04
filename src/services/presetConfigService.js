/**
 * 预设配置管理服务
 * 用于保存和加载导演模式中配置的预设
 */

const STORAGE_KEY = 'my-story-preset-configs';

/**
 * 获取所有保存的预设配置
 */
export function getAllPresetConfigs() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : {};
    } catch (e) {
        console.error('Failed to load preset configs:', e);
        return {};
    }
}

/**
 * 保存预设配置
 * @param {string} presetId - 预设ID（如 'mingyue'）
 * @param {Array} modules - 模块列表（带 enabled 状态）
 */
export function savePresetConfig(presetId, modules) {
    try {
        const configs = getAllPresetConfigs();
        configs[presetId] = {
            modules: modules.map(m => ({
                id: m.id,
                enabled: m.enabled,
            })),
            updatedAt: new Date().toISOString(),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
        console.log(`Preset config saved: ${presetId}`);
        return true;
    } catch (e) {
        console.error('Failed to save preset config:', e);
        return false;
    }
}

/**
 * 获取指定预设的配置
 * @param {string} presetId - 预设ID
 */
export function getPresetConfig(presetId) {
    const configs = getAllPresetConfigs();
    return configs[presetId] || null;
}

/**
 * 应用保存的配置到模块列表
 * @param {Array} modules - 原始模块列表
 * @param {string} presetId - 预设ID
 * @returns {Array} 应用配置后的模块列表
 */
export function applyPresetConfig(modules, presetId) {
    const config = getPresetConfig(presetId);
    if (!config) return modules;

    // 创建 ID -> enabled 映射
    const enabledMap = {};
    config.modules.forEach(m => {
        enabledMap[m.id] = m.enabled;
    });

    // 应用配置
    return modules.map(m => ({
        ...m,
        enabled: enabledMap[m.id] !== undefined ? enabledMap[m.id] : m.enabled,
    }));
}

/**
 * 删除预设配置
 * @param {string} presetId - 预设ID
 */
export function deletePresetConfig(presetId) {
    try {
        const configs = getAllPresetConfigs();
        delete configs[presetId];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
        return true;
    } catch (e) {
        console.error('Failed to delete preset config:', e);
        return false;
    }
}

/**
 * 强制清除所有预设配置（开发用）
 */
export function clearAllPresetConfigs() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        console.log('All preset configs cleared');
        return true;
    } catch (e) {
        console.error('Failed to clear preset configs:', e);
        return false;
    }
}

// 开发模式：自动清除旧配置，应用新的游戏优化配置
// 取消下面的注释来强制重置
// clearAllPresetConfigs();

/**
 * 获取可用的预设列表（已配置的）
 * @returns {Array} 预设信息列表
 */
export function getAvailablePresets() {
    const configs = getAllPresetConfigs();
    const presets = [];

    // 明月预设
    if (configs['mingyue']) {
        presets.push({
            id: 'mingyue',
            name: '🌙 明月预设',
            description: '明月秋青v5.0',
            configuredAt: configs['mingyue'].updatedAt,
        });
    }

    // 鹿鹿预设
    if (configs['deer']) {
        presets.push({
            id: 'deer',
            name: '🦌 鹿鹿预设',
            description: '反重力预设',
            configuredAt: configs['deer'].updatedAt,
        });
    }

    return presets;
}

/**
 * 构建预设的系统提示
 * 将启用的模块合并成完整的 prompt
 * @param {Array} modules - 模块列表
 * @returns {string} 合并后的系统提示
 */
export function buildPresetPrompt(modules) {
    const enabledModules = modules.filter(m => m.enabled && m.content);

    // 按 role 分组
    const systemPrompts = enabledModules
        .filter(m => m.role === 'system')
        .map(m => m.content)
        .join('\n\n');

    const userPrompts = enabledModules
        .filter(m => m.role === 'user')
        .map(m => m.content)
        .join('\n\n');

    const assistantPrompts = enabledModules
        .filter(m => m.role === 'assistant')
        .map(m => m.content)
        .join('\n\n');

    return {
        system: systemPrompts,
        user: userPrompts,
        assistant: assistantPrompts,
        totalTokens: enabledModules.reduce((sum, m) => sum + (m.tokens || 0), 0),
    };
}

export default {
    getAllPresetConfigs,
    savePresetConfig,
    getPresetConfig,
    applyPresetConfig,
    deletePresetConfig,
    getAvailablePresets,
    buildPresetPrompt,
};
