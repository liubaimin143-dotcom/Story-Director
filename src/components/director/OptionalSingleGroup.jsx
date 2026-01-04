import { formatTokens } from '../../utils/moduleGrouping';

/**
 * 独立开关组组件
 * 用于显示可选的独立模块（如正越狱、负越狱、API适配）
 * 每个模块可独立开关，用灯泡/开关图标表示启用状态
 */
export default function OptionalSingleGroup({
    title,
    icon,
    modules = [],
    onToggle,
}) {
    if (modules.length === 0) {
        return null;
    }

    return (

        <div className="module-group-card optional-single">
            {/* 组标题 */}
            <div className="module-group-header">
                <div className="module-group-title">
                    <span className="module-group-icon">{icon}</span>
                    <span className="module-group-name">{title}</span>
                </div>
                <span className="module-group-tag optional">可选</span>
            </div>

            {/* 模块开关列表 */}
            <div className="toggle-modules-list">
                {modules.map(module => {
                    const enabled = module.enabled || false;
                    return (
                        <div
                            key={module.id}
                            className={`toggle-module-item ${enabled ? 'enabled' : ''}`}
                            onClick={() => onToggle(module.id, !enabled)}
                        >
                            <div className={`toggle-switch ${enabled ? 'on' : ''}`}>
                                <div className="toggle-thumb" />
                            </div>
                            <div className="toggle-module-info">
                                <span className="toggle-module-name">{module.name}</span>
                                <span className="toggle-module-tokens">{formatTokens(module.tokens || 0)}</span>
                            </div>
                        </div>
                    );
                })}
            </div>


            <style>{`
                .module-group-card.optional-single {
                    background: var(--bg-paper);
                    border: 1px solid var(--border-line);
                    border-radius: 10px;
                    padding: 16px;
                    transition: all 0.2s ease;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.04);
                }

                .module-group-card.optional-single:hover {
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

                .module-group-tag.optional {
                    background: linear-gradient(135deg, #e8f8eb 0%, #f5fcf6 100%);
                    color: var(--cat-behavior);
                    border: 1px solid rgba(91, 168, 91, 0.2);
                }

                .toggle-modules-list {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }

                .toggle-module-item {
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

                .toggle-module-item:hover {
                    background: var(--bg-element);
                    border-color: var(--border-line);
                }

                .toggle-module-item.enabled {
                    background: linear-gradient(135deg, rgba(91, 168, 91, 0.06) 0%, rgba(91, 168, 91, 0.02) 100%);
                    border-color: rgba(91, 168, 91, 0.2);
                }

                .toggle-switch {
                    width: 36px;
                    height: 20px;
                    border-radius: 10px;
                    background: var(--bg-element);
                    border: 1px solid var(--border-line);
                    position: relative;
                    transition: all 0.2s ease;
                    flex-shrink: 0;
                }

                .toggle-switch.on {
                    background: linear-gradient(135deg, var(--cat-behavior) 0%, #4a9a4a 100%);
                    border-color: var(--cat-behavior);
                }

                .toggle-thumb {
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: white;
                    position: absolute;
                    top: 1px;
                    left: 1px;
                    transition: all 0.2s ease;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.15);
                }

                .toggle-switch.on .toggle-thumb {
                    left: 17px;
                }

                .toggle-module-info {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }

                .toggle-module-name {
                    font-size: 13px;
                    color: var(--ink-secondary);
                    transition: all 0.15s;
                }

                .toggle-module-item.enabled .toggle-module-name {
                    color: var(--ink-primary);
                    font-weight: 500;
                }

                .toggle-module-tokens {
                    font-size: 11px;
                    color: var(--ink-tertiary);
                }
            `}</style>
        </div>
    );
}
