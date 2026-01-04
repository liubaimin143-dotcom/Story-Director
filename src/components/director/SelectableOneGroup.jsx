import { formatTokens } from '../../utils/moduleGrouping';

/**
 * 单选组组件
 * 用于显示必选其一的互斥模块组（如文风选择、底部选择）
 * 采用现代卡片设计，带有平滑动画效果
 */
export default function SelectableOneGroup({
    title,
    icon,
    options = [],
    selectedId,
    onChange,
}) {
    if (options.length === 0) {
        return null;
    }

    return (

        <div className="module-group-card">
            {/* 组标题 */}
            <div className="module-group-header">
                <div className="module-group-title">
                    <span className="module-group-icon">{icon}</span>
                    <span className="module-group-name">{title}</span>
                </div>
                <span className="module-group-tag required">必选</span>
            </div>

            {/* 选项列表 */}
            <div className="module-options-grid">
                {options.map(option => {
                    const isSelected = option.id === selectedId;
                    return (
                        <label
                            key={option.id}
                            className={`module-option-item ${isSelected ? 'selected' : ''}`}
                            onClick={() => onChange(option.id)}
                        >
                            <div className="option-radio">
                                <div className={`radio-outer ${isSelected ? 'checked' : ''}`}>
                                    {isSelected && <div className="radio-inner" />}
                                </div>
                            </div>
                            <div className="option-content">
                                <div className="option-name">{option.name}</div>
                                <div className="option-tokens">{formatTokens(option.tokens || 0)}</div>
                            </div>
                        </label>
                    );
                })}
            </div>


            <style>{`
                .module-group-card {
                    background: var(--bg-paper);
                    border: 1px solid var(--border-line);
                    border-radius: 10px;
                    padding: 16px;
                    transition: all 0.2s ease;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.04);
                }
                
                .module-group-card:hover {
                    border-color: var(--accent-color);
                    box-shadow: 0 4px 12px rgba(166, 93, 87, 0.08);
                }

                .module-group-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 12px;
                }

                .module-group-title {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .module-group-icon {
                    font-size: 16px;
                }

                .module-group-name {
                    font-size: 14px;
                    font-weight: 600;
                    color: var(--ink-primary);
                }

                .module-group-tag {
                    font-size: 10px;
                    padding: 3px 8px;
                    border-radius: 4px;
                    font-weight: 500;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .module-group-tag.required {
                    background: linear-gradient(135deg, #fceaea 0%, #fdf5f5 100%);
                    color: var(--cat-jailbreak);
                    border: 1px solid rgba(196, 91, 91, 0.2);
                }

                .module-group-tag.optional {
                    background: linear-gradient(135deg, #e8f8eb 0%, #f5fcf6 100%);
                    color: var(--cat-behavior);
                    border: 1px solid rgba(91, 168, 91, 0.2);
                }

                .module-options-grid {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }

                .module-option-item {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 10px 12px;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.15s ease;
                    background: var(--bg-canvas);
                    border: 1px solid transparent;
                }

                .module-option-item:hover {
                    background: var(--bg-element);
                    border-color: var(--border-line);
                }

                .module-option-item.selected {
                    background: var(--bg-paper);
                    border-color: var(--accent-color);
                    box-shadow: 0 0 0 3px rgba(166, 93, 87, 0.1);
                }

                .option-radio {
                    flex-shrink: 0;
                }

                .radio-outer {
                    width: 18px;
                    height: 18px;
                    border-radius: 50%;
                    border: 2px solid var(--border-line);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.15s ease;
                }

                .radio-outer.checked {
                    border-color: var(--accent-color);
                    background: var(--accent-color);
                }

                .radio-inner {
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                    background: white;
                }

                .option-content {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }

                .option-name {
                    font-size: 13px;
                    color: var(--ink-primary);
                }

                .module-option-item.selected .option-name {
                    font-weight: 500;
                    color: var(--accent-color);
                }

                .option-tokens {
                    font-size: 11px;
                    color: var(--ink-tertiary);
                }
            `}</style>
        </div>
    );
}
