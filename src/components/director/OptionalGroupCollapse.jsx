import { useState } from 'react';
import { formatTokens } from '../../utils/moduleGrouping';
import './OptionalGroupCollapse.css';

/**
 * 集合折叠组组件
 * 用于显示可选的集合模块（如文风辅助套件、行为控制套件、推理增强套件）
 * 整组可统一开关，可展开查看内部模块明细
 */
export default function OptionalGroupCollapse({
    groupId,
    groupName,
    icon,
    modules = [],
    totalTokens = 0,
    enabled = false,
    onToggleGroup,
}) {
    const [isExpanded, setIsExpanded] = useState(false);

    if (modules.length === 0) {
        return null;
    }

    return (
        <div id={groupId} className={`suite-card ${enabled ? 'enabled' : 'disabled'}`}>
            {/* 套件头部 */}
            <div className="suite-header">
                {/* 总开关 */}
                <div
                    className={`suite-toggle ${enabled ? 'on' : ''}`}
                    onClick={() => onToggleGroup(groupId, !enabled)}
                >
                    <div className="toggle-thumb" />
                </div>

                {/* 套件信息 */}
                <div className="suite-info" onClick={() => setIsExpanded(!isExpanded)}>
                    <div className="suite-title">
                        <span className="suite-icon">{icon}</span>
                        <span className="suite-name">{groupName}</span>
                    </div>
                    <div className="suite-meta">
                        <span className="suite-modules-count">{modules.length} 个模块</span>
                        <span className="suite-tokens">{formatTokens(totalTokens)}</span>
                    </div>
                </div>

                {/* 展开按钮 */}
                <button
                    className={`suite-expand-btn ${isExpanded ? 'expanded' : ''}`}
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                        <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
            </div>

            {/* 模块列表（展开时显示） */}
            <div className={`suite-modules ${isExpanded ? 'expanded' : ''}`}>
                <div className="suite-modules-inner">
                    {modules.map(module => (
                        <div key={module.id} className="suite-module-chip">
                            <span className="chip-dot" />
                            <span className="chip-name">{module.name}</span>
                            <span className="chip-tokens">{formatTokens(module.tokens || 0)}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
