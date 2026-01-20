import { useState, useEffect, useCallback, useMemo } from 'react';
import '../styles/DirectorMode.css';
import './DirectorMode.css';
import { MODE_PRESETS, JAILBREAK_PRESETS } from '../data/luluPresetExtra';
import { PRESET } from '../data/luluPreset';
import * as stitchModules from '../data/stitchModules';

const {
    STITCH_MODULES,
    AVAILABLE_STITCH_MODULES,
    WEAVER_MODULES = {},
    AVAILABLE_WEAVER_MODULES = [],
    OTHER_MODULES = {},
    AVAILABLE_OTHER_MODULES = [],
} = stitchModules;

/**
 * 导演模式页面（预设管理）
 * 布局：左导航 | 内容区（切换）| AI配置中心（固定）
 * 
 * 小说模式和聊天模式各自独立保存配置
 */

// localStorage 存储键
const STORAGE_KEY = 'director-mode-config';

// 可选的模型列表
const MODELS = [
    { id: 'claude-opus-4-5-thinking', name: 'Claude Opus 4.5 Thinking' },
    { id: 'claude-sonnet-4-5-thinking', name: 'Claude Sonnet 4.5 Thinking' },
    { id: 'gemini-3-pro-high', name: 'Gemini 3 Pro High' },
    { id: 'claude-opus-4-5-20251101', name: 'Claude Opus 4.5 20251101' },
];

// 预设选项 - 对应左边配置的三种模式
const PRESET_OPTIONS = [
    { id: 'novel', name: '📖 小说预设' },
    { id: 'chat', name: '💬 聊天预设' },
    { id: 'stitch', name: '🧵 缝合预设' },
];

// 模块配置说明 (与 PRESET 对象的 key 对应)
// 注意：已移除以下用不上的模块：writingStyle, cot, wordCount, roleRestriction, preventAccidents
const MODULE_CONFIG = [
    { id: 'systemPrompt', name: '系统提示词', desc: '核心人格设定' },
    { id: 'thirdPerson', name: '第三人称', desc: '视角控制' },
    { id: 'forbiddenWords', name: '禁词表', desc: '避免陈词滥调' },
    { id: 'femaleVocab', name: '女性词汇', desc: '女性身体描写' },
    { id: 'maleVocab', name: '男性词汇', desc: '男性身体描写' },
    { id: 'awakenKnowledge', name: '知识库', desc: '激活知识库' },
    { id: 'jailbreak35', name: '3.5越狱', desc: '基础越狱' },
    { id: 'identityReplacement', name: '身份替换(神秘模块)', desc: '深度破甲' },
    { id: 'antigravitySuffix', name: '反重力后缀', desc: '创意风格+避错' },
    { id: 'baiminFusion', name: '百民融合预设', desc: '融合思维链 + 3000-6000字' },
    { id: 'mingyueStyle', name: '百民文风', desc: '沉浸感官型H文 (3000+字)' },
];

// 底部破限选项
const JAILBREAK_OPTIONS = [
    { id: 'nonThink', name: '非思考破限' },
    { id: 'think', name: '思考破限 (默认)' },
    { id: 'pure4', name: 'Pure4破限' },
];

// 计算字符串的字数和估算 token
function countStats(text) {
    if (!text) return { chars: 0, tokens: 0, cn: 0, en: 0, other: 0 };
    const chars = text.length;
    // 统计各类字符
    const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
    const englishChars = (text.match(/[a-zA-Z]/g) || []).length;
    const englishWords = (text.match(/[a-zA-Z]+/g) || []).length; // 用于计算token
    const otherChars = chars - chineseChars - englishChars;
    // 估算: 中文约 2 token/字, 英文约 1.3 token/word, 其他字符约 0.3 token
    const tokens = Math.round(chineseChars * 2 + englishWords * 1.3 + otherChars * 0.3);
    return { chars, tokens, cn: chineseChars, en: englishChars, other: otherChars };
}

// 从 localStorage 加载配置
function loadSavedConfig() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (e) {
        console.warn('加载配置失败:', e);
    }
    return null;
}

// 导出获取配置的函数，供其他模式使用
export function getDirectorConfig() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (e) {
        console.warn('获取导演配置失败:', e);
    }
    return null;
}

export default function DirectorMode() {
    const savedConfig = loadSavedConfig();
    const [mode, setMode] = useState(savedConfig?.mode || 'novel');

    // 小说模式、聊天模式、缝合模式各自独立的预设状态
    const [novelPresetState, setNovelPresetState] = useState(
        savedConfig?.novelPresetState || { ...MODE_PRESETS.novel }
    );
    const [chatPresetState, setChatPresetState] = useState(
        savedConfig?.chatPresetState || { ...MODE_PRESETS.chat }
    );
    const [stitchPresetState, setStitchPresetState] = useState(
        savedConfig?.stitchPresetState || { ...MODE_PRESETS.stitch }
    );

    // 缝合模块的开关状态（与普通模块一样的开关模式）
    const [stitchModuleState, setStitchModuleState] = useState(
        savedConfig?.stitchModuleState || {
            deUserCenter: false,
            personalityAnchor: false,
            roleIndependence: false,
            innerVoice: false,
            dialogueTalkative: false,
            directVocab: false,
            cotAnchor: false,
            smallSummary: false,
            parallelWorld: false
        }
    );
    const [weaverModuleState, setWeaverModuleState] = useState(
        savedConfig?.weaverModuleState || {}
    );
    const [otherModuleState, setOtherModuleState] = useState(
        savedConfig?.otherModuleState || {}
    );

    const [jailbreakMode, setJailbreakMode] = useState(savedConfig?.jailbreakMode || 'think');

    // AI 配置
    const [ai1Config, setAi1Config] = useState(savedConfig?.ai1Config || { model: 'claude-opus-4-5-thinking', preset: 'novel' });
    const [ai2Config, setAi2Config] = useState(savedConfig?.ai2Config || { model: 'claude-opus-4-5-thinking', preset: 'novel' });
    const [ai3Config, setAi3Config] = useState(savedConfig?.ai3Config || { model: 'gemini-3-pro-high', preset: 'novel' });

    // Baimin Preset Settings
    const [baiminWordCount, setBaiminWordCount] = useState(savedConfig?.baiminWordCount || '6000');
    const [showBaiminSettings, setShowBaiminSettings] = useState(false);

    // Apply Baimin word count (update reference dynamically)
    useEffect(() => {
        const variantKey = `baiminFusion${baiminWordCount}`;
        if (PRESET[variantKey]) {
            PRESET.baiminFusion = PRESET[variantKey];
            console.log(`Baimin Fusion Preset switched to ${baiminWordCount} words`);
        }
    }, [baiminWordCount]);

    const handleModuleDoubleClick = (moduleId) => {
        if (moduleId === 'baiminFusion') {
            setShowBaiminSettings(true);
        }
    };

    // 根据当前模式获取对应的预设状态
    const currentPresetState = mode === 'novel' ? novelPresetState : mode === 'chat' ? chatPresetState : stitchPresetState;
    const setCurrentPresetState = mode === 'novel' ? setNovelPresetState : mode === 'chat' ? setChatPresetState : setStitchPresetState;

    // 计算当前启用模块的总字数和 token
    const stats = useMemo(() => {
        let totalChars = 0;
        let totalTokens = 0;
        let totalCn = 0;
        let totalEn = 0;
        let totalOther = 0;

        // 计算启用的模块
        MODULE_CONFIG.forEach(mod => {
            if (currentPresetState[mod.id] && PRESET[mod.id]) {
                const s = countStats(PRESET[mod.id]);
                totalChars += s.chars;
                totalTokens += s.tokens;
                totalCn += s.cn;
                totalEn += s.en;
                totalOther += s.other;
            }
        });

        // 加上底部破限
        const jailbreakText = JAILBREAK_PRESETS[jailbreakMode] || '';
        const jbStats = countStats(jailbreakText);
        totalChars += jbStats.chars;
        totalTokens += jbStats.tokens;
        totalCn += jbStats.cn;
        totalEn += jbStats.en;
        totalOther += jbStats.other;

        // 缝合模式下，加上缝合模块的统计
        let stitchEnabledCount = 0;
        let weaverEnabledCount = 0;
        let otherEnabledCount = 0;
        if (mode === 'stitch') {
            AVAILABLE_STITCH_MODULES.forEach(mod => {
                if (stitchModuleState[mod.id] && STITCH_MODULES[mod.id]) {
                    const s = countStats(STITCH_MODULES[mod.id].content);
                    totalChars += s.chars;
                    totalTokens += s.tokens;
                    totalCn += s.cn;
                    totalEn += s.en;
                    totalOther += s.other;
                    stitchEnabledCount++;
                }
            });
            AVAILABLE_WEAVER_MODULES.forEach(mod => {
                if (weaverModuleState[mod.id] && WEAVER_MODULES[mod.id]) {
                    const s = countStats(WEAVER_MODULES[mod.id].content);
                    totalChars += s.chars;
                    totalTokens += s.tokens;
                    totalCn += s.cn;
                    totalEn += s.en;
                    totalOther += s.other;
                    weaverEnabledCount++;
                }
            });
            AVAILABLE_OTHER_MODULES.forEach(mod => {
                if (otherModuleState[mod.id] && OTHER_MODULES[mod.id]) {
                    const s = countStats(OTHER_MODULES[mod.id].content);
                    totalChars += s.chars;
                    totalTokens += s.tokens;
                    totalCn += s.cn;
                    totalEn += s.en;
                    totalOther += s.other;
                    otherEnabledCount++;
                }
            });
        }

        return {
            chars: totalChars,
            tokens: totalTokens,
            cn: totalCn,
            en: totalEn,
            other: totalOther,
            enabledCount: Object.values(currentPresetState).filter(Boolean).length + 1 + stitchEnabledCount + weaverEnabledCount + otherEnabledCount, // +1 for jailbreak
            totalModules: MODULE_CONFIG.length + 1 + (mode === 'stitch' ? (AVAILABLE_STITCH_MODULES.length + AVAILABLE_WEAVER_MODULES.length + AVAILABLE_OTHER_MODULES.length) : 0) // +1 for jailbreak
        };
    }, [currentPresetState, jailbreakMode, mode, stitchModuleState, weaverModuleState, otherModuleState]);

    // 保存配置
    const saveConfig = useCallback(() => {
        try {
            const config = {
                mode,
                novelPresetState,
                chatPresetState,
                stitchPresetState,
                stitchModuleState,
                weaverModuleState,
                otherModuleState,
                jailbreakMode,
                ai1Config,
                ai2Config,
                ai3Config,
                baiminWordCount, // Save baimin word count
                savedAt: new Date().toISOString(),
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
        } catch (e) {
            console.warn('保存配置失败:', e);
        }
    }, [mode, novelPresetState, chatPresetState, stitchPresetState, stitchModuleState, weaverModuleState, otherModuleState, jailbreakMode, ai1Config, ai2Config, ai3Config, baiminWordCount]);

    // 自动保存
    useEffect(() => {
        saveConfig();
    }, [saveConfig]);

    // 切换模式
    const switchMode = (newMode) => {
        setMode(newMode);
    };

    // 切换模块开关
    const toggleModule = (moduleId) => {
        setCurrentPresetState(prev => ({
            ...prev,
            [moduleId]: !prev[moduleId]
        }));
    };

    // 切换缝合模块开关
    const toggleStitchModule = (moduleId) => {
        setStitchModuleState(prev => ({
            ...prev,
            [moduleId]: !prev[moduleId]
        }));
    };

    const toggleWeaverModule = (moduleId) => {
        setWeaverModuleState(prev => ({
            ...prev,
            [moduleId]: !prev[moduleId]
        }));
    };

    const toggleOtherModule = (moduleId) => {
        setOtherModuleState(prev => ({
            ...prev,
            [moduleId]: !prev[moduleId]
        }));
    };

    const enableAllModules = () => {
        setCurrentPresetState(prev => {
            const next = { ...prev };
            MODULE_CONFIG.forEach(mod => {
                next[mod.id] = true;
            });
            return next;
        });

        if (mode === 'stitch') {
            setStitchModuleState(prev => {
                const next = { ...prev };
                AVAILABLE_STITCH_MODULES.forEach(mod => {
                    next[mod.id] = true;
                });
                return next;
            });
            setWeaverModuleState(prev => {
                const next = { ...prev };
                AVAILABLE_WEAVER_MODULES.forEach(mod => {
                    next[mod.id] = true;
                });
                return next;
            });
            setOtherModuleState(prev => {
                const next = { ...prev };
                AVAILABLE_OTHER_MODULES.forEach(mod => {
                    next[mod.id] = true;
                });
                return next;
            });
        }
    };

    // AI 配置卡片渲染
    const renderAICard = (title, icon, config, setConfig) => (
        <div className="ai-card">
            <div className="ai-header">
                <span className="ai-icon">{icon}</span>
                <span className="ai-title">{title}</span>
            </div>
            <div className="ai-body">
                <div className="ai-field">
                    <label>模型</label>
                    <select
                        value={config.model}
                        onChange={e => setConfig({ ...config, model: e.target.value })}
                    >
                        {MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                </div>
                <div className="ai-field">
                    <label>预设</label>
                    <select
                        value={config.preset}
                        onChange={e => setConfig({ ...config, preset: e.target.value })}
                    >
                        {PRESET_OPTIONS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>
            </div>
        </div>
    );

    return (
        <div className="director-mode">
            {/* 左侧导航 */}
            <nav className="side-nav">
                <button
                    className={`nav-item ${mode === 'novel' ? 'active' : ''}`}
                    onClick={() => switchMode('novel')}
                >
                    <span className="nav-icon">📖</span>
                    <span className="nav-label">小说预设</span>
                </button>
                <button
                    className={`nav-item ${mode === 'chat' ? 'active' : ''}`}
                    onClick={() => switchMode('chat')}
                >
                    <span className="nav-icon">💬</span>
                    <span className="nav-label">聊天预设</span>
                </button>
                <button
                    className={`nav-item ${mode === 'stitch' ? 'active' : ''}`}
                    onClick={() => switchMode('stitch')}
                >
                    <span className="nav-icon">🧵</span>
                    <span className="nav-label">缝合预设</span>
                </button>
                <div className="nav-divider" />
            </nav>

            {/* 内容区 */}
            <div className="content-area">
                <div className="panel-header">
                    <span className="panel-icon">{mode === 'novel' ? '📖' : mode === 'chat' ? '💬' : '🧵'}</span>
                    <span className="panel-title">
                        {mode === 'novel' ? '小说预设配置' : mode === 'chat' ? '聊天预设配置' : '缝合预设配置'}
                    </span>
                    <div className="panel-actions">
                        <button type="button" className="panel-action-btn" onClick={enableAllModules}>
                            一键开启
                        </button>
                        <div className="panel-stats">
                            <span className="stat-badge">模块 {stats.enabledCount}/{stats.totalModules}</span>
                            <span className="stat-badge" title={`中文 ${stats.cn} / 英文 ${stats.en} / 其他 ${stats.other}`}>
                                中{stats.cn.toLocaleString()} 英{stats.en.toLocaleString()} 符{stats.other.toLocaleString()}
                            </span>
                            <span className="stat-badge highlight">≈ {stats.tokens.toLocaleString()} Tokens</span>
                        </div>
                    </div>
                </div>
                <div className="panel-content modules-content">
                    {/* 模块开关网格 */}
                    <div className="modules-grid">
                        {MODULE_CONFIG.map(mod => (
                            <label
                                key={mod.id}
                                className={`module-item ${currentPresetState[mod.id] ? 'on' : 'off'}`}
                                title={mod.desc}
                                onDoubleClick={() => handleModuleDoubleClick(mod.id)}
                            >
                                <span className="module-name">{mod.name}</span>
                                <div
                                    className={`toggle-switch ${currentPresetState[mod.id] ? 'active' : ''}`}
                                    onClick={() => toggleModule(mod.id)}
                                />
                            </label>
                        ))}
                    </div>

                    {/* 底部破限 */}
                    <div className="jailbreak-section">
                        <div className="section-title">🔓 底部破限 (三选一)</div>
                        <div className="jailbreak-options">
                            {JAILBREAK_OPTIONS.map(opt => (
                                <label
                                    key={opt.id}
                                    className={`jailbreak-option ${jailbreakMode === opt.id ? 'selected' : ''}`}
                                >
                                    <input
                                        type="radio"
                                        name="jailbreak"
                                        checked={jailbreakMode === opt.id}
                                        onChange={() => setJailbreakMode(opt.id)}
                                    />
                                    <span>{opt.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* 缝合模块区 - 仅在缝合预设模式下显示 */}
                    {mode === 'stitch' && (
                        <>
                            <div className="stitch-section">
                                <div className="section-title">🧩 明月模块</div>
                                <div className="modules-grid">
                                    {AVAILABLE_STITCH_MODULES.map(mod => (
                                        <label
                                            key={mod.id}
                                            className={`module-item ${stitchModuleState[mod.id] ? 'on' : 'off'}`}
                                            title={STITCH_MODULES[mod.id]?.desc || ''}
                                        >
                                            <div className="module-text">
                                                <span className="module-name">{mod.name}</span>
                                                {mod.source && <span className="module-source">来源：{mod.source}</span>}
                                            </div>
                                            <div
                                                className={`toggle-switch ${stitchModuleState[mod.id] ? 'active' : ''}`}
                                                onClick={() => toggleStitchModule(mod.id)}
                                            />
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className="stitch-section">
                                <div className="section-title">?? 织界模块</div>
                                <div className="modules-grid">
                                    {AVAILABLE_WEAVER_MODULES.map(mod => (
                                        <label
                                            key={mod.id}
                                            className={`module-item ${weaverModuleState[mod.id] ? 'on' : 'off'}`}
                                            title={WEAVER_MODULES[mod.id]?.desc || ''}
                                        >
                                            <div className="module-text">
                                                <span className="module-name">{mod.name}</span>
                                                {mod.source && <span className="module-source">来源：{mod.source}</span>}
                                            </div>
                                            <div
                                                className={`toggle-switch ${weaverModuleState[mod.id] ? 'active' : ''}`}
                                                onClick={() => toggleWeaverModule(mod.id)}
                                            />
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className="stitch-section">
                                <div className="section-title">?? 其他模块</div>
                                <div className="modules-grid">
                                    {AVAILABLE_OTHER_MODULES.map(mod => (
                                        <label
                                            key={mod.id}
                                            className={`module-item ${otherModuleState[mod.id] ? 'on' : 'off'}`}
                                            title={OTHER_MODULES[mod.id]?.desc || ''}
                                        >
                                            <div className="module-text">
                                                <span className="module-name">{mod.name}</span>
                                                {mod.source && <span className="module-source">来源：{mod.source}</span>}
                                            </div>
                                            <div
                                                className={`toggle-switch ${otherModuleState[mod.id] ? 'active' : ''}`}
                                                onClick={() => toggleOtherModule(mod.id)}
                                            />
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* AI 配置中心 */}
            <aside className="ai-config-sidebar">
                <div className="sidebar-header">
                    <span className="sidebar-icon">🤖</span>
                    <span className="sidebar-title">AI 配置中心</span>
                </div>
                <div className="ai-cards">
                    {renderAICard('AI1 主脑', '🧠', ai1Config, setAi1Config)}
                    {renderAICard('AI2 文豪', '✍️', ai2Config, setAi2Config)}
                    {renderAICard('AI3 审核', '👁️', ai3Config, setAi3Config)}
                </div>
            </aside>

            {/* Baimin Settings Modal */}
            {
                showBaiminSettings && (
                    <div
                        className="modal-backdrop"
                        style={{
                            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                            backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex',
                            justifyContent: 'center', alignItems: 'center', zIndex: 9999
                        }}
                        onClick={() => setShowBaiminSettings(false)}
                    >
                        <div
                            className="modal-content"
                            style={{
                                backgroundColor: '#2b2d31', padding: '24px', borderRadius: '12px',
                                width: '400px', border: '1px solid #444', color: '#fff'
                            }}
                            onClick={e => e.stopPropagation()}
                        >
                            <h3 style={{ margin: '0 0 20px 0', borderBottom: '1px solid #444', paddingBottom: '10px' }}>
                                📏 百民融合预设设定
                            </h3>
                            <div className="word-count-desc" style={{ marginBottom: '15px', color: '#aaa', fontSize: '14px' }}>
                                双击此模块可随时修改字数档位。当前：{baiminWordCount}字
                            </div>
                            <div className="word-count-options" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                {['3000', '3500', '4000', '5000', '6000'].map(count => (
                                    <button
                                        key={count}
                                        style={{
                                            padding: '12px',
                                            backgroundColor: baiminWordCount === count ? '#5865F2' : '#383a40',
                                            color: '#fff', border: 'none', borderRadius: '6px',
                                            cursor: 'pointer', fontSize: '16px'
                                        }}
                                        onClick={() => setBaiminWordCount(count)}
                                    >
                                        {count}字
                                    </button>
                                ))}
                            </div>
                            <div className="modal-footer" style={{ marginTop: '20px', textAlign: 'right' }}>
                                <button
                                    onClick={() => setShowBaiminSettings(false)}
                                    style={{
                                        padding: '8px 20px', backgroundColor: '#4f545c',
                                        color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer'
                                    }}
                                >
                                    完成
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

        </div >
    );
}
