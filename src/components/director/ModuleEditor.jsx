import { useState, useEffect } from 'react';
import { estimateTokens, formatTokenCount } from '../../utils/tokenCounter';

/**
 * 模块编辑弹窗组件
 * 允许用户修改模块内容并保存为自定义版本
 */
export default function ModuleEditor({
    module,
    isOpen,
    onClose,
    onSave,
}) {
    const [content, setContent] = useState('');
    const [hasChanges, setHasChanges] = useState(false);

    // 初始化内容
    useEffect(() => {
        if (module) {
            setContent(module.content || '');
            setHasChanges(false);
        }
    }, [module]);

    if (!isOpen || !module) return null;

    const { name, role } = module;
    const originalTokens = estimateTokens(module.content);
    const currentTokens = estimateTokens(content);
    const tokenDiff = currentTokens - originalTokens;

    const handleContentChange = (e) => {
        setContent(e.target.value);
        setHasChanges(e.target.value !== module.content);
    };

    const handleSave = () => {
        onSave?.({
            ...module,
            content,
            isCustomized: true,
            originalContent: module.originalContent || module.content,
            customizedAt: new Date().toISOString(),
        });
        onClose?.();
    };

    const handleReset = () => {
        setContent(module.originalContent || module.content);
        setHasChanges(false);
    };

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
                maxWidth: '800px',
                maxHeight: '85vh',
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
                            ✏️ 编辑模块：{name}
                        </div>
                        <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--director-ink-tertiary)' }}>
                            <span>角色: {role}</span>
                            <span>原始: {formatTokenCount(originalTokens)} tokens</span>
                            <span style={{ color: tokenDiff > 0 ? '#e74c3c' : tokenDiff < 0 ? '#27ae60' : 'inherit' }}>
                                当前: {formatTokenCount(currentTokens)} tokens
                                {tokenDiff !== 0 && ` (${tokenDiff > 0 ? '+' : ''}${tokenDiff})`}
                            </span>
                            {hasChanges && <span style={{ color: '#e67e22' }}>⚠️ 有未保存的修改</span>}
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

                {/* 编辑区域 */}
                <div style={{ flex: 1, padding: '20px 24px', display: 'flex', flexDirection: 'column' }}>
                    <textarea
                        value={content}
                        onChange={handleContentChange}
                        style={{
                            flex: 1,
                            width: '100%',
                            padding: '16px',
                            border: '1px solid var(--director-border)',
                            borderRadius: '8px',
                            fontSize: '13px',
                            lineHeight: '1.6',
                            fontFamily: 'monospace',
                            resize: 'none',
                            background: 'var(--director-bg-element)',
                            color: 'var(--director-ink-primary)',
                            outline: 'none',
                        }}
                        placeholder="输入模块内容..."
                    />

                    {/* 提示 */}
                    <div style={{
                        marginTop: '12px',
                        padding: '10px',
                        background: 'var(--director-bg-element)',
                        borderRadius: '6px',
                        fontSize: '11px',
                        color: 'var(--director-ink-tertiary)',
                    }}>
                        💡 提示：修改后将保存为个人自定义版本，不影响原始预设文件。
                        {module.isCustomized && (
                            <span style={{ marginLeft: '12px', color: '#e67e22' }}>
                                此模块已被自定义修改过
                            </span>
                        )}
                    </div>
                </div>

                {/* 底部按钮 */}
                <div style={{
                    padding: '16px 24px',
                    borderTop: '1px solid var(--director-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                }}>
                    <button onClick={handleReset} style={{
                        padding: '8px 16px',
                        background: 'transparent',
                        border: '1px solid var(--director-border)',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '13px',
                    }}>
                        🔄 还原原版
                    </button>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button onClick={onClose} style={{
                            padding: '8px 16px',
                            background: 'transparent',
                            border: '1px solid var(--director-border)',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '13px',
                        }}>
                            取消
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!hasChanges}
                            style={{
                                padding: '8px 20px',
                                background: hasChanges ? 'var(--director-accent)' : 'var(--director-bg-element)',
                                color: hasChanges ? 'white' : 'var(--director-ink-tertiary)',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: hasChanges ? 'pointer' : 'not-allowed',
                                fontSize: '13px',
                            }}
                        >
                            💾 保存为自定义
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
