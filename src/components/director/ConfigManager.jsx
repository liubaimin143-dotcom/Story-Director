import { useState } from 'react';

/**
 * 配置管理器弹窗
 * 管理保存的配置
 */
export default function ConfigManager({
    configs = [],
    activeConfig = '',
    onLoad,
    onDelete,
    onExport,
    onClose,
}) {
    const [newConfigName, setNewConfigName] = useState('');
    const [confirmDelete, setConfirmDelete] = useState(null);

    // 格式化时间
    const formatTime = (isoString) => {
        if (!isoString) return '未知';
        const date = new Date(isoString);
        return date.toLocaleString('zh-CN', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="config-manager-overlay" onClick={onClose}>
            <div className="config-manager" onClick={e => e.stopPropagation()}>
                <div className="manager-header">
                    <h3>📁 配置管理</h3>
                    <button className="btn-close" onClick={onClose}>✕</button>
                </div>

                <div className="manager-content">
                    {/* 新建配置 */}
                    <div className="new-config-section">
                        <input
                            type="text"
                            placeholder="新配置名称..."
                            value={newConfigName}
                            onChange={(e) => setNewConfigName(e.target.value)}
                        />
                        <button
                            className="btn-primary"
                            disabled={!newConfigName.trim()}
                            onClick={() => {
                                onLoad(newConfigName.trim());
                                setNewConfigName('');
                            }}
                        >
                            + 新建
                        </button>
                    </div>

                    {/* 配置列表 */}
                    <div className="config-list">
                        {configs.length === 0 ? (
                            <div className="empty-state">
                                暂无保存的配置
                            </div>
                        ) : (
                            configs.map(config => (
                                <div
                                    key={config.name}
                                    className={`config-item ${config.name === activeConfig ? 'active' : ''}`}
                                >
                                    <div className="config-info">
                                        <span className="config-name">
                                            {config.name === activeConfig && '✓ '}
                                            {config.name}
                                        </span>
                                        <span className="config-time">
                                            {formatTime(config.lastModified)}
                                        </span>
                                    </div>
                                    <div className="config-actions">
                                        <button
                                            className="btn-action"
                                            onClick={() => onLoad(config.name)}
                                            title="加载"
                                        >
                                            📥
                                        </button>
                                        <button
                                            className="btn-action"
                                            onClick={() => onExport(config.name)}
                                            title="导出"
                                        >
                                            📤
                                        </button>
                                        {confirmDelete === config.name ? (
                                            <>
                                                <button
                                                    className="btn-action danger"
                                                    onClick={() => {
                                                        onDelete(config.name);
                                                        setConfirmDelete(null);
                                                    }}
                                                >
                                                    确认
                                                </button>
                                                <button
                                                    className="btn-action"
                                                    onClick={() => setConfirmDelete(null)}
                                                >
                                                    取消
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                className="btn-action"
                                                onClick={() => setConfirmDelete(config.name)}
                                                title="删除"
                                            >
                                                🗑️
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <style>{`
                    .config-manager-overlay {
                        position: fixed;
                        top: 0;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        background: rgba(0, 0, 0, 0.5);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        z-index: 1000;
                    }
                    .config-manager {
                        background: var(--director-bg-paper);
                        border-radius: 12px;
                        width: 480px;
                        max-width: 90vw;
                        max-height: 80vh;
                        display: flex;
                        flex-direction: column;
                        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
                    }
                    .manager-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 16px 20px;
                        border-bottom: 1px solid var(--director-border);
                    }
                    .manager-header h3 {
                        margin: 0;
                        font-size: 16px;
                        font-weight: 600;
                    }
                    .btn-close {
                        background: none;
                        border: none;
                        font-size: 18px;
                        cursor: pointer;
                        color: var(--director-ink-tertiary);
                    }
                    .manager-content {
                        flex: 1;
                        overflow-y: auto;
                        padding: 16px 20px;
                    }
                    .new-config-section {
                        display: flex;
                        gap: 10px;
                        margin-bottom: 16px;
                    }
                    .new-config-section input {
                        flex: 1;
                        padding: 10px 14px;
                        border: 1px solid var(--director-border);
                        border-radius: 6px;
                        font-size: 13px;
                    }
                    .new-config-section input:focus {
                        outline: none;
                        border-color: var(--director-accent);
                    }
                    .btn-primary {
                        padding: 10px 16px;
                        background: var(--director-accent);
                        color: white;
                        border: none;
                        border-radius: 6px;
                        font-size: 13px;
                        cursor: pointer;
                    }
                    .btn-primary:disabled {
                        opacity: 0.5;
                        cursor: not-allowed;
                    }
                    .config-list {
                        display: flex;
                        flex-direction: column;
                        gap: 8px;
                    }
                    .empty-state {
                        text-align: center;
                        color: var(--director-ink-tertiary);
                        padding: 40px;
                    }
                    .config-item {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 12px 14px;
                        background: var(--director-bg-element);
                        border-radius: 8px;
                        border: 1px solid transparent;
                    }
                    .config-item.active {
                        border-color: var(--director-accent);
                        background: color-mix(in srgb, var(--director-accent) 5%, var(--director-bg-element));
                    }
                    .config-info {
                        display: flex;
                        flex-direction: column;
                        gap: 4px;
                    }
                    .config-name {
                        font-size: 13px;
                        font-weight: 500;
                        color: var(--director-ink-primary);
                    }
                    .config-time {
                        font-size: 11px;
                        color: var(--director-ink-tertiary);
                    }
                    .config-actions {
                        display: flex;
                        gap: 6px;
                    }
                    .btn-action {
                        width: 32px;
                        height: 32px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background: var(--director-bg-paper);
                        border: 1px solid var(--director-border);
                        border-radius: 6px;
                        cursor: pointer;
                        font-size: 14px;
                    }
                    .btn-action:hover {
                        border-color: var(--director-accent);
                    }
                    .btn-action.danger {
                        color: #e74c3c;
                        border-color: #e74c3c;
                    }
                `}</style>
            </div>
        </div>
    );
}
