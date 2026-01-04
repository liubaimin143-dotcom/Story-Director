import { useMemo, useState } from 'react';
import SelectableOneGroup from './SelectableOneGroup';
import OptionalSingleGroup from './OptionalSingleGroup';
import OptionalGroupCollapse from './OptionalGroupCollapse';
import {
    groupModulesByType,
    selectOneModule,
    isGroupEnabled,
    toggleGroupEnabled,
    calculateGroupTokens,
    formatTokens,
} from '../../utils/moduleGrouping';
import {
    CHANNEL_CONFIGS,
    applyChannelConfig,
    saveCustomConfig,
    getAllCustomConfigs,
} from '../../data/presets/channelConfigs';


/**
 * 模块分组面板组件
 * 整合所有三种类型的模块组：必选其一、可选单体、可选集合
 * 采用两行布局：上方为核心选择，下方为扩展套件
 */
export default function ModuleGroupPanel({
    modules = [],
    onModulesChange,
}) {
    // 按类型分组模块
    const grouped = useMemo(() => {
        return groupModulesByType(modules);
    }, [modules]);

    // 计算总启用 token
    const totalEnabledTokens = useMemo(() => {
        return modules
            .filter(m => m.enabled)
            .reduce((sum, m) => sum + (m.tokens || 0), 0);
    }, [modules]);

    const enabledCount = modules.filter(m => m.enabled).length;

    // 处理必选其一模块的选择
    const handleSelectOne = (moduleId) => {
        const updated = selectOneModule(modules, moduleId);
        onModulesChange?.(updated);
    };

    // 处理可选单体模块的切换
    const handleToggleSingle = (moduleId, enabled) => {
        const updated = modules.map(m =>
            m.id === moduleId ? { ...m, enabled } : m
        );
        onModulesChange?.(updated);
    };

    // 处理可选集合的切换
    const handleToggleGroup = (groupId, enabled) => {
        const updated = toggleGroupEnabled(modules, groupId, enabled);
        onModulesChange?.(updated);
    };

    return (
        <div className="module-panel-container">
            {/* 面板统计头部 */}
            <div className="panel-stats-bar">
                <div className="stats-left">
                    <span className="stats-icon">📦</span>
                    <span className="stats-label">模块总览</span>
                </div>
                <div className="stats-right">
                    <button
                        className="save-config-btn"
                        onClick={() => {
                            const name = prompt('输入配置名称：');
                            if (name) {
                                saveCustomConfig(name, modules);
                                alert(`已保存配置：${name}`);
                            }
                        }}
                        title="保存当前配置"
                    >
                        💾 保存
                    </button>
                    <div className="stats-divider" />
                    <div className="stats-item">
                        <span className="stats-value">{enabledCount}</span>
                        <span className="stats-unit">已启用</span>
                    </div>
                    <div className="stats-divider" />
                    <div className="stats-item highlight">
                        <span className="stats-value">{formatTokens(totalEnabledTokens)}</span>
                        <span className="stats-unit">Token</span>
                    </div>
                </div>
            </div>

            {/* 核心选择区：必选其一 + 可选单体 */}


            <div className="section-title">
                <span className="section-icon">🎛️</span>
                <span>核心配置</span>
                <span className="section-hint">选择基础模块组合</span>
            </div>
            <div className="core-selection-grid">

                {/* 必选其一：文风选择 */}
                {grouped.selectableOne['writing-style'] && (
                    <SelectableOneGroup
                        title="文风选择"
                        icon="📝"
                        options={grouped.selectableOne['writing-style']}
                        selectedId={grouped.selectableOne['writing-style'].find(m => m.enabled)?.id}
                        onChange={handleSelectOne}
                    />
                )}

                {/* 必选其一：破限底部 */}
                {grouped.selectableOne['jailbreak-bottom'] && (
                    <SelectableOneGroup
                        title="破限底部"
                        icon="🔓"
                        options={grouped.selectableOne['jailbreak-bottom']}
                        selectedId={grouped.selectableOne['jailbreak-bottom'].find(m => m.enabled)?.id}
                        onChange={handleSelectOne}
                    />
                )}

                {/* 可选单体：越狱增强 */}
                {grouped.optionalSingle.length > 0 && (
                    <OptionalSingleGroup
                        title="越狱增强"
                        icon="⚡"
                        modules={grouped.optionalSingle}
                        onToggle={handleToggleSingle}
                    />
                )}
            </div>

            {/* 扩展套件区：可选集合 */}
            <div className="section-title">
                <span className="section-icon">🧩</span>
                <span>扩展套件</span>
                <span className="section-hint">按需启用功能包</span>
            </div>
            <div className="suite-selection-grid">
                {/* 可选集合：文风辅助套件 */}
                {grouped.optionalGroup['style-assist-suite'] && (
                    <OptionalGroupCollapse
                        key="style-assist-suite"
                        groupId="style-assist-suite"
                        groupName="文风辅助套件"
                        icon="🎨"
                        modules={grouped.optionalGroup['style-assist-suite'].modules}
                        totalTokens={calculateGroupTokens(modules, 'style-assist-suite')}
                        enabled={isGroupEnabled(modules, 'style-assist-suite')}
                        onToggleGroup={handleToggleGroup}
                    />
                )}

                {/* 可选集合：行为控制套件 */}
                {grouped.optionalGroup['behavior-suite'] && (
                    <OptionalGroupCollapse
                        key="behavior-suite"
                        groupId="behavior-suite"
                        groupName="行为控制套件"
                        icon="🎭"
                        modules={grouped.optionalGroup['behavior-suite'].modules}
                        totalTokens={calculateGroupTokens(modules, 'behavior-suite')}
                        enabled={isGroupEnabled(modules, 'behavior-suite')}
                        onToggleGroup={handleToggleGroup}
                    />
                )}

                {/* 可选集合：推理增强套件 */}
                {grouped.optionalGroup['reasoning-suite'] && (
                    <OptionalGroupCollapse
                        key="reasoning-suite"
                        groupId="reasoning-suite"
                        groupName="推理增强套件"
                        icon="🧠"
                        modules={grouped.optionalGroup['reasoning-suite'].modules}
                        totalTokens={calculateGroupTokens(modules, 'reasoning-suite')}
                        enabled={isGroupEnabled(modules, 'reasoning-suite')}
                        onToggleGroup={handleToggleGroup}
                    />
                )}
            </div>

            <style>{`
                .module-panel-container {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                    padding: 0;
                }

                .panel-stats-bar {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 12px 16px;
                    background: linear-gradient(135deg, var(--bg-canvas) 0%, var(--bg-element) 100%);
                    border-radius: 10px;
                    border: 1px solid var(--border-line);
                }

                .stats-left {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .stats-icon {
                    font-size: 18px;
                }

                .stats-label {
                    font-size: 14px;
                    font-weight: 600;
                    color: var(--ink-primary);
                }

                .stats-right {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .stats-item {
                    display: flex;
                    align-items: baseline;
                    gap: 4px;
                }

                .stats-value {
                    font-size: 16px;
                    font-weight: 700;
                    color: var(--ink-primary);
                }

                .stats-item.highlight .stats-value {
                    color: var(--accent-color);
                }

                .stats-unit {
                    font-size: 11px;
                    color: var(--ink-tertiary);
                }

                .stats-divider {
                    width: 1px;
                    height: 20px;
                    background: var(--border-line);
                }

                .section-title {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 13px;
                    font-weight: 600;
                    color: var(--ink-secondary);
                    padding: 4px 0;
                }

                .section-icon {
                    font-size: 14px;
                }

                .section-hint {
                    font-size: 11px;
                    font-weight: normal;
                    color: var(--ink-tertiary);
                    margin-left: auto;
                }

                .core-modules-bar {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                    margin-bottom: 16px;
                }

                .core-module-chip {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    padding: 8px 12px;
                    background: linear-gradient(135deg, rgba(91, 168, 91, 0.1) 0%, rgba(91, 168, 91, 0.05) 100%);
                    border: 1px solid rgba(91, 168, 91, 0.3);
                    border-radius: 20px;
                    font-size: 12px;
                }

                .core-module-chip .chip-status {
                    color: var(--cat-behavior);
                    font-weight: 600;
                }

                .core-module-chip .chip-name {
                    color: var(--ink-primary);
                    font-weight: 500;
                }

                .core-module-chip .chip-tokens {
                    color: var(--ink-tertiary);
                    font-size: 11px;
                }

                .core-selection-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                    gap: 12px;
                    align-items: start;
                }

                .suite-selection-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                    gap: 12px;
                    align-items: start;
                }

                .save-config-btn {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    padding: 4px 12px;
                    height: 28px;
                    border: 1px solid rgba(91, 168, 91, 0.4);
                    border-radius: 6px;
                    font-size: 12px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    background: linear-gradient(135deg, rgba(91, 168, 91, 0.15) 0%, rgba(91, 168, 91, 0.08) 100%);
                    color: var(--ink-primary);
                    margin-right: 12px;
                }

                .save-config-btn:hover {
                    background: linear-gradient(135deg, rgba(91, 168, 91, 0.25) 0%, rgba(91, 168, 91, 0.15) 100%);
                    border-color: rgba(91, 168, 91, 0.6);
                    transform: translateY(-1px);
                    box-shadow: 0 2px 8px rgba(91, 168, 91, 0.2);
                }

                @media (max-width: 900px) {
                    .core-selection-grid,
                    .suite-selection-grid {
                        grid-template-columns: 1fr;
                    }
                }

            `}</style>

        </div>
    );
}
