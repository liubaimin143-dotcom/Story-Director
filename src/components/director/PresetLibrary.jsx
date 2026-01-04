import { useState } from 'react';
import { formatTokenCount } from '../../utils/tokenCounter';

/**
 * 预设库组件（左栏）
 * 显示预设文件夹列表和预设选择
 */
export default function PresetLibrary({
    folders = [],
    onPresetSelect,
    onFolderToggle,
    expandedFolders = {},
    selectedPreset = null,
}) {
    return (
        <div className="preset-library">
            {folders.map(folder => (
                <div key={folder.id} className="preset-folder">
                    {/* 文件夹头部 */}
                    <div
                        className="folder-header"
                        onClick={() => onFolderToggle?.(folder.id)}
                        style={{ cursor: 'pointer' }}
                    >
                        <span
                            className="folder-icon"
                            style={{
                                background: folder.color,
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                display: 'inline-block',
                            }}
                        />
                        <span style={{ flex: 1, marginLeft: '8px' }}>{folder.name}</span>
                        <span className="folder-count" style={{
                            fontSize: '11px',
                            color: 'var(--director-ink-tertiary)',
                            background: 'var(--director-bg-paper)',
                            padding: '2px 8px',
                            borderRadius: '10px',
                        }}>
                            {folder.presets?.length || 0}
                        </span>
                        <span style={{ marginLeft: '8px', fontSize: '10px' }}>
                            {expandedFolders[folder.id] ? '▼' : '▶'}
                        </span>
                    </div>

                    {/* 预设列表（展开时显示） */}
                    {expandedFolders[folder.id] && folder.presets && (
                        <div className="folder-items" style={{ paddingLeft: '20px', paddingTop: '8px' }}>
                            {folder.presets.map(preset => (
                                <div
                                    key={preset.filename}
                                    className={`preset-item ${selectedPreset?.filename === preset.filename ? 'selected' : ''}`}
                                    onClick={() => onPresetSelect?.(preset, folder)}
                                    style={{
                                        padding: '8px 12px',
                                        fontSize: '12px',
                                        color: selectedPreset?.filename === preset.filename
                                            ? 'var(--director-accent)'
                                            : 'var(--director-ink-secondary)',
                                        background: selectedPreset?.filename === preset.filename
                                            ? 'var(--director-accent)10'
                                            : 'transparent',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: '4px',
                                    }}
                                >
                                    <span style={{
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        maxWidth: '180px',
                                    }}>
                                        {preset.name}
                                    </span>
                                    {preset.totalTokens && (
                                        <span className="token-badge" style={{
                                            fontSize: '10px',
                                            color: 'var(--director-ink-tertiary)',
                                            background: 'var(--director-bg-canvas)',
                                            padding: '2px 6px',
                                            borderRadius: '8px',
                                        }}>
                                            {formatTokenCount(preset.totalTokens)}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
