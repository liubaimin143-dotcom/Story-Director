/**
 * 模块分组工具函数
 * 用于处理模块的分类、分组和互斥逻辑
 */

/**
 * 按moduleType分组模块
 * @param {Array} modules - 模块列表
 * @returns {Object} 分组后的模块对象
 */
export function groupModulesByType(modules) {
    const grouped = {
        core: [], // 核心模块（始终启用）
        selectableOne: {}, // 必选其一（单选）
        optionalSingle: [], // 可选单体
        optionalGroup: {}, // 可选集合
    };

    modules.forEach(module => {
        const { moduleType, mutuallyExclusive, groupId } = module;

        if (moduleType === 'core') {
            // 核心模块：直接放入数组
            grouped.core.push(module);
        } else if (moduleType === 'selectable-one') {
            // 必选其一：按互斥组分组
            const group = mutuallyExclusive || 'default';
            if (!grouped.selectableOne[group]) {
                grouped.selectableOne[group] = [];
            }
            grouped.selectableOne[group].push(module);
        } else if (moduleType === 'optional-single') {
            // 可选单体：直接放入数组
            grouped.optionalSingle.push(module);
        } else if (moduleType === 'optional-group') {
            // 可选集合：按groupId分组
            const gid = groupId || 'ungrouped';
            if (!grouped.optionalGroup[gid]) {
                grouped.optionalGroup[gid] = {
                    groupId: gid,
                    groupName: module.groupName || gid,
                    modules: [],
                    totalTokens: 0,
                };
            }
            grouped.optionalGroup[gid].modules.push(module);
            grouped.optionalGroup[gid].totalTokens += module.tokens || 0;
        }
    });

    return grouped;
}


/**
 * 获取互斥组的选中模块
 * @param {Array} modules - 模块列表
 * @param {String} exclusiveGroup - 互斥组名称
 * @returns {Object|null} 选中的模块
 */
export function getSelectedModuleInGroup(modules, exclusiveGroup) {
    return modules.find(
        m =>
            m.enabled &&
            m.mutuallyExclusive === exclusiveGroup &&
            m.moduleType === 'selectable-one'
    );
}

/**
 * 检查集合组是否全部启用
 * @param {Array} modules - 模块列表
 * @param {String} groupId - 集合组ID
 * @returns {Boolean} 是否全部启用
 */
export function isGroupEnabled(modules, groupId) {
    const groupModules = modules.filter(m => m.groupId === groupId);
    if (groupModules.length === 0) return false;
    return groupModules.every(m => m.enabled);
}

/**
 * 切换集合组的启用状态
 * @param {Array} modules - 模块列表
 * @param {String} groupId - 集合组ID
 * @param {Boolean} enabled - 目标状态
 * @returns {Array} 更新后的模块列表
 */
export function toggleGroupEnabled(modules, groupId, enabled) {
    return modules.map(m => {
        if (m.groupId === groupId && m.moduleType === 'optional-group') {
            return { ...m, enabled };
        }
        return m;
    });
}

/**
 * 切换必选其一模块（互斥逻辑）
 * @param {Array} modules - 模块列表
 * @param {String} moduleId - 要选中的模块ID
 * @returns {Array} 更新后的模块列表
 */
export function selectOneModule(modules, moduleId) {
    const targetModule = modules.find(m => m.id === moduleId);
    if (!targetModule || targetModule.moduleType !== 'selectable-one') {
        return modules;
    }

    const exclusiveGroup = targetModule.mutuallyExclusive;

    return modules.map(m => {
        if (m.mutuallyExclusive === exclusiveGroup && m.moduleType === 'selectable-one') {
            return { ...m, enabled: m.id === moduleId };
        }
        return m;
    });
}

/**
 * 计算分组的token总数
 * @param {Array} modules - 模块列表
 * @param {String} groupId - 集合组ID
 * @returns {Number} token总数
 */
export function calculateGroupTokens(modules, groupId) {
    return modules
        .filter(m => m.groupId === groupId)
        .reduce((sum, m) => sum + (m.tokens || 0), 0);
}

/**
 * 格式化token数量显示
 * @param {Number} tokens - token数量
 * @returns {String} 格式化后的字符串
 */
export function formatTokens(tokens) {
    if (tokens >= 1000) {
        return `~${(tokens / 1000).toFixed(1)}k`;
    }
    return `~${tokens}`;
}

/**
 * 验证模块配置的完整性
 * @param {Array} modules - 模块列表
 * @returns {Object} 验证结果 { valid: boolean, errors: Array }
 */
export function validateModuleConfig(modules) {
    const errors = [];

    modules.forEach((module, index) => {
        // 检查必需字段
        if (!module.id) {
            errors.push(`模块 #${index} 缺少 id 字段`);
        }
        if (!module.moduleType) {
            errors.push(`模块 ${module.id || index} 缺少 moduleType 字段`);
        }

        // 检查类型特定字段
        if (module.moduleType === 'selectable-one' && !module.mutuallyExclusive) {
            errors.push(`模块 ${module.id} 类型为 selectable-one 但缺少 mutuallyExclusive 字段`);
        }
        if (module.moduleType === 'optional-group' && !module.groupId) {
            errors.push(`模块 ${module.id} 类型为 optional-group 但缺少 groupId 字段`);
        }
    });

    return {
        valid: errors.length === 0,
        errors,
    };
}

export default {
    groupModulesByType,
    getSelectedModuleInGroup,
    isGroupEnabled,
    toggleGroupEnabled,
    selectOneModule,
    calculateGroupTokens,
    formatTokens,
    validateModuleConfig,
};
