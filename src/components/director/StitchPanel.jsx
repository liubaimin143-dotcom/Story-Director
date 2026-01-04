import { useMemo } from 'react';
import { formatTokenCount, getTokensByCategory } from '../../utils/tokenCounter';
import { CATEGORY_CONFIG } from '../../utils/presetParser';

/**
 * 缝合面板组件（右栏）
 * 显示基础预设、混入模块、Token统计
 */
export default function StitchPanel({
    basePreset = null,
    mixedModules = [],
    modules = [],
    activeTab = 'stitch',
    onTabChange,
    onRemoveBase,
    onRemoveMixed,
    onClearAll,
}) {
    // Token 统计
    const tokenStats = useMemo(() => {
        const stats = getTokensByCategory(modules.filter(m => m.enabled));
        const total = Object.values(stats).reduce((a, b) => a + b, 0);
        return { byCategory: stats, total };
    }, [modules]);

    return (
        <div className="stitch-panel">
            {/* Tab 切换 */}
            <div className="panel-tabs" style={{
                display: 'flex',
                borderBottom: '1px solid var(--director-border)',
            }}>
                <button
                    className={`panel-tab ${activeTab === 'stitch' ? 'active' : ''}`}
                    onClick={() => onTabChange?.('stitch')}
                    style={{
                        flex: 1,
                        padding: '14px',
                        textAlign: 'center',
                        fontSize: '13px',
                        fontWeight: '500',
                        color: activeTab === 'stitch' ? 'var(--director-accent)' : 'var(--director-ink-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        borderBottom: activeTab === 'stitch' ? '2px solid var(--director-accent)' : '2px solid transparent',
                    }}
                >
                    🧵 预设缝合
                </button>
                <button
                    className={`panel-tab ${activeTab === 'stats' ? 'active' : ''}`}
                    onClick={() => onTabChange?.('stats')}
                    style={{
                        flex: 1,
                        padding: '14px',
                        textAlign: 'center',
                        fontSize: '13px',
                        fontWeight: '500',
                        color: activeTab === 'stats' ? 'var(--director-accent)' : 'var(--director-ink-secondary)',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        borderBottom: activeTab === 'stats' ? '2px solid var(--director-accent)' : '2px solid transparent',
                    }}
                >
                    📊 统计
                </button>
            </div>

            {/* 面板内容 */}
            <div className="panel-content" style={{ padding: '16px', overflowY: 'auto', flex: 1 }}>
                {activeTab === 'stitch' && (
                    <>
                        {/* 基础预设槽 */}
                        <div className="stitch-section" style={{ marginBottom: '20px' }}>
                            <h4 style={{ fontSize: '12px', fontWeight: '600', color: 'var(--director-ink-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                基础预设
                            </h4>
                            {basePreset ? (
                                <div style={{
                                    background: 'var(--director-bg-paper)',
                                    border: '2px solid var(--director-border)',
                                    borderRadius: '8px',
                                    padding: '12px 16px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                }}>
                                    <div>
                                        <span style={{ fontSize: '13px', fontWeight: '500' }}>{basePreset.name}</span>
                                        <span style={{ fontSize: '11px', color: 'var(--director-ink-tertiary)', marginLeft: '8px' }}>
                                            {basePreset.moduleCount} 个模块
                                        </span>
                                    </div>
                                    <button onClick={onRemoveBase} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--director-ink-tertiary)' }}>✕</button>
                                </div>
                            ) : (
                                <div style={{
                                    background: 'var(--director-bg-element)',
                                    border: '2px dashed var(--director-border)',
                                    borderRadius: '8px',
                                    padding: '20px',
                                    textAlign: 'center',
                                    color: 'var(--director-ink-tertiary)',
                                    fontSize: '12px',
                                }}>
                                    点击左侧预设选择基础
                                </div>
                            )}
                        </div>

                        {/* 混入模块 */}
                        <div className="stitch-section" style={{ marginBottom: '20px' }}>
                            <h4 style={{ fontSize: '12px', fontWeight: '600', color: 'var(--director-ink-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                混入模块 ({mixedModules.length})
                            </h4>
                            {mixedModules.map((mixed, index) => (
                                <div key={index} style={{
                                    background: 'var(--director-bg-paper)',
                                    border: `1px solid ${mixed.source?.color || 'var(--director-border)'}`,
                                    borderLeft: `3px solid ${mixed.source?.color || 'var(--director-accent)'}`,
                                    borderRadius: '6px',
                                    padding: '10px 12px',
                                    marginBottom: '8px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    fontSize: '12px',
                                }}>
                                    <span>{mixed.name}</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '10px', color: mixed.source?.color }}>← {mixed.source?.name}</span>
                                        <button onClick={() => onRemoveMixed?.(index)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--director-ink-tertiary)' }}>✕</button>
                                    </div>
                                </div>
                            ))}
                            <div style={{
                                background: 'var(--director-bg-element)',
                                border: '2px dashed var(--director-border)',
                                borderRadius: '6px',
                                padding: '12px',
                                textAlign: 'center',
                                color: 'var(--director-ink-tertiary)',
                                fontSize: '11px',
                            }}>
                                + 从其他预设拖入模块
                            </div>
                        </div>

                        {/* 操作按钮 */}
                        {(basePreset || mixedModules.length > 0) && (
                            <button onClick={onClearAll} style={{
                                width: '100%',
                                padding: '10px',
                                background: 'transparent',
                                border: '1px solid var(--director-border)',
                                borderRadius: '6px',
                                color: 'var(--director-ink-secondary)',
                                fontSize: '12px',
                                cursor: 'pointer',
                            }}>
                                🔄 一键还原
                            </button>
                        )}
                    </>
                )}

                {activeTab === 'stats' && (
                    <div className="token-breakdown" style={{
                        background: 'var(--director-bg-element)',
                        borderRadius: '8px',
                        padding: '16px',
                    }}>
                        <h4 style={{ fontSize: '12px', fontWeight: '600', marginBottom: '12px' }}>📊 Token 分布</h4>
                        {Object.entries(tokenStats.byCategory).map(([category, tokens]) => {
                            const config = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.other;
                            return (
                                <div key={category} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    fontSize: '12px',
                                    padding: '8px 0',
                                    borderBottom: '1px solid var(--director-border)',
                                }}>
                                    <span>
                                        <span style={{
                                            width: '8px',
                                            height: '8px',
                                            borderRadius: '50%',
                                            background: config.color,
                                            display: 'inline-block',
                                            marginRight: '8px',
                                        }} />
                                        {config.label}
                                    </span>
                                    <span>{formatTokenCount(tokens)}</span>
                                </div>
                            );
                        })}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '13px',
                            fontWeight: '600',
                            paddingTop: '12px',
                            marginTop: '4px',
                            borderTop: '2px solid var(--director-border)',
                        }}>
                            <span>🎯 总计</span>
                            <span style={{ color: 'var(--director-accent)' }}>{formatTokenCount(tokenStats.total)}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
