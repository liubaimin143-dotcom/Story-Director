import { useState, useMemo, useCallback } from 'react';
import ModuleCard from './ModuleCard';
import { calculateTotalTokens, getTokensByCategory, formatTokenCount } from '../../utils/tokenCounter';
import { CATEGORY_CONFIG } from '../../utils/presetParser';

/**
 * 模块工作区组件（增强版）
 * 支持拖拽排序、批量选择、冲突检测
 */
export default function ModuleWorkspace({
    modules = [],
    filterCategory = 'all',
    searchQuery = '',
    onFilterChange,
    onModuleToggle,
    onModuleClick,
    onModulesReorder,
    onAddMixedModule, // 新增：从外部拖入模块
    mixedModules = [],
    selectedModules = [],
    onSelectionChange,
    sceneMode = 'screenwriter',
    onSceneModeChange,
    conflicts = [],
    tokenStats = { byCategory: {}, total: 0 },
    basePreset = null,
}) {
    // 拖拽状态
    const [draggedId, setDraggedId] = useState(null);
    const [dragOverId, setDragOverId] = useState(null);
    const [isDragOverGrid, setIsDragOverGrid] = useState(false); // 从外部拖入

    // 分类过滤选项
    const filterOptions = [
        { key: 'all', label: '全部' },
        { key: 'enabled', label: '已启用' },
        { key: 'role', label: '👤 角色' },
        { key: 'style', label: '🎨 文风' },
        { key: 'jailbreak', label: '🔓 越狱' },
        { key: 'cot', label: '🧠 思维' },
        { key: 'knowledge', label: '📚 知识' },
        { key: 'protection', label: '🛡️ 防护' },
        { key: 'nsfw', label: '🔞 涩涩' },
        { key: 'format', label: '📋 格式' },
        { key: 'do_not_open', label: '⛔ 勿开' },
    ];

    // 场景模式配置
    const sceneModes = [
        { key: 'screenwriter', label: '✍️ 导演配置', desc: '完整写作' },
        { key: 'chat', label: '💬 聊天配置', desc: 'NSFW对话' },
    ];

    // 过滤后的模块列表
    const filteredModules = useMemo(() => {
        let result = [...modules];
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(m =>
                m.name.toLowerCase().includes(query) ||
                m.content?.toLowerCase().includes(query)
            );
        }
        if (filterCategory === 'enabled') {
            result = result.filter(m => m.enabled);
        } else if (filterCategory !== 'all') {
            result = result.filter(m => m.category === filterCategory);
        }
        return result;
    }, [modules, filterCategory, searchQuery]);

    // Token 统计（使用传入的 tokenStats 或计算）
    const totalTokens = useMemo(() =>
        tokenStats.total || calculateTotalTokens(modules, true),
        [tokenStats.total, modules]
    );

    // 获取混入来源
    const getMixedSource = (moduleId) => {
        const mixed = mixedModules.find(m => m.identifier === moduleId);
        return mixed?.source || null;
    };

    // 拖拽事件
    const handleDragStart = (e, moduleId) => {
        setDraggedId(moduleId);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e, moduleId) => {
        e.preventDefault();
        if (moduleId !== draggedId) {
            setDragOverId(moduleId);
        }
    };

    const handleDragEnd = () => {
        if (draggedId && dragOverId && draggedId !== dragOverId) {
            const fromIndex = modules.findIndex(m => m.identifier === draggedId);
            const toIndex = modules.findIndex(m => m.identifier === dragOverId);
            if (fromIndex !== -1 && toIndex !== -1) {
                const newModules = [...modules];
                const [moved] = newModules.splice(fromIndex, 1);
                newModules.splice(toIndex, 0, moved);
                onModulesReorder?.(newModules);
            }
        }
        setDraggedId(null);
        setDragOverId(null);
        setIsDragOverGrid(false);
    };

    // 处理从外部拖入模块到网格
    const handleGridDragOver = (e) => {
        e.preventDefault();
        // 检查是否是从预设库拖入的模块
        if (e.dataTransfer.types.includes('application/json')) {
            setIsDragOverGrid(true);
            e.dataTransfer.dropEffect = 'copy';
        }
    };

    const handleGridDragLeave = (e) => {
        // 只有真正离开网格时才取消高亮
        if (!e.currentTarget.contains(e.relatedTarget)) {
            setIsDragOverGrid(false);
        }
    };

    const handleGridDrop = (e) => {
        e.preventDefault();
        setIsDragOverGrid(false);

        try {
            const data = JSON.parse(e.dataTransfer.getData('application/json'));
            if (data.module && data.folder && onAddMixedModule) {
                onAddMixedModule(data.module, data.preset, data.folder);
            }
        } catch (err) {
            // 不是有效的模块拖拽数据，忽略
        }
    };

    // 批量选择
    const handleModuleSelect = (module, e) => {
        if (e.ctrlKey || e.metaKey) {
            const isSelected = selectedModules.includes(module.identifier);
            if (isSelected) {
                onSelectionChange?.(selectedModules.filter(id => id !== module.identifier));
            } else {
                onSelectionChange?.([...selectedModules, module.identifier]);
            }
        } else if (e.shiftKey && selectedModules.length > 0) {
            const lastSelected = selectedModules[selectedModules.length - 1];
            const lastIndex = filteredModules.findIndex(m => m.identifier === lastSelected);
            const currentIndex = filteredModules.findIndex(m => m.identifier === module.identifier);
            const [start, end] = lastIndex < currentIndex ? [lastIndex, currentIndex] : [currentIndex, lastIndex];
            const range = filteredModules.slice(start, end + 1).map(m => m.identifier);
            onSelectionChange?.([...new Set([...selectedModules, ...range])]);
        } else {
            onModuleClick?.(module);
        }
    };

    // 批量操作
    const handleBatchEnable = () => {
        const updated = modules.map(m =>
            selectedModules.includes(m.identifier) ? { ...m, enabled: true } : m
        );
        onModulesReorder?.(updated);
        onSelectionChange?.([]);
    };

    const handleBatchDisable = () => {
        const updated = modules.map(m =>
            selectedModules.includes(m.identifier) ? { ...m, enabled: false } : m
        );
        onModulesReorder?.(updated);
        onSelectionChange?.([]);
    };

    return (
        <main className="director-workspace">
            {/* 头部 */}
            <div className="workspace-header">
                <div className="current-preset-info">
                    <span className="current-preset-name">📦 当前配置</span>
                    <div className="total-tokens">
                        <span>📊</span>
                        <span className="token-value">{formatTokenCount(totalTokens)} tokens</span>
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--director-ink-tertiary)' }}>
                        ({modules.filter(m => m.enabled).length}/{modules.length})
                    </span>
                </div>


                <div className="filter-tabs">
                    {filterOptions.map(opt => (
                        <button
                            key={opt.key}
                            className={`filter-tab ${filterCategory === opt.key ? 'active' : ''}`}
                            onClick={() => onFilterChange?.(opt.key)}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* 冲突警告 */}
            {conflicts.length > 0 && (
                <div style={{
                    padding: '10px 24px',
                    background: '#fff3cd',
                    borderBottom: '1px solid #ffc107',
                    fontSize: '12px',
                }}>
                    ⚠️ {conflicts.map(c => c.message).join(' | ')}
                </div>
            )}

            {/* 批量操作栏 */}
            {selectedModules.length > 0 && (
                <div style={{
                    padding: '10px 24px',
                    background: 'var(--director-accent)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    fontSize: '13px',
                }}>
                    <span>已选择 {selectedModules.length} 个模块</span>
                    <button onClick={handleBatchEnable} style={{ background: 'white', color: 'var(--director-accent)', border: 'none', padding: '4px 12px', borderRadius: '4px', cursor: 'pointer' }}>
                        ✅ 全部启用
                    </button>
                    <button onClick={handleBatchDisable} style={{ background: 'white', color: 'var(--director-accent)', border: 'none', padding: '4px 12px', borderRadius: '4px', cursor: 'pointer' }}>
                        ❌ 全部禁用
                    </button>
                    <button onClick={() => onSelectionChange?.([])} style={{ background: 'transparent', color: 'white', border: '1px solid white', padding: '4px 12px', borderRadius: '4px', cursor: 'pointer', marginLeft: 'auto' }}>
                        取消选择
                    </button>
                </div>
            )}

            {/* 模块网格 */}
            <div
                className={`modules-grid ${isDragOverGrid ? 'drag-over' : ''}`}
                onDragOver={handleGridDragOver}
                onDragLeave={handleGridDragLeave}
                onDrop={handleGridDrop}
            >
                {filteredModules.length === 0 ? (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px 20px', color: 'var(--director-ink-tertiary)' }}>
                        {modules.length === 0
                            ? '从左侧选择预设，或拖拽模块到此处'
                            : searchQuery
                                ? `未找到匹配 "${searchQuery}" 的模块`
                                : '暂无模块'}
                    </div>
                ) : (
                    filteredModules.map(module => {
                        const mixedSource = getMixedSource(module.identifier);
                        const isSelected = selectedModules.includes(module.identifier);
                        const isDragOver = dragOverId === module.identifier;
                        return (
                            <div
                                key={module.identifier}
                                draggable
                                onDragStart={(e) => handleDragStart(e, module.identifier)}
                                onDragOver={(e) => handleDragOver(e, module.identifier)}
                                onDragEnd={handleDragEnd}
                                style={{
                                    outline: isSelected ? '2px solid var(--director-accent)' : 'none',
                                    borderTop: isDragOver ? '3px solid var(--director-accent)' : 'none',
                                    opacity: draggedId === module.identifier ? 0.5 : 1,
                                }}
                            >
                                <ModuleCard
                                    module={module}
                                    onToggle={onModuleToggle}
                                    onClick={(m) => handleModuleSelect(m, window.event)}
                                    isFromOther={!!mixedSource}
                                    otherSource={mixedSource}
                                />
                            </div>
                        );
                    })
                )}
            </div>
        </main>
    );
}
