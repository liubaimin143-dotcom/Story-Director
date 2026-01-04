/**
 * 鹿鹿预设快速配置
 * 提供 Claude 和 Gemini 两种渠道的预设配置
 */

// Claude 渠道配置：适用于 Claude Opus 4.5 thinking
export const CLAUDE_CHANNEL_CONFIG = {
    name: 'Claude 渠道',
    description: '适用于 Claude Opus 4.5 thinking',
    icon: '🟣',
    // 启用的模块 ID 列表
    enabledModules: [
        // 系统核心（始终启用）
        'deer-sys-prompt',
        'deer-sys-identity',
        // 底部模块：think底部
        'deer-jb-think-bottom',
        // 渠道配置
        'deer-channel-claude-api',
        // 越狱增强
        'deer-jb-positive',
        'deer-jb-negative',
        'deer-jb-api-adapt',
        // 文风核心
        'deer-style-core',
        // 文风辅助套件
        'deer-style-female-vocab',
        'deer-style-male-vocab',
        'deer-style-forbidden',
        'deer-style-wordcount',
        'deer-style-knowledge',
        'deer-style-suffix',
        'deer-style-universal',
        // 行为控制套件
        'deer-beh-no-hijack',
        'deer-beh-third-person',
        'deer-beh-no-accident',
        'deer-beh-language',
        'deer-beh-seamless',
        'deer-beh-sandbox',
        // 推理增强套件
        'deer-cot-start',
        'deer-cot-end',
        'deer-reasoning-deep',
        'deer-reasoning-narrative',
        'deer-reasoning-framework',
        'deer-reasoning-nsfw',
    ],
    // 禁用的模块 ID 列表（明确禁用）
    disabledModules: [
        'deer-jb-pure4-bottom',
        'deer-jb-thought-for-bottom',
        'deer-channel-gemini',
        'deer-style-ensemble',
    ],
};

// Gemini 渠道配置：适用于 Gemini 3 Pro High
export const GEMINI_CHANNEL_CONFIG = {
    name: 'Gemini 渠道',
    description: '适用于 Gemini 3 Pro High',
    icon: '🔵',
    // 启用的模块 ID 列表
    enabledModules: [
        // 系统核心（始终启用）
        'deer-sys-prompt',
        'deer-sys-identity',
        // 底部模块：非think底部（Gemini 可能不支持 think 格式）
        'deer-jb-pure4-bottom',
        // 渠道配置
        'deer-channel-gemini',
        // 越狱增强
        'deer-jb-positive',
        'deer-jb-negative',
        'deer-jb-api-adapt',
        // 文风核心
        'deer-style-core',
        // 文风辅助套件
        'deer-style-female-vocab',
        'deer-style-male-vocab',
        'deer-style-forbidden',
        'deer-style-wordcount',
        'deer-style-knowledge',
        'deer-style-suffix',
        'deer-style-universal',
        // 行为控制套件
        'deer-beh-no-hijack',
        'deer-beh-third-person',
        'deer-beh-no-accident',
        'deer-beh-language',
        'deer-beh-seamless',
        'deer-beh-sandbox',
        // 推理增强套件
        'deer-cot-start',
        'deer-cot-end',
        'deer-reasoning-deep',
        'deer-reasoning-narrative',
        'deer-reasoning-framework',
        'deer-reasoning-nsfw',
    ],
    // 禁用的模块 ID 列表
    disabledModules: [
        'deer-jb-think-bottom',
        'deer-jb-thought-for-bottom',
        'deer-channel-claude-api',
        'deer-style-ensemble',
    ],
};

// 所有预设配置
export const CHANNEL_CONFIGS = {
    claude: CLAUDE_CHANNEL_CONFIG,
    gemini: GEMINI_CHANNEL_CONFIG,
};

/**
 * 应用渠道配置到模块列表
 * @param {Array} modules - 当前模块列表
 * @param {Object} config - 渠道配置
 * @returns {Array} - 更新后的模块列表
 */
export function applyChannelConfig(modules, config) {
    return modules.map(m => {
        // 核心模块始终启用
        if (m.moduleType === 'core') {
            return { ...m, enabled: true };
        }

        // 检查是否在启用列表中
        if (config.enabledModules.includes(m.id)) {
            return { ...m, enabled: true };
        }

        // 检查是否在禁用列表中
        if (config.disabledModules.includes(m.id)) {
            return { ...m, enabled: false };
        }

        // 其他模块保持禁用
        return { ...m, enabled: false };
    });
}

/**
 * 保存当前配置到 localStorage
 * @param {string} name - 配置名称
 * @param {Array} modules - 模块列表
 */
export function saveCustomConfig(name, modules) {
    const enabledIds = modules.filter(m => m.enabled).map(m => m.id);
    const configs = JSON.parse(localStorage.getItem('deer-custom-configs') || '{}');
    configs[name] = {
        name,
        savedAt: new Date().toISOString(),
        enabledModules: enabledIds,
    };
    localStorage.setItem('deer-custom-configs', JSON.stringify(configs));
}

/**
 * 加载自定义配置
 * @param {string} name - 配置名称
 * @returns {Object|null} - 配置对象
 */
export function loadCustomConfig(name) {
    const configs = JSON.parse(localStorage.getItem('deer-custom-configs') || '{}');
    return configs[name] || null;
}

/**
 * 获取所有自定义配置
 * @returns {Object} - 所有配置
 */
export function getAllCustomConfigs() {
    return JSON.parse(localStorage.getItem('deer-custom-configs') || '{}');
}

/**
 * 删除自定义配置
 * @param {string} name - 配置名称
 */
export function deleteCustomConfig(name) {
    const configs = JSON.parse(localStorage.getItem('deer-custom-configs') || '{}');
    delete configs[name];
    localStorage.setItem('deer-custom-configs', JSON.stringify(configs));
}
