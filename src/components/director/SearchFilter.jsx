import { useState, useMemo } from 'react';

/**
 * 搜索过滤组件
 * 提供搜索框和分类过滤 Tab
 */
export default function SearchFilter({
    searchQuery,
    onSearchChange,
    filterCategory,
    onFilterChange,
    categories = [],
    placeholder = '搜索模块...',
}) {
    const [isAdvanced, setIsAdvanced] = useState(false);

    // 处理搜索输入
    const handleSearch = (e) => {
        onSearchChange?.(e.target.value);
    };

    // 清空搜索
    const handleClear = () => {
        onSearchChange?.('');
    };

    return (
        <div className="search-filter">
            {/* 搜索框 */}
            <div style={{
                position: 'relative',
                marginBottom: '12px',
            }}>
                <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearch}
                    placeholder={placeholder}
                    style={{
                        width: '100%',
                        padding: '10px 36px 10px 12px',
                        border: '1px solid var(--director-border)',
                        borderRadius: '6px',
                        fontSize: '13px',
                        background: 'var(--director-bg-element)',
                        color: 'var(--director-ink-primary)',
                        outline: 'none',
                        transition: 'border-color 0.2s',
                    }}
                    onFocus={(e) => e.target.style.borderColor = 'var(--director-accent)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--director-border)'}
                />
                {/* 清空按钮 */}
                {searchQuery && (
                    <button
                        onClick={handleClear}
                        style={{
                            position: 'absolute',
                            right: '10px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--director-ink-tertiary)',
                            fontSize: '14px',
                        }}
                    >
                        ✕
                    </button>
                )}
            </div>

            {/* 分类过滤 Tab */}
            {categories.length > 0 && (
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                }}>
                    {categories.map(cat => (
                        <button
                            key={cat.key}
                            onClick={() => onFilterChange?.(cat.key)}
                            style={{
                                padding: '5px 10px',
                                fontSize: '11px',
                                border: '1px solid var(--director-border)',
                                borderRadius: '4px',
                                background: filterCategory === cat.key ? 'var(--director-ink-primary)' : 'transparent',
                                color: filterCategory === cat.key ? 'white' : 'var(--director-ink-secondary)',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                            }}
                        >
                            {cat.icon && <span style={{ marginRight: '4px' }}>{cat.icon}</span>}
                            {cat.label}
                        </button>
                    ))}
                </div>
            )}

            {/* 搜索语法提示 */}
            {isAdvanced && (
                <div style={{
                    marginTop: '8px',
                    padding: '8px',
                    background: 'var(--director-bg-element)',
                    borderRadius: '4px',
                    fontSize: '10px',
                    color: 'var(--director-ink-tertiary)',
                }}>
                    <div><code>关键词1 关键词2</code> - 包含任意关键词</div>
                    <div><code>-排除词</code> - 排除包含该词的模块</div>
                    <div><code>"精确匹配"</code> - 精确匹配短语</div>
                </div>
            )}
        </div>
    );
}
