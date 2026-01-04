import { useState } from 'react';
import { estimateTokens, formatTokenCount } from '../../utils/tokenCounter';
import { CATEGORY_CONFIG } from '../../utils/presetParser';

/**
 * 模块卡片组件
 * 显示单个预设模块的信息
 */
export default function ModuleCard({
    module,
    onToggle,
    onClick,
    isFromOther = false,
    otherSource = null,
}) {
    const { name, role, content, enabled, category } = module;

    // 计算 Token
    const tokens = estimateTokens(content);

    // 获取分类配置
    const categoryConfig = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.other;

    // 角色颜色映射
    const roleColors = {
        system: { bg: '#e3f2fd', color: '#1565c0' },
        user: { bg: '#f3e5f5', color: '#7b1fa2' },
        assistant: { bg: '#e8f5e9', color: '#2e7d32' },
    };
    const roleStyle = roleColors[role] || roleColors.system;

    return (
        <div
            className={`module-card ${!enabled ? 'disabled' : ''} ${isFromOther ? 'from-other' : ''}`}
            style={{
                background: 'var(--director-bg-paper)',
                border: '1px solid var(--director-border)',
                borderRadius: '8px',
                padding: '14px 16px',
                boxShadow: 'var(--director-shadow)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                transition: 'all 0.2s',
                cursor: 'pointer',
                opacity: enabled ? 1 : 0.5,
                borderLeft: isFromOther ? `3px solid ${otherSource?.color || '#4A90A4'}` : undefined,
            }}
            onClick={() => onClick?.(module)}
        >
            {/* 头部：名称 + 开关 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                    {/* 分类标签 */}
                    <span
                        style={{
                            fontSize: '10px',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            background: categoryConfig.color + '20',
                            color: categoryConfig.color,
                            marginRight: '8px',
                        }}
                    >
                        {categoryConfig.icon} {categoryConfig.label}
                    </span>
                    {/* 模块名称 */}
                    <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--director-ink-primary)' }}>
                        {name}
                    </span>
                </div>
                {/* Toggle 开关 */}
                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggle?.(module);
                    }}
                    style={{
                        width: '36px',
                        height: '20px',
                        background: enabled ? 'var(--director-accent)' : 'var(--director-bg-element)',
                        borderRadius: '10px',
                        position: 'relative',
                        cursor: 'pointer',
                        transition: 'background 0.2s',
                    }}
                >
                    <div style={{
                        position: 'absolute',
                        width: '16px',
                        height: '16px',
                        background: 'white',
                        borderRadius: '50%',
                        top: '2px',
                        left: enabled ? '18px' : '2px',
                        transition: 'left 0.2s',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                    }} />
                </div>
            </div>

            {/* 元信息：Token 数量 */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {/* Token 数量 */}
                <span style={{ fontSize: '11px', color: 'var(--director-ink-tertiary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>🔢</span> {formatTokenCount(tokens)} tokens
                </span>
            </div>

            {/* 内容预览 */}
            <div style={{
                fontSize: '11px',
                color: 'var(--director-ink-tertiary)',
                lineHeight: '1.5',
                maxHeight: '40px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
            }}>
                {content?.slice(0, 100)}...
            </div>
        </div>
    );
}
