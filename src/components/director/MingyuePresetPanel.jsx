import { useState, useEffect, useMemo, useCallback } from 'react';
import { parseMingyuePreset, calculateTotalTokens, MINGYUE_MODULE_GROUPS } from '../../utils/mingyuePresetParser';
import { savePresetConfig, getPresetConfig, applyPresetConfig } from '../../services/presetConfigService';
import { applyGameConfig } from '../../utils/mingyueDefaultConfig';
import './MingyuePresetPanel.css';

/**
 * 明月预设专用面板
 * 只显示几选一和可选模块，简化界面
 * 默认全部折叠
 */
export default function MingyuePresetPanel({
    presetData,
    onModulesChange,
}) {
    // 解析预设（只解析一次，获取分组结构）
    const parsedPreset = useMemo(() => {
        if (!presetData) return null;
        return parseMingyuePreset(presetData);
    }, [presetData]);

    // 模块状态管理（这是实际的状态，UI从这里读取）
    const [modules, setModules] = useState([]);

    // 折叠状态管理（默认全部折叠）
    const [expandedGroups, setExpandedGroups] = useState({});

    // 初始化模块状态（从保存的配置恢复，或应用游戏优化配置）
    useEffect(() => {
        if (parsedPreset) {
            // 尝试从保存的配置恢复状态
            const savedConfig = getPresetConfig('mingyue');
            if (savedConfig) {
                // 有保存的配置，恢复它
                const restored = applyPresetConfig(parsedPreset.allModules, 'mingyue');
                setModules(restored);
            } else {
                // 没有保存的配置，应用游戏优化默认配置
                const gameOptimized = applyGameConfig(parsedPreset.allModules);
                setModules(gameOptimized);
                // 立即保存这个配置
                savePresetConfig('mingyue', gameOptimized);
                console.log('已应用游戏优化配置');
            }
        }
    }, [parsedPreset]);

    // 自动保存配置（防抖）
    useEffect(() => {
        if (modules.length === 0) return;

        const timer = setTimeout(() => {
            savePresetConfig('mingyue', modules);
        }, 500); // 500ms 防抖

        return () => clearTimeout(timer);
    }, [modules]);

    // 根据 modules 状态重新构建显示用的分组数据
    const displayGroups = useMemo(() => {
        if (!parsedPreset) return { selectableGroups: {}, optionalModules: {} };

        // 创建 ID -> module 的映射，从 modules 状态获取最新的 enabled 状态
        const moduleMap = {};
        modules.forEach(m => {
            moduleMap[m.id] = m;
        });

        // 重新构建 selectableGroups，使用最新的 enabled 状态
        const selectableGroups = {};
        for (const [groupId, group] of Object.entries(parsedPreset.selectableGroups)) {
            selectableGroups[groupId] = {
                ...group,
                modules: group.modules.map(m => ({
                    ...m,
                    enabled: moduleMap[m.id]?.enabled ?? m.enabled
                }))
            };
        }

        // 重新构建 optionalModules
        const optionalModules = {};
        for (const [groupId, group] of Object.entries(parsedPreset.optionalModules)) {
            optionalModules[groupId] = {
                ...group,
                modules: group.modules.map(m => ({
                    ...m,
                    enabled: moduleMap[m.id]?.enabled ?? m.enabled
                }))
            };
        }

        return { selectableGroups, optionalModules };
    }, [parsedPreset, modules]);

    // 计算统计信息
    const stats = useMemo(() => {
        const enabledCount = modules.filter(m => m.enabled).length;
        const totalTokens = modules
            .filter(m => m.enabled)
            .reduce((sum, m) => sum + (m.tokens || 0), 0);
        return { enabledCount, totalTokens };
    }, [modules]);

    // 切换折叠状态
    const toggleExpand = (groupId) => {
        setExpandedGroups(prev => ({
            ...prev,
            [groupId]: !prev[groupId]
        }));
    };

    // 展开全部
    const expandAll = () => {
        const allGroupIds = {};
        if (parsedPreset) {
            Object.keys(parsedPreset.selectableGroups).forEach(id => {
                allGroupIds[`selectable-${id}`] = true;
            });
            Object.keys(parsedPreset.optionalModules).forEach(id => {
                allGroupIds[`optional-${id}`] = true;
            });
        }
        setExpandedGroups(allGroupIds);
    };

    // 折叠全部
    const collapseAll = () => {
        setExpandedGroups({});
    };

    // 处理互斥组选择
    const handleSelectOne = (groupId, moduleId) => {
        // 找到该组的所有模块ID
        const groupModuleIds = parsedPreset.selectableGroups[groupId]?.modules.map(m => m.id) || [];

        const updated = modules.map(m => {
            // 如果是该组的模块，根据ID设置enabled
            if (groupModuleIds.includes(m.id)) {
                return { ...m, enabled: m.id === moduleId };
            }
            return m;
        });

        setModules(updated);
        onModulesChange?.(updated);
    };

    // 处理可选模块切换
    const handleToggleOptional = (moduleId) => {
        const updated = modules.map(m => {
            if (m.id === moduleId) {
                return { ...m, enabled: !m.enabled };
            }
            return m;
        });
        setModules(updated);
        onModulesChange?.(updated);
    };

    // 重置为游戏优化配置
    const handleResetToGameConfig = () => {
        if (parsedPreset) {
            const gameOptimized = applyGameConfig(parsedPreset.allModules);
            setModules(gameOptimized);
            savePresetConfig('mingyue', gameOptimized);
            alert('已重置为游戏优化配置！');
        }
    };

    // 格式化 token 显示
    const formatTokens = (tokens) => {
        if (tokens >= 1000) {
            return `${(tokens / 1000).toFixed(1)}k`;
        }
        return `${tokens}`;
    };

    // 获取组的当前选中状态描述
    const getSelectedLabel = (groupId) => {
        const group = displayGroups.selectableGroups[groupId];
        if (!group) return '未选择';
        const selected = group.modules.find(m => m.enabled);
        if (selected) {
            const name = selected.name.replace(/^[📝🎥💬📖💭🌍🎮]\s*/, '').replace(/（.*）$/, '');
            return name.length > 10 ? name.slice(0, 10) + '...' : name;
        }
        return '未选择';
    };

    // 获取可选组的启用数量
    const getEnabledCount = (groupId) => {
        const group = displayGroups.optionalModules[groupId];
        if (!group) return 0;
        return group.modules.filter(m => m.enabled).length;
    };

    if (!parsedPreset) {
        return <div className="mingyue-panel-loading">加载中...</div>;
    }

    return (
        <div className="mingyue-preset-panel">
            {/* 统计头部 */}
            <div className="mingyue-stats-bar">
                <div className="stats-left">
                    <span className="stats-icon">🌙</span>
                    <span className="stats-label">明月秋青预设</span>
                    <span className="stats-version">v5.0</span>
                </div>
                <div className="stats-right">
                    <button className="collapse-btn" onClick={expandAll} title="展开全部">
                        ▼ 展开
                    </button>
                    <button className="collapse-btn" onClick={collapseAll} title="折叠全部">
                        ▲ 折叠
                    </button>
                    <button className="reset-btn" onClick={handleResetToGameConfig} title="重置为游戏优化配置">
                        🔄 重置
                    </button>
                    <div className="stats-divider" />
                    <div className="stats-item">
                        <span className="stats-value">{stats.enabledCount}</span>
                        <span className="stats-unit">已启用</span>
                    </div>
                    <div className="stats-divider" />
                    <div className="stats-item highlight">
                        <span className="stats-value">{formatTokens(stats.totalTokens)}</span>
                        <span className="stats-unit">Token</span>
                    </div>
                </div>
            </div>

            {/* 互斥选择区 */}
            <div className="mingyue-section">
                <div className="section-title">
                    <span className="section-icon">🎛️</span>
                    <span>核心配置</span>
                    <span className="section-hint">每组选择一个</span>
                </div>

                <div className="selectable-groups-container">
                    {Object.entries(displayGroups.selectableGroups).map(([groupId, group]) => {
                        const isExpanded = expandedGroups[`selectable-${groupId}`];
                        return (
                            <div key={groupId} className={`selectable-group-card ${isExpanded ? 'expanded' : 'collapsed'}`}>
                                <div
                                    className="group-header clickable"
                                    onClick={() => toggleExpand(`selectable-${groupId}`)}
                                >
                                    <span className="group-icon">{group.icon}</span>
                                    <span className="group-name">{group.name}</span>
                                    <span className="group-selected-label">
                                        {getSelectedLabel(groupId)}
                                    </span>
                                    <span className="group-count">{group.modules.length}选1</span>
                                    <span className="expand-icon">{isExpanded ? '▲' : '▼'}</span>
                                </div>
                                {isExpanded && (
                                    <div className="group-options">
                                        {group.modules.map(module => (
                                            <div
                                                key={module.id}
                                                className={`option-item ${module.enabled ? 'selected' : ''}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleSelectOne(groupId, module.id);
                                                }}
                                            >
                                                <span className="option-radio">
                                                    {module.enabled ? '●' : '○'}
                                                </span>
                                                <span className="option-name" title={module.name}>
                                                    {module.name.replace(/^[📝🎥💬📖💭🌍]\s*/, '').replace(/（.*）$/, '')}
                                                </span>
                                                <span className="option-tokens">
                                                    {formatTokens(module.tokens)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 可选模块区 */}
            <div className="mingyue-section">
                <div className="section-title">
                    <span className="section-icon">✨</span>
                    <span>可选功能</span>
                    <span className="section-hint">按需启用</span>
                </div>

                <div className="optional-groups-container">
                    {Object.entries(displayGroups.optionalModules).map(([groupId, group]) => {
                        const isExpanded = expandedGroups[`optional-${groupId}`];
                        const enabledCount = getEnabledCount(groupId);
                        return (
                            <div key={groupId} className={`optional-group-card ${isExpanded ? 'expanded' : 'collapsed'}`}>
                                <div
                                    className="group-header clickable"
                                    onClick={() => toggleExpand(`optional-${groupId}`)}
                                >
                                    <span className="group-icon">{group.icon}</span>
                                    <span className="group-name">{group.name}</span>
                                    <span className={`group-enabled-count ${enabledCount > 0 ? 'has-enabled' : ''}`}>
                                        {enabledCount > 0 ? `${enabledCount}/${group.modules.length}` : `0/${group.modules.length}`}
                                    </span>
                                    <span className="expand-icon">{isExpanded ? '▲' : '▼'}</span>
                                </div>
                                {isExpanded && (
                                    <div className="optional-modules">
                                        {group.modules.map(module => (
                                            <div
                                                key={module.id}
                                                className={`optional-item ${module.enabled ? 'enabled' : ''}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleToggleOptional(module.id);
                                                }}
                                            >
                                                <span className="optional-toggle">
                                                    {module.enabled ? '✓' : ''}
                                                </span>
                                                <span className="optional-name" title={module.name}>
                                                    {module.name.replace(/^[🚫🔞✨]\s*/, '').replace(/（.*）$/, '')}
                                                </span>
                                                <span className="optional-tokens">
                                                    {formatTokens(module.tokens)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
