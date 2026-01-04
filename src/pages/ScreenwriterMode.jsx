import { useState } from 'react';
import './ScreenwriterMode.css';

/**
 * 编剧模式（设定工坊）
 * 布局：左侧二级导航 | 资源文档区（主区域）| AI3设定助手（右侧）
 */

export default function ScreenwriterMode() {
    // 当前选中的文档类型
    const [activeDoc, setActiveDoc] = useState('worldview');

    // AI3对话消息（占位）
    const [messages] = useState([
        { role: 'assistant', content: '你好！我是AI3设定助手。\n\n你可以在中央编辑设定文档，或者选中文本后发送给我讨论修改方案。' }
    ]);
    const [inputText, setInputText] = useState('');

    // 左侧导航项
    const navItems = [
        { id: 'worldview', name: '世界观', icon: '🌐' },
        { id: 'worldbook', name: '世界书', icon: '📖' },
        { id: 'character', name: '角色设定', icon: '👤' },
    ];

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
                    >
                        <span className="nav-icon">{item.icon}</span>
                        <span className="nav-label">{item.name}</span>
                    </button>
                ))}
            </nav>

            {/* 中央：资源文档区 */}
            <main className="doc-area">
                <div className="doc-header">
                    <span className="doc-title">
                        {navItems.find(n => n.id === activeDoc)?.icon}{' '}
                        {navItems.find(n => n.id === activeDoc)?.name}
                    </span>
                </div>
                <div className="doc-editor">
                    <div className="editor-placeholder">
                        <div className="placeholder-icon">
                            {navItems.find(n => n.id === activeDoc)?.icon}
                        </div>
                        <div className="placeholder-text">
                            {activeDoc === 'worldview' && '世界观编辑器'}
                            {activeDoc === 'worldbook' && '世界书编辑器'}
                            {activeDoc === 'character' && '角色设定编辑器'}
                        </div>
                        <div className="placeholder-hint">Markdown编辑器开发中...</div>
                    </div>
                </div>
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
                        placeholder="输入问题，或粘贴需要讨论的设定文本..."
                        value={inputText}
                        onChange={e => setInputText(e.target.value)}
                    />
                    <button className="send-btn">发送</button>
                </div>
            </aside>
        </div>
    );
}
