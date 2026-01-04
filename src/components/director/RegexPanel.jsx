import { useState, useMemo } from 'react';

/**
 * 正则脚本管理面板
 * 按文件夹分类显示和管理正则脚本
 */
export default function RegexPanel({
    allRegex = [],
    enabledRegex = [],
    onToggle,
}) {
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedId, setExpandedId] = useState(null);
    const [collapsedFolders, setCollapsedFolders] = useState({});

    // 按文件夹分组
    const groupedRegex = useMemo(() => {
        const groups = {};
        allRegex.forEach(regex => {
            const folderName = regex.folderName || '未分类';
            if (!groups[folderName]) {
                groups[folderName] = {
                    name: folderName,
                    color: regex.folderColor || '#888',
                    items: [],
                };
            }
            groups[folderName].items.push(regex);
        });
        return Object.values(groups);
    }, [allRegex]);

    // 过滤后的分组
    const filteredGroups = useMemo(() => {
        if (!searchQuery.trim()) return groupedRegex;

        return groupedRegex.map(group => ({
            ...group,
            items: group.items.filter(regex =>
                regex.name?.toLowerCase().includes(searchQuery.toLowerCase())
            ),
        })).filter(group => group.items.length > 0);
    }, [groupedRegex, searchQuery]);

    // 检查是否已启用
    const isEnabled = (regex) => enabledRegex.some(r => r.id === regex.id);

    // 切换文件夹折叠
    const toggleFolder = (folderName) => {
        setCollapsedFolders(prev => ({
            ...prev,
            [folderName]: !prev[folderName],
        }));
    };

    // 正则应用时机描述
    const placementLabels = {
        0: '用户输入前',
        1: 'AI输出后',
        2: '发送前',
        3: '显示前',
    };

    const getPlacementText = (placement) => {
        if (!placement || placement.length === 0) return '未指定';
        return placement.map(p => placementLabels[p] || `阶段${p}`).join(', ');
    };

    return (
        <div className="regex-panel">
            <div className="panel-header">
                <h4>正则脚本</h4>
                <span className="regex-count">
                    {enabledRegex.length}/{allRegex.length}
                </span>
            </div>

            {/* 搜索框 */}
            <div className="regex-search">
                <input
                    type="text"
                    placeholder="搜索正则..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* 分组列表 */}
            <div className="regex-groups">
                {filteredGroups.length === 0 ? (
                    <div className="empty-state">
                        {allRegex.length === 0
                            ? '暂无正则脚本'
                            : '未找到匹配的正则'}
                    </div>
                ) : (
                    filteredGroups.map(group => {
                        const isCollapsed = collapsedFolders[group.name];
                        const enabledCount = group.items.filter(r => isEnabled(r)).length;

                        return (
                            <div key={group.name} className="regex-group">
                                {/* 分组标题 */}
                                <div
                                    className="group-header"
                                    onClick={() => toggleFolder(group.name)}
                                >
                                    <span
                                        className="group-color"
                                        style={{ background: group.color }}
                                    />
                                    <span className="group-name">{group.name}</span>
                                    <span className="group-stats">
                                        {enabledCount > 0 && (
                                            <span className="enabled-badge">{enabledCount}</span>
                                        )}
                                        <span className="total-count">{group.items.length}</span>
                                    </span>
                                    <span className="group-arrow">
                                        {isCollapsed ? '▶' : '▼'}
                                    </span>
                                </div>

                                {/* 分组内容 */}
                                {!isCollapsed && (
                                    <div className="group-items">
                                        {group.items.map(regex => {
                                            const enabled = isEnabled(regex);
                                            const expanded = expandedId === regex.id;

                                            return (
                                                <div
                                                    key={regex.id || regex.filename}
                                                    className={`regex-item ${enabled ? 'enabled' : ''}`}
                                                >
                                                    <div className="regex-header">
                                                        <label className="regex-toggle">
                                                            <input
                                                                type="checkbox"
                                                                checked={enabled}
                                                                onChange={() => onToggle(regex)}
                                                            />
                                                            <span className="toggle-slider"></span>
                                                        </label>
                                                        <div
                                                            className="regex-info"
                                                            onClick={() => setExpandedId(expanded ? null : regex.id)}
                                                            title={regex.name}
                                                        >
                                                            <span className="regex-name">{regex.name}</span>
                                                        </div>
                                                        <span
                                                            className="expand-arrow"
                                                            onClick={() => setExpandedId(expanded ? null : regex.id)}
                                                        >
                                                            {expanded ? '▼' : '▶'}
                                                        </span>
                                                    </div>

                                                    {expanded && (
                                                        <div className="regex-details">
                                                            <div className="detail-row">
                                                                <span className="detail-label">查找:</span>
                                                                <code className="detail-value">{regex.findRegex}</code>
                                                            </div>
                                                            <div className="detail-row">
                                                                <span className="detail-label">替换:</span>
                                                                <code className="detail-value">
                                                                    {regex.replaceString || '(空)'}
                                                                </code>
                                                            </div>
                                                            <div className="detail-row">
                                                                <span className="detail-label">时机:</span>
                                                                <span className="detail-value">
                                                                    {getPlacementText(regex.placement)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            <style>{`
                .regex-panel {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                }
                .panel-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 12px;
                }
                .panel-header h4 {
                    margin: 0;
                    font-size: 13px;
                    font-weight: 600;
                }
                .regex-count {
                    font-size: 11px;
                    color: var(--director-ink-tertiary);
                    background: var(--director-bg-element);
                    padding: 2px 8px;
                    border-radius: 10px;
                }
                .regex-search input {
                    width: 100%;
                    padding: 8px 12px;
                    border: 1px solid var(--director-border);
                    border-radius: 6px;
                    background: var(--director-bg-paper);
                    font-size: 12px;
                    margin-bottom: 12px;
                    box-sizing: border-box;
                }
                .regex-search input:focus {
                    outline: none;
                    border-color: var(--director-accent);
                }
                .regex-groups {
                    flex: 1;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }
                .empty-state {
                    text-align: center;
                    color: var(--director-ink-tertiary);
                    font-size: 12px;
                    padding: 20px;
                }

                /* 分组样式 */
                .regex-group {
                    background: var(--director-bg-element);
                    border-radius: 8px;
                    overflow: hidden;
                }
                .group-header {
                    display: flex;
                    align-items: center;
                    padding: 10px 12px;
                    cursor: pointer;
                    gap: 8px;
                }
                .group-header:hover {
                    background: var(--director-border);
                }
                .group-color {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    flex-shrink: 0;
                }
                .group-name {
                    flex: 1;
                    font-size: 12px;
                    font-weight: 600;
                    color: var(--director-ink-primary);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .group-stats {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }
                .enabled-badge {
                    background: var(--director-accent);
                    color: white;
                    font-size: 10px;
                    padding: 1px 6px;
                    border-radius: 8px;
                }
                .total-count {
                    font-size: 11px;
                    color: var(--director-ink-tertiary);
                }
                .group-arrow {
                    font-size: 10px;
                    color: var(--director-ink-tertiary);
                }
                .group-items {
                    padding: 0 8px 8px;
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }

                /* 正则项样式 */
                .regex-item {
                    background: var(--director-bg-paper);
                    border: 1px solid var(--director-border);
                    border-radius: 6px;
                    overflow: hidden;
                }
                .regex-item.enabled {
                    border-color: var(--director-accent);
                }
                .regex-header {
                    display: flex;
                    align-items: center;
                    padding: 8px 10px;
                    gap: 8px;
                }
                .regex-toggle {
                    position: relative;
                    width: 28px;
                    height: 16px;
                    flex-shrink: 0;
                }
                .regex-toggle input {
                    opacity: 0;
                    width: 0;
                    height: 0;
                }
                .toggle-slider {
                    position: absolute;
                    cursor: pointer;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-color: var(--director-bg-element);
                    border-radius: 16px;
                    transition: 0.2s;
                }
                .toggle-slider:before {
                    position: absolute;
                    content: "";
                    height: 12px;
                    width: 12px;
                    left: 2px;
                    bottom: 2px;
                    background-color: white;
                    border-radius: 50%;
                    transition: 0.2s;
                }
                .regex-toggle input:checked + .toggle-slider {
                    background-color: var(--director-accent);
                }
                .regex-toggle input:checked + .toggle-slider:before {
                    transform: translateX(12px);
                }
                .regex-info {
                    flex: 1;
                    cursor: pointer;
                    min-width: 0;
                }
                .regex-name {
                    font-size: 11px;
                    font-weight: 500;
                    color: var(--director-ink-primary);
                    display: block;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .expand-arrow {
                    font-size: 9px;
                    color: var(--director-ink-tertiary);
                    cursor: pointer;
                    padding: 4px;
                    flex-shrink: 0;
                }
                .regex-details {
                    padding: 8px 10px;
                    border-top: 1px solid var(--director-border);
                    background: var(--director-bg-element);
                }
                .detail-row {
                    display: flex;
                    gap: 6px;
                    margin-bottom: 4px;
                    font-size: 10px;
                }
                .detail-row:last-child {
                    margin-bottom: 0;
                }
                .detail-label {
                    color: var(--director-ink-tertiary);
                    flex-shrink: 0;
                    width: 32px;
                }
                .detail-value {
                    color: var(--director-ink-secondary);
                    word-break: break-all;
                    flex: 1;
                    min-width: 0;
                }
                code.detail-value {
                    font-family: monospace;
                    background: var(--director-bg-paper);
                    padding: 1px 4px;
                    border-radius: 3px;
                    font-size: 9px;
                    display: block;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
            `}</style>
        </div>
    );
}
