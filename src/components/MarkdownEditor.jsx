import { useState, useEffect, useMemo, useCallback } from 'react';
import './MarkdownEditor.css';

/**
 * Markdown编辑器组件
 * 支持实时预览、自动保存
 */

// 简单的Markdown解析器（不依赖外部库）
function parseMarkdown(text) {
    if (!text) return '';

    // 按行处理
    const lines = text.split('\n');
    let html = '';
    let inCodeBlock = false;
    let codeBlockContent = '';
    let inTable = false;
    let tableRows = [];
    let inBlockquote = false;
    let blockquoteContent = [];
    let inList = false;
    let listItems = [];

    const flushBlockquote = () => {
        if (blockquoteContent.length > 0) {
            html += `<blockquote>${blockquoteContent.join('<br>')}</blockquote>`;
            blockquoteContent = [];
            inBlockquote = false;
        }
    };

    const flushTable = () => {
        if (tableRows.length > 0) {
            let tableHtml = '<table class="md-table">';
            tableRows.forEach((row, idx) => {
                const cells = row.split('|').filter(c => c.trim() !== '');
                if (cells.every(c => c.trim().match(/^-+$/))) {
                    return; // 跳过分隔行
                }
                const tag = idx === 0 ? 'th' : 'td';
                tableHtml += '<tr>';
                cells.forEach(cell => {
                    tableHtml += `<${tag}>${processInline(cell.trim())}</${tag}>`;
                });
                tableHtml += '</tr>';
            });
            tableHtml += '</table>';
            html += tableHtml;
            tableRows = [];
            inTable = false;
        }
    };

    const flushList = () => {
        if (listItems.length > 0) {
            html += '<ul>' + listItems.map(item => `<li>${processInline(item)}</li>`).join('') + '</ul>';
            listItems = [];
            inList = false;
        }
    };

    // 处理行内格式
    const processInline = (line) => {
        return line
            // 行内代码（先处理，避免内容被其他规则影响）
            .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
            // 粗体和斜体
            .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            // 链接
            .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank">$1</a>');
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // 代码块处理
        if (line.startsWith('```')) {
            if (inCodeBlock) {
                html += `<pre class="code-block"><code>${codeBlockContent}</code></pre>`;
                codeBlockContent = '';
                inCodeBlock = false;
            } else {
                flushBlockquote();
                flushTable();
                flushList();
                inCodeBlock = true;
            }
            continue;
        }

        if (inCodeBlock) {
            codeBlockContent += (codeBlockContent ? '\n' : '') + line.replace(/</g, '&lt;').replace(/>/g, '&gt;');
            continue;
        }

        // 表格检测
        if (line.includes('|') && line.trim().startsWith('|')) {
            flushBlockquote();
            flushList();
            inTable = true;
            tableRows.push(line);
            continue;
        } else if (inTable) {
            flushTable();
        }

        // 引用块
        if (line.startsWith('>')) {
            flushTable();
            flushList();
            inBlockquote = true;
            blockquoteContent.push(processInline(line.substring(1).trim()));
            continue;
        } else if (inBlockquote) {
            flushBlockquote();
        }

        // 无序列表
        if (line.match(/^[-*] /)) {
            flushBlockquote();
            flushTable();
            inList = true;
            listItems.push(line.substring(2));
            continue;
        } else if (inList) {
            flushList();
        }

        // 水平线
        if (line.match(/^---+$/)) {
            flushBlockquote();
            flushTable();
            flushList();
            html += '<hr>';
            continue;
        }

        // 标题
        if (line.startsWith('#### ')) {
            flushBlockquote();
            flushTable();
            flushList();
            html += `<h4>${processInline(line.substring(5))}</h4>`;
            continue;
        }
        if (line.startsWith('### ')) {
            flushBlockquote();
            flushTable();
            flushList();
            html += `<h3>${processInline(line.substring(4))}</h3>`;
            continue;
        }
        if (line.startsWith('## ')) {
            flushBlockquote();
            flushTable();
            flushList();
            html += `<h2>${processInline(line.substring(3))}</h2>`;
            continue;
        }
        if (line.startsWith('# ')) {
            flushBlockquote();
            flushTable();
            flushList();
            html += `<h1>${processInline(line.substring(2))}</h1>`;
            continue;
        }

        // 空行
        if (line.trim() === '') {
            flushBlockquote();
            flushTable();
            flushList();
            continue;
        }

        // 普通段落
        html += `<p>${processInline(line)}</p>`;
    }

    // 结束时flush
    flushBlockquote();
    flushTable();
    flushList();

    if (inCodeBlock) {
        html += `<pre class="code-block"><code>${codeBlockContent}</code></pre>`;
    }

    return html;
}


// 计算文本统计
function getStats(text) {
    if (!text) return { chars: 0, lines: 0, words: 0 };
    const chars = text.length;
    const lines = text.split('\n').length;
    const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
    const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
    return { chars, lines, words: chineseChars + englishWords };
}

export default function MarkdownEditor({
    value,
    onChange,
    title = '编辑器',
    placeholder = '在这里输入Markdown内容...',
    readOnly = false,
    storageKey = null,
    onSave = null,
    extraToolbarItems = null, // 外部传入的额外工具栏按钮
    forcePreviewContent = null // 强制显示的预览内容（用于显示翻译结果等）
}) {
    const [content, setContent] = useState(value || '');
    const [viewMode, setViewMode] = useState('split'); // 'edit' | 'preview' | 'split'
    const [isSaving, setIsSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState(null);

    // 从localStorage加载
    useEffect(() => {
        if (storageKey) {
            const saved = localStorage.getItem(storageKey);
            if (saved) {
                setContent(saved);
            }
        }
    }, [storageKey]);

    // 当外部value变化时同步
    useEffect(() => {
        if (value !== undefined && value !== content) {
            setContent(value);
        }
    }, [value]);

    // 自动保存到localStorage
    useEffect(() => {
        if (storageKey && content) {
            const timer = setTimeout(() => {
                localStorage.setItem(storageKey, content);
                setLastSaved(new Date());
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [content, storageKey]);

    // 处理内容变化
    const handleChange = useCallback((e) => {
        const newContent = e.target.value;
        setContent(newContent);
        if (onChange) {
            onChange(newContent);
        }
    }, [onChange]);

    // 保存处理
    const handleSave = useCallback(async () => {
        setIsSaving(true);
        try {
            if (onSave) {
                await onSave(content);
            }
            if (storageKey) {
                localStorage.setItem(storageKey, content);
            }
            setLastSaved(new Date());
        } finally {
            setIsSaving(false);
        }
    }, [content, onSave, storageKey]);

    // 快捷键
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                handleSave();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [handleSave]);

    // 渲染后的HTML
    // 如果有强制预览内容（如翻译），优先显示那个
    const renderedHtml = useMemo(() => parseMarkdown(forcePreviewContent !== null ? forcePreviewContent : content), [content, forcePreviewContent]);

    // 统计信息
    const stats = useMemo(() => getStats(content), [content]);

    return (
        <div className="markdown-editor">
            {/* 工具栏 */}
            <div className="editor-toolbar">
                <div className="toolbar-left">
                    <span className="editor-title">{title}</span>
                    <span className="editor-stats">
                        {stats.chars.toLocaleString()} 字符 · {stats.lines} 行
                    </span>
                </div>
                <div className="toolbar-right">
                    {/* 额外的自定义按钮 */}
                    {extraToolbarItems}

                    {/* 视图切换 */}
                    <div className="view-toggle">
                        <button
                            className={`toggle-btn ${viewMode === 'edit' ? 'active' : ''}`}
                            onClick={() => setViewMode('edit')}
                            title="仅编辑"
                        >
                            ✏️
                        </button>
                        <button
                            className={`toggle-btn ${viewMode === 'split' ? 'active' : ''}`}
                            onClick={() => setViewMode('split')}
                            title="分栏视图"
                        >
                            ⬜⬜
                        </button>
                        <button
                            className={`toggle-btn ${viewMode === 'preview' ? 'active' : ''}`}
                            onClick={() => setViewMode('preview')}
                            title="仅预览"
                        >
                            👁️
                        </button>
                    </div>

                    {/* 保存按钮 */}
                    <button
                        className="save-btn"
                        onClick={handleSave}
                        disabled={isSaving}
                    >
                        {isSaving ? '保存中...' : '💾 保存'}
                    </button>

                    {lastSaved && (
                        <span className="last-saved">
                            {lastSaved.toLocaleTimeString()} 已保存
                        </span>
                    )}
                </div>
            </div>

            {/* 编辑区域 */}
            <div className={`editor-content view-${viewMode}`}>
                {/* 编辑面板 */}
                {(viewMode === 'edit' || viewMode === 'split') && (
                    <div className="edit-panel">
                        <div className="panel-header">
                            <span>📝 编辑</span>
                        </div>
                        <textarea
                            className="edit-textarea"
                            value={content}
                            onChange={handleChange}
                            placeholder={placeholder}
                            readOnly={readOnly}
                            spellCheck={false}
                        />
                    </div>
                )}

                {/* 预览面板 */}
                {(viewMode === 'preview' || viewMode === 'split') && (
                    <div className="preview-panel">
                        <div className="panel-header">
                            <span>👁️ 预览</span>
                        </div>
                        <div
                            className="preview-content markdown-body"
                            dangerouslySetInnerHTML={{ __html: renderedHtml }}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
