import { useState } from 'react';

/**
 * 参数设置面板
 * 配置 API 调用参数
 */
export default function ParameterPanel({
    parameters = {},
    onChange,
    sceneMode = 'screenwriter',
}) {
    // 参数配置
    const paramConfigs = [
        {
            key: 'temperature',
            label: 'Temperature',
            description: '创造力/随机性',
            min: 0,
            max: 2,
            step: 0.1,
            type: 'slider',
        },
        {
            key: 'top_p',
            label: 'Top P',
            description: '核采样概率',
            min: 0,
            max: 1,
            step: 0.05,
            type: 'slider',
        },
        {
            key: 'top_k',
            label: 'Top K',
            description: 'Top-K 采样',
            min: 0,
            max: 100,
            step: 1,
            type: 'slider',
        },
        {
            key: 'max_tokens',
            label: '最大输出',
            description: '最大输出长度',
            min: 1000,
            max: 32000,
            step: 1000,
            type: 'slider',
        },
        {
            key: 'thinking_budget',
            label: '思维链预算',
            description: '思考 Token 预算',
            min: 0,
            max: 32000,
            step: 1024,
            type: 'slider',
            showIf: () => sceneMode === 'screenwriter',
        },
        {
            key: 'reasoning_effort',
            label: '思维链强度',
            description: '推理深度',
            type: 'select',
            options: [
                { value: 'low', label: '低' },
                { value: 'medium', label: '中' },
                { value: 'high', label: '高' },
            ],
            showIf: () => sceneMode === 'screenwriter',
        },
    ];

    // 场景预设
    const scenePresets = {
        screenwriter: {
            temperature: 1,
            top_p: 0.95,
            top_k: 50,
            max_tokens: 8192,
            thinking_budget: 8192,
            reasoning_effort: 'high',
        },
        chat: {
            temperature: 1,
            top_p: 0.9,
            top_k: 40,
            max_tokens: 4096,
            thinking_budget: 0,
            reasoning_effort: 'low',
        },
    };

    // 应用场景预设
    const applyScenePreset = () => {
        const preset = scenePresets[sceneMode];
        if (preset) {
            onChange(preset);
        }
    };

    // 更新单个参数
    const handleChange = (key, value) => {
        onChange({
            ...parameters,
            [key]: value,
        });
    };

    return (
        <div className="parameter-panel">
            <div className="panel-header">
                <h4>⚙️ 参数设置</h4>
                <button
                    className="btn-sm"
                    onClick={applyScenePreset}
                    title={`应用${sceneMode === 'screenwriter' ? '编剧' : '聊天'}模式推荐参数`}
                >
                    🎯 推荐配置
                </button>
            </div>

            <div className="params-list">
                {paramConfigs.map(config => {
                    // 检查是否应该显示
                    if (config.showIf && !config.showIf()) {
                        return null;
                    }

                    const value = parameters[config.key] ?? config.min ?? 0;

                    return (
                        <div key={config.key} className="param-item">
                            <div className="param-header">
                                <label className="param-label">{config.label}</label>
                                <span className="param-value">
                                    {config.type === 'select'
                                        ? config.options.find(o => o.value === value)?.label
                                        : value}
                                </span>
                            </div>
                            <span className="param-desc">{config.description}</span>

                            {config.type === 'slider' && (
                                <input
                                    type="range"
                                    className="param-slider"
                                    min={config.min}
                                    max={config.max}
                                    step={config.step}
                                    value={value}
                                    onChange={(e) => handleChange(config.key, parseFloat(e.target.value))}
                                />
                            )}

                            {config.type === 'select' && (
                                <select
                                    className="param-select"
                                    value={value}
                                    onChange={(e) => handleChange(config.key, e.target.value)}
                                >
                                    {config.options.map(opt => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* 模型选择 */}
            <div className="model-section">
                <h5>🤖 模型选择</h5>
                <div className="model-list">
                    <div className="model-group">
                        <span className="model-group-title">Claude</span>
                        <button className="model-btn active">claude-opus-4-5-thinking</button>
                        <button className="model-btn">claude-sonnet-4-5-thinking</button>
                        <button className="model-btn">claude-opus-4-5-20251101</button>
                    </div>
                    <div className="model-group">
                        <span className="model-group-title">Gemini</span>
                        <button className="model-btn">gemini-2.5-pro</button>
                        <button className="model-btn">gemini-2.5-flash</button>
                    </div>
                </div>
            </div>

            <style>{`
                .parameter-panel {
                    padding: 0;
                }
                .panel-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 16px;
                }
                .panel-header h4 {
                    margin: 0;
                    font-size: 13px;
                    font-weight: 600;
                }
                .params-list {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                }
                .param-item {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }
                .param-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .param-label {
                    font-size: 12px;
                    font-weight: 500;
                    color: var(--director-ink-primary);
                }
                .param-value {
                    font-size: 12px;
                    font-weight: 600;
                    color: var(--director-accent);
                    min-width: 50px;
                    text-align: right;
                }
                .param-desc {
                    font-size: 10px;
                    color: var(--director-ink-tertiary);
                }
                .param-slider {
                    width: 100%;
                    height: 4px;
                    border-radius: 2px;
                    background: var(--director-bg-element);
                    appearance: none;
                    cursor: pointer;
                }
                .param-slider::-webkit-slider-thumb {
                    appearance: none;
                    width: 14px;
                    height: 14px;
                    border-radius: 50%;
                    background: var(--director-accent);
                    cursor: pointer;
                }
                .param-select {
                    width: 100%;
                    padding: 6px 10px;
                    border: 1px solid var(--director-border);
                    border-radius: 4px;
                    background: var(--director-bg-paper);
                    font-size: 12px;
                    color: var(--director-ink-primary);
                }
                .model-section {
                    margin-top: 20px;
                    padding-top: 16px;
                    border-top: 1px solid var(--director-border);
                }
                .model-section h5 {
                    margin: 0 0 12px 0;
                    font-size: 12px;
                    font-weight: 600;
                }
                .model-list {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }
                .model-group {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }
                .model-group-title {
                    font-size: 10px;
                    color: var(--director-ink-tertiary);
                    text-transform: uppercase;
                }
                .model-btn {
                    padding: 8px 12px;
                    border: 1px solid var(--director-border);
                    border-radius: 4px;
                    background: var(--director-bg-paper);
                    font-size: 11px;
                    color: var(--director-ink-secondary);
                    text-align: left;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .model-btn:hover {
                    border-color: var(--director-accent);
                    color: var(--director-accent);
                }
                .model-btn.active {
                    border-color: var(--director-accent);
                    background: var(--director-accent);
                    color: white;
                }
                .btn-sm {
                    padding: 4px 10px;
                    font-size: 11px;
                    border: 1px solid var(--director-border);
                    border-radius: 4px;
                    background: transparent;
                    color: var(--director-ink-secondary);
                    cursor: pointer;
                }
                .btn-sm:hover {
                    border-color: var(--director-accent);
                    color: var(--director-accent);
                }
            `}</style>
        </div>
    );
}
