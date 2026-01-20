import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/useGameStore';
import {
    getApiConfig,
    getAI1Config,
    getAI2Config,
    getPresetModuleStates,
    loadPresetData,
    buildSystemPrompt,
    buildAI1SystemPrompt,
    extractJSON,
    callAIStream,
    callAI2Stream,
    fetchProjectDocs,
} from '../services/aiService';
import './CoordinationMode.css';

/**
 * 调度模式 (Coordination Mode)
 * 布局：AI1对话（左）| 五角色状态栏（右，垂直列表）
 * 
 * 功能：
 * - 与 AI1（主脑/军师）进行策略对话
 * - 监控五个角色的状态变化
 * - 整合导演模式的预设配置进行真正的 AI 调用
 */

// localStorage 存储键
const STORAGE_KEY = 'coordination-mode-config';

// 加载保存的配置
function loadSavedConfig() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (e) {
        console.warn('加载调度模式配置失败:', e);
    }
    return null;
}

export default function CoordinationMode() {
    const navigate = useNavigate();
    const { messages, addMessage, characters } = useGameStore();
    const chatEndRef = useRef(null);

    // 从保存的配置恢复
    const savedConfig = loadSavedConfig();

    const [inputValue, setInputValue] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [currentResponse, setCurrentResponse] = useState(''); // 流式响应
    const [error, setError] = useState(null);
    const [apiStatus, setApiStatus] = useState('unknown'); // unknown | ok | error
    const [presetStatus, setPresetStatus] = useState('loading'); // loading | ok | error
    const [presetData, setPresetData] = useState(null);

    // 检查 API 配置状态
    useEffect(() => {
        const config = getApiConfig();
        if (config.url && config.key) {
            setApiStatus('ok');
        } else {
            setApiStatus('error');
        }
    }, []);



    // 保存配置
    const saveConfig = useCallback(() => {
        try {
            const config = {
                savedAt: new Date().toISOString(),
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
        } catch (e) {
            console.warn('保存调度模式配置失败:', e);
        }
    }, []);

    // 自动滚动到最新消息
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, currentResponse]);

    // 待确认的 AI1 提案
    const [pendingProposal, setPendingProposal] = useState(null);
    const [ai2PresetData, setAi2PresetData] = useState(null); // AI2 预设数据

    // 加载预设数据 (同时加载 AI1 和 AI2)
    useEffect(() => {
        async function loadPresets() {
            setPresetStatus('loading');
            const ai1Config = getAI1Config();
            const ai2Config = getAI2Config();

            // 加载 AI1 预设
            const data1 = await loadPresetData(ai1Config.preset);
            if (data1) {
                setPresetData(data1);
            }

            // 加载 AI2 预设 (如果和 AI1 不同，单独加载；如果相同，复用)
            if (ai2Config.preset === ai1Config.preset) {
                setAi2PresetData(data1);
            } else {
                const data2 = await loadPresetData(ai2Config.preset);
                setAi2PresetData(data2);
            }

            if (data1) {
                setPresetStatus('ok');
            } else {
                setPresetStatus('error');
            }
        }
        loadPresets();
    }, []);

    /**
     * 执行这一步的提案：更新角色状态 + 调用 AI2
     */
    const handleExecuteProposal = async () => {
        if (!pendingProposal) return;

        const { batchUpdateCharacters, setIsWriting, setStoryText } = useGameStore.getState();
        const ai2Config = getAI2Config();
        const moduleStates = getPresetModuleStates();

        // 立即关闭浮层
        const proposalSnapshot = { ...pendingProposal };
        setPendingProposal(null);

        // 1. 执行角色状态更新
        if (proposalSnapshot.script && proposalSnapshot.script.length > 0) {
            batchUpdateCharacters(proposalSnapshot.script);
            addMessage({
                id: Date.now(),
                sender: 'system',
                text: `✅ 已更新 ${proposalSnapshot.script.length} 名角色的状态`,
            });
        }

        // 2. 触发 AI2 (文豪)
        if (proposalSnapshot.outline) {
            const ai2MsgId = Date.now() + 10;
            addMessage({
                id: ai2MsgId,
                sender: 'system',
                text: `✍️ AI2 (${ai2Config.model}) 正在撰写正文...\n\n(此处仅显示状态，请往剧场模式观看正文)`,
            });

            setIsWriting(true);
            setStoryText('（AI2 正在根据确认后的大纲创作正文...）\n\n');

            try {
                // 构建 AI2 的预设提示词
                let ai2PresetPrompt = '';
                if (ai2PresetData?.prompts) {
                    ai2PresetPrompt = buildSystemPrompt(ai2PresetData.prompts, moduleStates);
                }

                // 调用 AI2
                let fullStory = '';
                await callAI2Stream(
                    {
                        model: ai2Config.model,
                        userInput: proposalSnapshot.outline, // 大纲作为用户输入
                        presetPrompts: ai2PresetPrompt ? [ai2PresetPrompt] : []
                    },
                    (chunk, fullContent) => {
                        setStoryText(fullContent);
                        fullStory = fullContent;
                    }
                );

                // 写作完成通知
                addMessage({
                    id: Date.now() + 20,
                    sender: 'system',
                    text: `✅ AI2 写作完成 (${fullStory.length} 字)。即将跳转至剧场模式...`,
                });

                // 延迟跳转，让用户看清提示
                setTimeout(() => {
                    navigate('/theater');
                }, 1500);

            } catch (e) {
                console.error("AI2 Error:", e);
                addMessage({
                    id: Date.now() + 20,
                    sender: 'system',
                    text: `❌ AI2 写作失败: ${e.message}`,
                });
            } finally {
                setIsWriting(false);
            }
        } else {
            addMessage({
                id: Date.now() + 10,
                sender: 'system',
                text: `⚠️ 本次提案未包含大纲，跳过 AI2 写作。`,
            });
        }
    };

    // 发送消息
    const handleSendMessage = async () => {
        if (!inputValue.trim() || isThinking) return;

        // 清除之前的错误
        setError(null);

        // 用户消息上屏
        const userMsg = { id: Date.now(), sender: 'user', text: inputValue };
        addMessage(userMsg);
        const userInput = inputValue;
        setInputValue('');
        setIsThinking(true);
        setCurrentResponse('');

        try {
            // 1. 准备配置
            const ai1Config = getAI1Config();
            const moduleStates = getPresetModuleStates();
            const { batchUpdateCharacters, setIsWriting, setStoryText } = useGameStore.getState();

            // 2. 构建 AI1 系统提示 (强制 JSON)
            let basePrompt = '';
            if (presetData?.prompts) {
                basePrompt = buildSystemPrompt(presetData.prompts, moduleStates);
            }
            // 动态加载项目文档
            const projectContext = await fetchProjectDocs();

            const rolePrompt = `你是用户的军师AI助手 (主脑 AI1)。
用户正在创作一个互动小说游戏。你的职责是：
1. 听从用户指令，将用户的模糊意图转化为具体的操作参数。
2. 严禁自我发挥！严禁添加用户未指定的任何额外剧情、策略、障碍或设定。
3. 如果用户指令有歧义，请先询问，不要猜测。
4. 编写给 AI2 (文豪) 的大纲 (outline) 时，只描述核心事实、物理场景和客观行为，不要包含文学描写或不可控的细节。
5. 你的策略建议必须纯粹基于逻辑和用户意图，不要为了"增加戏剧性"而人为制造冲突。

## 核心项目资料库 (Reference)
以下是项目的核心规则与设定，你必须根据这些资料来思考策略：
${projectContext}

请用中文回复。`;

            const fullSystemPrompt = buildAI1SystemPrompt(basePrompt ? `${basePrompt}\n\n${rolePrompt}` : rolePrompt);

            // 3. 调用 AI1 (主脑)
            const ai1ResponseRaw = await callAIStream(
                {
                    model: ai1Config.model,
                    systemPrompt: fullSystemPrompt,
                    messages: messages.slice(-10),
                    userMessage: `${userInput}\n\n(系统监测: 请务必使用 JSON 格式输出，不要包含 Markdown 代码块以外的文本)`,
                },
                (chunk, fullContent) => {
                    setCurrentResponse(fullContent);
                }
            );

            // 4. 解析 AI1 响应
            const ai1Data = extractJSON(ai1ResponseRaw);

            // 如果解析失败，回退到普通显示
            if (!ai1Data) {
                addMessage({
                    id: Date.now() + 1,
                    sender: 'ai',
                    text: ai1ResponseRaw || '(解析失败，未按 JSON 格式输出)',
                });
                return; // 结束
            }

            // 5. 显示 AI1 思考过程 (Thought)
            if (ai1Data.thought) {
                addMessage({
                    id: Date.now() + 1,
                    sender: 'ai',
                    text: `🧠 [军师思考]\n${ai1Data.thought}`,
                });
            }

            // 6. 【关键修改】不直接执行，而是存入 Proposal 等待确认
            setPendingProposal({
                script: ai1Data.script || [],
                outline: ai1Data.outline || '',
            });

            setCurrentResponse(''); // 清除临时流式内容

        } catch (err) {
            console.error('AI 调用失败:', err);
            setError(err.message);
            if (currentResponse) {
                addMessage({
                    id: Date.now() + 1,
                    sender: 'ai',
                    text: currentResponse + '\n\n[响应中断]',
                });
                setCurrentResponse('');
            }
        } finally {
            setIsThinking(false);
        }
    };

    // 使用 Mock 模式（不调用真实 API）
    const handleSendMock = () => {
        if (!inputValue.trim() || isThinking) return;

        const userMsg = { id: Date.now(), sender: 'user', text: inputValue };
        addMessage(userMsg);
        setInputValue('');
        setIsThinking(true);
        setError(null);

        setTimeout(() => {
            const mockReplies = [
                '这个主意不错！我们可以安排李佳茜作为诱饵，看看目标会如何反应。',
                '我觉得稍微有点激进，要不要先从心理施压开始？观察一下她的底线在哪里。',
                '明白了，那就按您说的办。需要我起草详细计划吗？我可以列出几个关键节点。',
                '小心，孙艺文的心理防线已经接近警戒线了。建议暂时缓和一下，否则可能出现意外反应。',
                '根据当前的局势分析，我建议先稳住李思雨，然后再逐步推进。她最近似乎有些动摇。',
            ];
            const randomReply = mockReplies[Math.floor(Math.random() * mockReplies.length)];

            addMessage({
                id: Date.now() + 1,
                sender: 'ai',
                text: randomReply,
            });
            setIsThinking(false);
        }, 1000);
    };

    // 根据 API 状态选择发送方式
    const handleSend = () => {
        if (apiStatus === 'ok') {
            handleSendMessage();
        } else {
            handleSendMock();
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    // 获取 AI1 配置信息显示
    const ai1Config = getAI1Config();
    const presetName = ai1Config.preset === 'deer' ? '🦌 鹿鹿' :
        ai1Config.preset === 'mingyue' ? '🌙 明月' : '⚙️ 自定义';

    return (
        <div className="coordination-mode">
            {/* AI1 对话区 (现在占据全宽，因为右侧栏已移除) */}
            <div className="ai1-panel full-width">
                <div className="panel-header">
                    <span className="panel-icon">🧠</span>
                    <span className="panel-title">AI1 军师</span>

                    {/* 状态指示器 */}
                    <div className="status-indicators">
                        <span
                            className={`status-badge ${apiStatus}`}
                            title={apiStatus === 'ok' ? 'API 已配置' : '请在设置中配置 API'}
                        >
                            {apiStatus === 'ok' ? '🔗 API' : '⚠️ 未配置'}
                        </span>
                        <span
                            className={`status-badge ${presetStatus}`}
                            title={`预设: ${presetName}`}
                        >
                            {presetName}
                        </span>
                        <span className="model-badge" title={`模型: ${ai1Config.model}`}>
                            🤖 {ai1Config.model.split('-').slice(0, 2).join('-')}
                        </span>
                    </div>

                    <div className="header-actions">
                        <button
                            className="text-btn"
                            onClick={() => navigate('/director')}
                            title="去导演模式配置预设和API"
                        >
                            🎬 配置
                        </button>
                        <button
                            className="text-btn"
                            onClick={() => navigate('/theater')}
                            title="查看剧场模式"
                        >
                            🎭 剧场
                        </button>
                        <button
                            className="text-btn"
                            onClick={() => useGameStore.getState().clearMessages()}
                            title="清除对话历史"
                        >
                            🗑️ 清空
                        </button>
                    </div>
                </div>

                {/* 错误提示 */}
                {error && (
                    <div className="error-banner">
                        <span>❌ {error}</span>
                        <button onClick={() => setError(null)}>✕</button>
                    </div>
                )}

                {/* 对话区域 */}
                <div className="chat-area">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`message ${msg.sender}`}>
                            <div className="message-bubble">
                                {msg.text}
                            </div>
                        </div>
                    ))}

                    {/* 流式响应显示 */}
                    {currentResponse && (
                        <div className="message ai">
                            <div className="message-bubble streaming">
                                {currentResponse}
                                <span className="cursor">▌</span>
                            </div>
                        </div>
                    )}

                    {/* 思考中提示 */}
                    {isThinking && !currentResponse && (
                        <div className="message ai">
                            <div className="message-bubble thinking">
                                <span className="thinking-dots">
                                    <span>●</span><span>●</span><span>●</span>
                                </span>
                                军师思考中...
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>

                {/* 提案确认面板 (脑手分离确认环节) */}
                {pendingProposal && (
                    <div className="proposal-overlay">
                        <div className="proposal-panel">
                            <div className="proposal-header">
                                <h3>📋 待执行指令 (验证环节)</h3>
                                <button className="close-btn" onClick={() => setPendingProposal(null)}>✕</button>
                            </div>

                            <div className="proposal-content">
                                {/* 状态变更预览 */}
                                <div className="proposal-section">
                                    <div className="section-label">⚡ 状态更新预览</div>
                                    <div className="status-changes-list">
                                        {pendingProposal.script && pendingProposal.script.length > 0 ? (
                                            pendingProposal.script.map((change, idx) => (
                                                <div key={idx} className="status-change-item">
                                                    <strong className="change-name">{change.name}</strong>
                                                    <span className="change-details">
                                                        {Object.entries(change.changes || {}).map(([k, v]) => (
                                                            <span key={k} className="change-tag">
                                                                {k}➜{typeof v === 'object' && v !== null ? JSON.stringify(v) : v}
                                                            </span>
                                                        ))}
                                                    </span>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="no-changes">无角色状态变更</div>
                                        )}
                                    </div>
                                </div>

                                {/* 大纲编辑 */}
                                <div className="proposal-section">
                                    <div className="section-label">📝 剧情大纲 (即将发给AI2)</div>
                                    <textarea
                                        className="outline-editor"
                                        value={pendingProposal.outline}
                                        onChange={(e) => setPendingProposal(prev => ({ ...prev, outline: e.target.value }))}
                                        placeholder="AI2将根据此大纲写作，你可以在此修改..."
                                    />
                                </div>
                            </div>

                            <div className="proposal-actions">
                                <button className="btn-cancel" onClick={() => setPendingProposal(null)}>
                                    🗑️ 丢弃
                                </button>
                                <button className="btn-confirm" onClick={handleExecuteProposal}>
                                    ✅ 确认并执行
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* 快捷指令区 */}
                <div className="quick-actions">
                    <button
                        className="action-tag"
                        onClick={() => setInputValue("【系统指令】请执行《开局初始化》流程。根据《角色设计.md》和《全局设计方案.md》，为所有5名角色生成初始状态卡（Status Card）。请输出完整的 JSON 数据，包含每人的野性等级、四维驯化度初始值、以及对玩家的初始态度。")}
                    >
                        🚀 一键初始化
                    </button>
                    <button
                        className="action-tag"
                        onClick={() => setInputValue("今晚把她们叫来，撤掉梯子，我要在二楼看监控。")}
                    >
                        🪜 二楼撤梯局
                    </button>
                </div>

                {/* 输入区域 */}
                <div className="input-area">
                    <textarea
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={apiStatus === 'ok' ? '输入剧情想法...' : '输入剧情想法（Mock 模式）...'}
                        disabled={isThinking}
                    />
                    <div className="input-actions">
                        <button
                            onClick={handleSend}
                            disabled={isThinking || !inputValue.trim()}
                            className="send-btn"
                        >
                            {isThinking ? '思考中...' : '发送'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
