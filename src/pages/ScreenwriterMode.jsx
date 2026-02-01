/* @module 编剧模式 */
import { useState, useEffect, useCallback } from 'react';
import './ScreenwriterMode.css';
import MarkdownEditor from '../components/MarkdownEditor';
import { DEFAULT_SUMMARY_RULES, DEFAULT_SYSTEM_PROMPT } from '../utils/theaterUtils';
import { callAI, callAIStream } from '../services/aiService';
import { getDirectorConfig } from './DirectorMode';

/**
 * 编剧模式（设定工坊）
 * 布局：左侧二级导航 | 资源文档区（主区域）| AI3设定助手（右侧）
 * 
 * 功能：
 * - 查看和编辑世界观、世界书、角色设定
 * - 实时Markdown预览
 * - 自动保存到localStorage
 * - AI3助手可帮助讨论设定
 */

// localStorage存储键
const STORAGE_KEYS = {
    worldview: 'screenwriter-worldview',
    worldbook: 'screenwriter-worldbook',
    character: 'screenwriter-character',
    costume: 'screenwriter-costume',
    summary: 'screenwriter-summary',
    system_prompt: 'screenwriter-system-prompt',
};

// 默认内容（首次使用时的提示）
const DEFAULT_CONTENT = {
    worldview: `# 世界观设定

> 在这里粘贴你的世界观设定内容

---

*粘贴你的世界观设定...*
`,
    worldbook: `# 世界书

> 这里可以添加世界书条目，用于触发式的上下文注入。

## 使用说明

世界书条目格式：

\`\`\`
## 条目名称
触发词：关键词1, 关键词2
内容：当对话中出现触发词时，这段内容会被注入到上下文中。
\`\`\`

---

## 示例条目

### 大连甘井子区
触发词：甘井子, 老破小, 刘百民住所
内容：刘百民居住在大连甘井子区一个老旧小区的40平米公寓里。房子采光不好，墙皮有些脱落，但收拾得还算整洁。

### 奴典
触发词：奴典, 契约, 写名字
内容：奴典是一本神秘的书籍，在上面写下女性的名字后，对方会收到短信通知并自动成为契约对象。契约唯一的强制效果是每天必须来男主处报到。

---

*在下方添加你的世界书条目...*
`,
    character: `# 角色设定

> 在这里粘贴你的角色设定内容

---

*粘贴你的角色设定...*
`,
    costume: `# 服装设定

> 在这里粘贴你的服装设定内容（来自 服装.md）

---

*粘贴你的服装设定...*
`,
    summary: DEFAULT_SUMMARY_RULES,
    system_prompt: DEFAULT_SYSTEM_PROMPT,
};

export default function ScreenwriterMode() {
    // 当前选中的文档类型
    const [activeDoc, setActiveDoc] = useState('worldview');

    // 各文档的内容状态
    const [contents, setContents] = useState({
        worldview: '',
        worldbook: '',
        character: '',
        costume: '',
        summary: '',
        system_prompt: '',
    });

    // 翻译相关状态
    const [translatedContents, setTranslatedContents] = useState(() => {
        // 从 localStorage 加载所有已保存的翻译
        try {
            const saved = localStorage.getItem('screenwriter-translation-cache');
            return saved ? JSON.parse(saved) : {};
        } catch (e) {
            console.warn('Failed to load translations:', e);
            return {};
        }
    });
    const [isTranslating, setIsTranslating] = useState(false);
    const [translatingDoc, setTranslatingDoc] = useState(null);

    // 监听翻译内容变化，自动保存到 localStorage
    useEffect(() => {
        localStorage.setItem('screenwriter-translation-cache', JSON.stringify(translatedContents));
    }, [translatedContents]);

    // 是否已初始化
    const [initialized, setInitialized] = useState(false);

    // AI3对话消息
    const [messages, setMessages] = useState([
        { role: 'assistant', content: '你好！我是AI3设定助手。\n\n你可以在中央编辑设定文档，或者选中文本后发送给我讨论修改方案。\n\n💡 提示：\n- 按 Ctrl+S 可以保存当前文档\n- 编辑器支持实时Markdown预览\n- 修改会自动保存到本地' }
    ]);
    const [inputText, setInputText] = useState('');

    // 左侧导航项
    const navItems = [
        { id: 'worldview', name: '世界观', icon: '🌐', desc: '游戏规则与框架设定' },
        { id: 'worldbook', name: '世界书', icon: '📖', desc: '触发式上下文条目' },
        { id: 'character', name: '角色设定', icon: '👤', desc: '角色详细设计' },
        { id: 'costume', name: '服装设定', icon: '👗', desc: '外观驯化系统' },
        { id: 'system_prompt', name: '核心指令', icon: '⚡', desc: 'System Prompt 开场白' },
        { id: 'summary', name: '结算规划', icon: '📋', desc: 'AI输出格式规范' },
    ];

    // 初始化：从localStorage加载，如果没有则使用默认值
    useEffect(() => {
        const loadedContents = {};
        let hasLocalData = false;

        Object.keys(STORAGE_KEYS).forEach(key => {
            const saved = localStorage.getItem(STORAGE_KEYS[key]);
            if (saved) {
                loadedContents[key] = saved;
                hasLocalData = true;
            } else {
                loadedContents[key] = DEFAULT_CONTENT[key];
            }
        });

        setContents(loadedContents);
        setInitialized(true);

        if (hasLocalData) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: '📂 已从本地存储加载你之前编辑的内容。'
            }]);
        }
    }, []);

    // 处理内容变化
    const handleContentChange = useCallback((docType, newContent) => {
        setContents(prev => ({
            ...prev,
            [docType]: newContent
        }));
    }, []);

    // 保存到localStorage，并尝试同步源码
    const handleSave = useCallback(async (docType, content) => {
        localStorage.setItem(STORAGE_KEYS[docType], content);

        // 如果是总结模块，同步修改 theaterUtils.js 源码
        if (docType === 'summary') {
            try {
                // 开发环境下的特殊 API，利用 Vite 中间件直接修源码
                const response = await fetch('/api/fs/update-block', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        filePath: 'src/utils/theaterUtils.js',
                        key: 'DEFAULT_SUMMARY_RULES',
                        content: content
                    })
                });

                if (!response.ok) {
                    const errData = await response.json();
                    console.error('源码同步响应错误:', errData);
                    throw new Error('同步源码失败');
                }
                console.log('✅ [Dev] 总结模块源码已同步更新到 theaterUtils.js');
            } catch (err) {
                console.warn('⚠️ 源码同步失败 (仅在开发环境有效):', err);
                // 失败不阻断流程，仅提示开发者
            }
        }

        // 如果是核心指令，同步修改 theaterUtils.js 源码
        if (docType === 'system_prompt') {
            try {
                // 开发环境下的特殊 API，利用 Vite 中间件直接修源码
                const response = await fetch('/api/fs/update-block', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        filePath: 'src/utils/theaterUtils.js',
                        key: 'DEFAULT_SYSTEM_PROMPT',
                        content: content
                    })
                });

                if (!response.ok) {
                    const errData = await response.json();
                    console.error('源码同步响应错误:', errData);
                    throw new Error('同步源码失败');
                }
                console.log('✅ [Dev] 核心指令源码已同步更新到 theaterUtils.js');
            } catch (err) {
                console.warn('⚠️ 源码同步失败 (仅在开发环境有效):', err);
            }
        }

        return Promise.resolve();
    }, []);

    // 重置为默认内容
    const handleReset = useCallback(async (docType) => {
        if (window.confirm(`确定要重置「${navItems.find(n => n.id === docType)?.name}」为默认内容吗？\n\n这将清除你的所有修改。`)) {
            let defaultContent;

            // 对于summary，动态import获取最新值（绕过模块缓存）
            if (docType === 'summary') {
                try {
                    // 添加时间戳绕过缓存
                    const module = await import(`../utils/theaterUtils.js?t=${Date.now()}`);
                    defaultContent = module.DEFAULT_SUMMARY_RULES;
                    console.log('✅ 已动态加载最新的 DEFAULT_SUMMARY_RULES');
                } catch (err) {
                    console.warn('⚠️ 动态加载失败，使用静态缓存:', err);
                    defaultContent = DEFAULT_CONTENT[docType];
                }
            } else if (docType === 'system_prompt') {
                try {
                    // 添加时间戳绕过缓存
                    const module = await import(`../utils/theaterUtils.js?t=${Date.now()}`);
                    defaultContent = module.DEFAULT_SYSTEM_PROMPT;
                    console.log('✅ 已动态加载最新的 DEFAULT_SYSTEM_PROMPT');
                } catch (err) {
                    console.warn('⚠️ 动态加载失败，使用静态缓存:', err);
                    defaultContent = DEFAULT_CONTENT[docType];
                }
            } else {
                defaultContent = DEFAULT_CONTENT[docType];
            }

            setContents(prev => ({
                ...prev,
                [docType]: defaultContent
            }));
            localStorage.setItem(STORAGE_KEYS[docType], defaultContent);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: `♻️ 已将「${navItems.find(n => n.id === docType)?.name}」重置为默认内容。`
            }]);
        }
    }, [navItems]);

    // 辅助状态：控制是否显示译文
    const [showTranslation, setShowTranslation] = useState({});

    const handleTranslateClick = useCallback(async (docType, content) => {
        const hasCache = !!translatedContents[docType];
        const isShowing = showTranslation[docType];

        // Case 1: 正在翻译中 -> 忽略
        if (isTranslating) return;

        // Case 2: 已有译文，且正在显示 -> 隐藏译文 (切换回原文预览)
        if (hasCache && isShowing) {
            setShowTranslation(prev => ({ ...prev, [docType]: false }));
            return;
        }

        // Case 3: 已有译文，但没显示 -> 显示译文
        if (hasCache && !isShowing) {
            setShowTranslation(prev => ({ ...prev, [docType]: true }));
            return;
        }

        // Case 4: 没有译文 -> 开始翻译
        setIsTranslating(true);
        setTranslatingDoc(docType);
        // 默认开启显示
        setShowTranslation(prev => ({ ...prev, [docType]: true }));

        try {
            const directorConfig = getDirectorConfig();
            const ai3Config = directorConfig?.ai3Config || { model: 'gemini-3-flash' };
            console.log('Using AI3 for translation (Stream):', ai3Config);

            const prompt = `You are a professional translator. Translate the following text into fluent Chinese. Keep the Markdown format strictly unchanged. Output the translated text directly without any explanation.\n\n${content}`;

            let fullText = '';
            await callAIStream({
                model: ai3Config.model,
                systemPrompt: 'You are a translator.',
                userMessage: prompt
            }, (chunk) => {
                fullText += chunk;
                // 实时更新状态
                setTranslatedContents(prev => ({
                    ...prev,
                    [docType]: fullText
                }));
            });

            console.log('✅ Stream Translation complete');
        } catch (err) {
            console.error('Translation failed:', err);
            alert(`翻译失败: ${err.message}`);
            // 失败了就关掉显示
            setShowTranslation(prev => ({ ...prev, [docType]: false }));
        } finally {
            setIsTranslating(false);
            setTranslatingDoc(null);
        }
    }, [translatedContents, showTranslation, isTranslating]);

    // [已废弃旧函数]
    const handleTranslate = null;

    // 导出内容
    const handleExport = useCallback(() => {
        const exportData = {
            worldview: contents.worldview,
            worldbook: contents.worldbook,
            character: contents.character,
            exportedAt: new Date().toISOString(),
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `story-settings-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);

        setMessages(prev => [...prev, {
            role: 'assistant',
            content: '📤 设定已导出为JSON文件。'
        }]);
    }, [contents]);

    // 发送消息给AI3（占位）
    const handleSendMessage = useCallback(() => {
        if (!inputText.trim()) return;

        setMessages(prev => [
            ...prev,
            { role: 'user', content: inputText },
            { role: 'assistant', content: '（AI3功能开发中...）\n\n你可以在这里讨论设定修改方案，我会帮助你完善世界观和角色设计。' }
        ]);
        setInputText('');
    }, [inputText]);

    // 键盘事件
    const handleKeyDown = useCallback((e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            handleSendMessage();
        }
    }, [handleSendMessage]);

    if (!initialized) {
        return (
            <div className="screenwriter-mode">
                <div className="loading-state">加载中...</div>
            </div>
        );
    }

    // 渲染编辑器
    const renderEditor = () => {
        const isCurrentTranslating = translatingDoc === activeDoc;
        const hasCache = !!translatedContents[activeDoc];
        const isShowing = showTranslation[activeDoc];

        // 自定义翻译按钮
        const translateBtn = (
            <button
                className={`tool-btn translate-btn ${isShowing ? 'active' : ''}`}
                onClick={() => handleTranslateClick(activeDoc, contents[activeDoc])}
                disabled={isCurrentTranslating}
                title={isShowing ? "切换回原文" : (hasCache ? "查看译文" : "AI翻译")}
                style={{
                    marginRight: '8px',
                    border: '1px solid #ddd',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    background: isShowing ? '#e6f7ff' : (hasCache ? '#f0f0f0' : 'transparent'),
                    cursor: isCurrentTranslating ? 'wait' : 'pointer',
                    color: isShowing ? '#1890ff' : 'inherit'
                }}
            >
                {isCurrentTranslating ? '⏳ 翻译中...' : (isShowing ? '🇨🇳 译文模式' : (hasCache ? '👁️ 查看译文' : '🔤 AI翻译'))}
            </button>
        );

        return (
            <div className="editor-container">
                <MarkdownEditor
                    key={activeDoc} // 切换文档时重置编辑器状态
                    value={contents[activeDoc]}
                    onChange={(content) => handleContentChange(activeDoc, content)}
                    title={`${navItems.find(n => n.id === activeDoc)?.icon} ${navItems.find(n => n.id === activeDoc)?.name}`}
                    storageKey={STORAGE_KEYS[activeDoc]}
                    onSave={(content) => handleSave(activeDoc, content)}
                    placeholder={`在这里编辑${navItems.find(n => n.id === activeDoc)?.name}...\n\n支持Markdown格式`}
                    extraToolbarItems={translateBtn}
                    // 仅当开启显示时，才传入 forcePreviewContent
                    forcePreviewContent={isShowing ? (translatedContents[activeDoc] || '正在准备翻译...') : null}
                />
            </div>
        );
    };

    return (
        <div className="screenwriter-mode">
            {/* 左侧二级导航 */}
            <nav className="doc-nav">
                <div className="nav-section-title">设定工坊</div>
                {navItems.map(item => (
                    <button
                        key={item.id}
                        className={`nav-item ${activeDoc === item.id ? 'active' : ''}`}
                        onClick={() => setActiveDoc(item.id)}
                        title={item.desc}
                    >
                        <span className="nav-icon">{item.icon}</span>
                        <span className="nav-label">{item.name}</span>
                    </button>
                ))}

                <div className="nav-divider" />

                {/* 操作按钮 */}
                <div className="nav-actions">
                    <button
                        className="nav-action-btn"
                        onClick={() => handleReset(activeDoc)}
                        title="重置当前文档为默认内容"
                    >
                        ♻️ 重置
                    </button>
                    <button
                        className="nav-action-btn"
                        onClick={handleExport}
                        title="导出所有设定为JSON"
                    >
                        📤 导出
                    </button>
                </div>
            </nav>

            {/* 中央：Markdown编辑器 */}
            <main className="doc-area">
                {renderEditor()}
            </main>

            {/* 右侧：AI3设定助手 */}
            <aside className="ai-assistant">
                <div className="assistant-header">
                    <div className="assistant-avatar">🎬</div>
                    <div className="assistant-info">
                        <div className="assistant-name">AI3 设定助手</div>
                        <div className="assistant-status">导演 · 在线</div>
                    </div>
                </div>

                {/* 对话消息区 */}
                <div className="assistant-messages">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`message ${msg.role}`}>
                            {msg.content}
                        </div>
                    ))}
                </div>

                {/* 输入区 */}
                <div className="assistant-input">
                    <textarea
                        className="input-textarea"
                        rows={3}
                        placeholder="输入问题，或粘贴需要讨论的设定文本...&#10;Ctrl+Enter 发送"
                        value={inputText}
                        onChange={e => setInputText(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                    <button
                        className="send-btn"
                        onClick={handleSendMessage}
                        disabled={!inputText.trim()}
                    >
                        发送
                    </button>
                </div>
            </aside>
        </div>
    );
}
