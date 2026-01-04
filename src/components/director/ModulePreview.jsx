import { useState, useMemo } from 'react';
import { estimateTokens, formatTokenCount } from '../../utils/tokenCounter';
import { CATEGORY_CONFIG } from '../../utils/presetParser';

/**
 * 模块预览弹窗组件
 * 智能排版显示模块内容
 */
export default function ModulePreview({
    module,
    isOpen,
    onClose,
    onEdit,
}) {
    if (!isOpen || !module) return null;

    const { name, role, content, category, enabled } = module;
    const tokens = estimateTokens(content);
    const categoryConfig = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.other;

    // 智能排版：解析 XML 标签并格式化
    const formattedContent = useMemo(() => {
        if (!content) return [];

        const blocks = [];
        // 简单的 XML 标签识别
        const tagRegex = /<(\w+)>([\s\S]*?)<\/\1>/g;
        let lastIndex = 0;
        let match;

        while ((match = tagRegex.exec(content)) !== null) {
            // 标签前的文本
            if (match.index > lastIndex) {
                const text = content.slice(lastIndex, match.index).trim();
                if (text) {
                    blocks.push({ type: 'text', content: text });
                }
            }
            // 标签块
            blocks.push({
                type: 'tag',
                tagName: match[1],
                content: match[2].trim(),
            });
            lastIndex = match.index + match[0].length;
        }

        // 剩余文本
        if (lastIndex < content.length) {
            const text = content.slice(lastIndex).trim();
            if (text) {
                blocks.push({ type: 'text', content: text });
            }
        }

        // 如果没有识别到标签，整体作为文本
        if (blocks.length === 0) {
            blocks.push({ type: 'text', content: content });
        }

        return blocks;
    }, [content]);

    // 提取关键参数（如字数要求）
    const extractedParams = useMemo(() => {
        const params = [];
        // 字数要求
        const wordMatch = content?.match(/(\d+)\s*字/);
        if (wordMatch) {
            params.push({ label: '字数要求', value: `${wordMatch[1]} 字` });
        }
        // Token 相关
        const tokenMatch = content?.match(/(\d+)\s*token/i);
        if (tokenMatch) {
            params.push({ label: 'Token 限制', value: `${tokenMatch[1]} tokens` });
        }
        return params;
    }, [content]);

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
        }} onClick={onClose}>
            <div style={{
                background: 'var(--director-bg-paper)',
                borderRadius: '12px',
                width: '90%',
                maxWidth: '700px',
                maxHeight: '80vh',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            }} onClick={e => e.stopPropagation()}>
                {/* 头部 */}
                <div style={{
                    padding: '20px 24px',
                    borderBottom: '1px solid var(--director-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}>
                    <div>
                        <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '6px' }}>
                            👁️ {name}
                        </div>
                        <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--director-ink-tertiary)' }}>
                            <span style={{ padding: '2px 8px', background: categoryConfig.color + '20', color: categoryConfig.color, borderRadius: '4px' }}>
                                {categoryConfig.icon} {categoryConfig.label}
                            </span>
                            <span>📊 {formatTokenCount(tokens)} tokens</span>
                            <span>📏 {content?.length || 0} 字符</span>
                            <span style={{ color: enabled ? '#27ae60' : '#e74c3c' }}>
                                {enabled ? '✅ 已启用' : '❌ 已禁用'}
                            </span>
                        </div>
                    </div>
                    <button onClick={onClose} style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '20px',
                        cursor: 'pointer',
                        color: 'var(--director-ink-tertiary)',
                    }}>✕</button>
                </div>

                {/* 提取的参数 */}
                {extractedParams.length > 0 && (
                    <div style={{
                        padding: '12px 24px',
                        background: 'var(--director-bg-element)',
                        display: 'flex',
                        gap: '16px',
                        fontSize: '12px',
                    }}>
                        <span style={{ fontWeight: '500' }}>⚙️ 关键参数:</span>
                        {extractedParams.map((p, i) => (
                            <span key={i} style={{ color: 'var(--director-accent)' }}>
                                {p.label}: <strong>{p.value}</strong>
                            </span>
                        ))}
                    </div>
                )}

                {/* 内容区域 */}
                <div style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '20px 24px',
                }}>
                    {formattedContent.map((block, index) => (
                        <div key={index} style={{ marginBottom: '16px' }}>
                            {block.type === 'tag' && (
                                <div style={{
                                    background: 'var(--director-bg-element)',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                }}>
                                    <div style={{
                                        padding: '8px 12px',
                                        background: 'var(--director-accent)',
                                        color: 'white',
                                        fontSize: '11px',
                                        fontWeight: '500',
                                        fontFamily: 'monospace',
                                    }}>
                                        &lt;{block.tagName}&gt;
                                    </div>
                                    <div style={{
                                        padding: '12px',
                                        fontSize: '13px',
                                        lineHeight: '1.6',
                                        whiteSpace: 'pre-wrap',
                                    }}>
                                        {block.content}
                                    </div>
                                </div>
                            )}
                            {block.type === 'text' && (
                                <div style={{
                                    padding: '12px',
                                    background: 'var(--director-bg-element)',
                                    borderRadius: '8px',
                                    fontSize: '13px',
                                    lineHeight: '1.6',
                                    whiteSpace: 'pre-wrap',
                                }}>
                                    {block.content}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* 底部按钮 */}
                <div style={{
                    padding: '16px 24px',
                    borderTop: '1px solid var(--director-border)',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '12px',
                }}>
                    <button onClick={() => navigator.clipboard.writeText(content)} style={{
                        padding: '8px 16px',
                        background: 'transparent',
                        border: '1px solid var(--director-border)',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '13px',
                    }}>
                        📋 复制原文
                    </button>
                    <button onClick={onEdit} style={{
                        padding: '8px 16px',
                        background: 'var(--director-accent)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '13px',
                    }}>
                        ✏️ 编辑模块
                    </button>
                </div>
            </div>
        </div>
    );
}
