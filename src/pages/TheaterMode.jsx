import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import './TheaterModeV2.css';
import { getAI2Config } from '../services/aiService';
import { useGameStore } from '../store/useGameStore';
import {
    loadChat, saveChat, getChatIndex, saveChatIndex, deleteChat,
    getCurrentChatId, setCurrentChatId, STORAGE_PREFIX, INDEX_KEY, CURRENT_KEY,
    generateOpeningHistory, buildOpeningAvoidancePrompt, getOpeningHistory,
    DEFAULT_SUMMARY_TEMPLATE, SUMMARY_RULES, parseSpacetimeFromSummary, parseSummary,
    // [New Imports]
    getInstructionHistory, saveInstructionToHistory, deleteInstructionFromHistory,
    updateInstructionInHistory, toggleGroupCollapseInHistory, deleteGroupFromHistory,
    parseCharacterStatus,
    // [Task Options Imports]
    DEFAULT_TASK_OPTIONS, parseTaskOptions, formatTaskOptionForSend
} from '../utils/theaterUtils';

/**
 * 剧场模式 - SillyTavern 式直接写作
 * 
 * 功能：
 * - 直接与 AI2 对话写作（非流式）
 * - 多对话槽位管理（上一个/下一个）
 * - Enter 发送，Shift+Enter 换行
 * - 删除回复（同步删除 localStorage）
 * - [update] 后台生成支持：切换页面不中断生成
 */

const DAILY_COMMAND = `【指令：生成日常生活切片】

**核心目标**
生成一段**纯日常**的生活流片段。

🚨 **绝对禁忌（违反任何一条都是严重错误）**：
1. ❌ 禁止推进驯化等级
2. ❌ 禁止触发突破事件
3. ❌ 禁止产生永久性伤害
4. ❌ 禁止主人的任何形式干预：
   - 禁止屏幕亮起/显示文字
   - 禁止广播响起
   - 禁止投食/送饭
   - 禁止远程控制开灯/关灯
   - 禁止任何来自外部的命令或消息
5. ❌ 禁止出现新角色/NPC
6. ❌ 禁止发生意外事件

**场景选择**
根据当前剧情阶段自动判断：
1. **前期阶段**：场景为地下室。五人之间为了生存资源、地盘或单纯看不顺眼而发生互动。主人**完全不存在**，没有任何形式的介入。
2. **后期阶段**：场景为一楼生活区或职场。五人围绕着主人展开争夺。主人**物理在场**。

**描写重点**
1. **全员同框**：五个人必须都在场。
2. **位置权力**：严格执行当前的排位规则，通过肢体接触体现地位。
3. **内心独白**：写出她们内心丰富的心理活动。
4. **视觉小说感**：多用动作和画面引导，禁止流水账。

**氛围**
1. 表面吵吵闹闹或暗流涌动，但充满了烟火气和真实的肉体接触。
2. 在外界伪装精英，实际上是主人的私有物，享受这种反差带来的秘密感。

请开始你的表演，让我们看看这群坏女人的日常。`;

export default function TheaterMode() {
    // 尺寸配置
    const [sizes] = useState({
        inputBarHeight: 80
    });

    // 时空信息条状态
    const [spacetime, setSpacetime] = useState({
        date: '2025年11月15日 17:00',
        time: '',
        location: '大连·甘井子区·地下室',
        cost: '约0分钟',
        endTime: '2025年11月15日 17:00'
    });



    // 对话管理
    const [chatIndex, setChatIndex] = useState([]);
    const [currentChatId, setCurrentChatIdState] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');

    // 总结模块状态
    const [summaryContent, setSummaryContent] = useState(DEFAULT_SUMMARY_TEMPLATE);
    const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false);
    const [rightSidebarPage, setRightSidebarPage] = useState('status'); // 'status' | 'summary'

    // 角色自决开关 (默认开启)
    const [freeWillMode, setFreeWillMode] = useState(true);

    // 流式模式开关 (默认开启)
    const [streamMode, setStreamMode] = useState(true);

    // 任务选项状态（三选一系统）
    const [taskOptions, setTaskOptions] = useState(DEFAULT_TASK_OPTIONS);
    const [showTaskPanel, setShowTaskPanel] = useState(false);

    // [New Feature] 历史状态查看模式
    const [viewingMessageId, setViewingMessageId] = useState(null);

    // [Computed] 动态计算当前展示的总结内容
    // 如果正在查看历史消息，尝试解析那条消息的总结；否则显示最新的 summaryContent
    const displayedSummary = useMemo(() => {
        if (!viewingMessageId) return summaryContent;

        const targetMsg = messages.find(m => m.id === viewingMessageId);
        if (!targetMsg) return summaryContent;

        // 优先使用消息对象里存的 summary (如果 saveChat 时存了)
        // 目前 saveChat 保存的是最新的 summaryContent，而不是每条消息当时的 summary
        // 所以我们必须从 content 中解析
        if (targetMsg.summary) return targetMsg.summary;

        // 实时解析
        const { summary } = parseSummary(targetMsg.content);
        return summary || "【⚠️ 该历史消息未包含有效总结】\n\n请尝试查看其他消息。";
    }, [viewingMessageId, messages, summaryContent]);

    // [Computed] 解析角色状态 (用于侧边栏展示)
    const characterStatus = useMemo(() => {
        return parseCharacterStatus(displayedSummary);
    }, [displayedSummary]);

    // 从 Store 获取后台生成状态 (拆分 Selector 以避免无限渲染)
    const theaterIsGenerating = useGameStore(state => state.theaterIsGenerating);
    const theaterGeneratingChatId = useGameStore(state => state.theaterGeneratingChatId);
    const startTheaterGeneration = useGameStore(state => state.startTheaterGeneration);
    const theaterGenerationTrigger = useGameStore(state => state.theaterGenerationTrigger);
    const theaterStreamingContent = useGameStore(state => state.theaterStreamingContent); // 流式内容

    // 计算当前是否显示生成中 (只要 Store 在为当前 Chat 生成，或者本地判断，但本地不再维护 isGenerating 自动位)
    const isGenerating = theaterIsGenerating && theaterGeneratingChatId === currentChatId;

    const contentRef = useRef(null);
    const lastMessageRef = useRef(null);
    // 防止加载时的竞态条件导致自动保存覆盖存档
    const isChatLoadedRef = useRef(false);

    // 滚动处理
    const [showScrollBtn, setShowScrollBtn] = useState(false);

    const scrollToBottom = useCallback(() => {
        if (contentRef.current) {
            contentRef.current.scrollTo({
                top: contentRef.current.scrollHeight,
                behavior: 'smooth'
            });
        }
    }, []);

    // 监听滚动显示按钮
    useEffect(() => {
        const handleScroll = () => {
            if (!contentRef.current) return;
            const { scrollTop, scrollHeight, clientHeight } = contentRef.current;
            // 距离底部超过 100px 时显示按钮
            setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 100);
        };

        const div = contentRef.current;
        if (div) {
            div.addEventListener('scroll', handleScroll);
            return () => div.removeEventListener('scroll', handleScroll);
        }
    }, []);

    // 追踪消息长度变化，判断是否有新消息
    const prevMessagesLenRef = useRef(messages.length);

    // 自动滚动：当消息列表更新时，如果用户在底部附近，则自动滚动
    useEffect(() => {
        if (messages.length > 0 && contentRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = contentRef.current;
            const isNearBottom = scrollHeight - scrollTop - clientHeight < 300;

            // 判断是否是新产生的消息（长度增加）
            const isNewMessage = messages.length > prevMessagesLenRef.current;

            // 只有当是新消息，或者用户本来就在底部时，才自动滚动
            // 这样避免了用户翻看历史（如点击展开）触发重渲染时强制回底
            if (isNewMessage || isNearBottom) {
                setTimeout(scrollToBottom, 100); // 延时确保渲染完成
            }
        }
        prevMessagesLenRef.current = messages.length;
    }, [messages, scrollToBottom]);

    // 初始化：加载对话索引和当前对话
    useEffect(() => {
        const index = getChatIndex();
        setChatIndex(index);

        let currentId = getCurrentChatId();

        // 如果没有当前对话但有历史对话，加载最新的
        if (!currentId && index.length > 0) {
            currentId = index[0].id;
        }

        if (currentId) {
            const chat = loadChat(currentId);
            if (chat) {
                // 先标记为未加载，防止自动保存触发
                isChatLoadedRef.current = false;

                setCurrentChatIdState(currentId);
                setMessages(chat.messages || []);
                // 恢复时空信息
                if (chat.spacetime) {
                    setSpacetime(chat.spacetime);
                }
                // 恢复输入框草稿
                if (chat.inputValue) {
                    setInputValue(chat.inputValue);
                }
                // 恢复总结
                if (chat.summary) {
                    let summary = chat.summary;
                    // 自动修补旧存档：如果是旧数据缺失【章节】，自动补全
                    if (summary.includes('【地点】') && !summary.includes('【章节】')) {
                        summary = summary.replace(/(【地点】.*)(\n)/, '$1\n【章节】第一章 第一节$2');
                    }
                    setSummaryContent(summary);
                } else {
                    setSummaryContent(DEFAULT_SUMMARY_TEMPLATE);
                }

                // 数据加载完毕，允许保存
                // 使用 setTimeout 确保在下一帧（状态更新应用后）才开启保存
                setTimeout(() => {
                    isChatLoadedRef.current = true;
                }, 0);
            }
        }
    }, []);

    // 保存当前对话（每当 messages/spacetime/inputValue/summary 变化时）
    useEffect(() => {
        // 只有当数据已加载完成，且有当前对话ID时才保存
        if (currentChatId && isChatLoadedRef.current) {
            saveChat(currentChatId, messages, spacetime, inputValue, summaryContent);
        }
    }, [messages, currentChatId, spacetime, inputValue, summaryContent]);

    // 创建新对话
    const handleNewChat = useCallback(() => {
        if (messages.length > 0 && !window.confirm('确定要开始新对话吗？')) {
            return;
        }

        const newId = 'chat-' + Date.now();
        const newChat = {
            id: newId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            preview: '新对话'
        };

        const newIndex = [newChat, ...chatIndex];
        setChatIndex(newIndex);
        saveChatIndex(newIndex);

        isChatLoadedRef.current = false; // 切换开始，阻止保存
        setCurrentChatIdState(newId);
        setCurrentChatId(newId);
        setMessages([]);
        setInputValue('');
        setSummaryContent(DEFAULT_SUMMARY_TEMPLATE);
        // Reseting Spacetime for new chat
        setSpacetime({
            date: '2025年11月15日 17:00',
            time: '',
            location: '大连·甘井子区·地下室',
            cost: '约0分钟',
            endTime: '2025年11月15日 17:00'
        });

        // 新对话视为立即加载完成
        setTimeout(() => {
            isChatLoadedRef.current = true;
        }, 0);
    }, [messages, chatIndex]);

    // 切换对话
    const switchChat = useCallback((chatId) => {
        if (chatId === currentChatId) return;

        const chat = loadChat(chatId);
        if (chat) {
            isChatLoadedRef.current = false; // 切换开始，阻止保存
            setCurrentChatIdState(chatId);
            setCurrentChatId(chatId);
            setMessages(chat.messages || []);

            // 切换时恢复该对话的时空和草稿
            if (chat.spacetime) {
                setSpacetime(chat.spacetime);
            } else {
                // 如果没有保存的时空信息，重置为默认
                setSpacetime({
                    date: '2025年11月15日 17:00',
                    time: '',
                    location: '大连·甘井子区·地下室',
                    cost: '约0分钟',
                    endTime: '2025年11月15日 17:00'
                });
            }
            setInputValue(chat.inputValue || '');
            setSummaryContent(chat.summary || DEFAULT_SUMMARY_TEMPLATE);

            // 切换完成，允许保存
            setTimeout(() => {
                isChatLoadedRef.current = true;
            }, 0);
        }
    }, [currentChatId]);

    // 上一个/下一个对话
    const handlePrevChat = useCallback(() => {
        const idx = chatIndex.findIndex(c => c.id === currentChatId);
        if (idx > 0) {
            switchChat(chatIndex[idx - 1].id);
        }
    }, [chatIndex, currentChatId, switchChat]);

    const handleNextChat = useCallback(() => {
        const idx = chatIndex.findIndex(c => c.id === currentChatId);
        if (idx < chatIndex.length - 1) {
            switchChat(chatIndex[idx + 1].id);
        }
    }, [chatIndex, currentChatId, switchChat]);

    // 手动保存（显示提示）
    const handleSave = useCallback(() => {
        if (currentChatId) {
            saveChat(currentChatId, messages, spacetime, inputValue, summaryContent);
            alert('已保存！');
        }
    }, [currentChatId, messages, spacetime, inputValue, summaryContent]);

    // 删除消息（同步删除 localStorage）
    const handleDelete = useCallback((id) => {
        if (!window.confirm('确定要删除这条回复吗？')) return;

        setMessages(prev => {
            const idx = prev.findIndex(m => m.id === id);
            if (idx === -1) return prev;

            let newMessages;
            // 如果是 assistant 消息，同时删除前面的 user 消息
            if (prev[idx].role === 'assistant' && idx > 0 && prev[idx - 1].role === 'user') {
                newMessages = prev.filter((_, i) => i !== idx && i !== idx - 1);
            } else {
                newMessages = prev.filter(m => m.id !== id);
            }

            // [Update] 这里的关键逻辑：回滚 summary 和 spacetime 到最新一条 Assistant 消息的状态
            let nextSummary = DEFAULT_SUMMARY_TEMPLATE;
            let nextSpacetime = {
                date: '2025年11月15日 17:00',
                time: '',
                location: '大连·甘井子区·地下室',
                cost: '约0分钟',
                endTime: '2025年11月15日 17:00'
            };

            // 寻找剩下的最后一条 Assistant 消息
            const lastAssistantMsg = [...newMessages].reverse().find(m => m.role === 'assistant');

            if (lastAssistantMsg && lastAssistantMsg.summary) {
                nextSummary = lastAssistantMsg.summary;
                // 尝试解析这一时刻的时空信息
                const parsed = parseSpacetimeFromSummary(nextSummary);
                if (parsed) {
                    // 合并解析出的信息 (注意：parseSpacetimeFromSummary 可能会返回空值，需要兜底)
                    nextSpacetime = {
                        ...nextSpacetime, // 主要是保留默认结构
                        ...parsed
                    };
                }
            } else if (newMessages.length > 0) {
                // 如果还有消息但没有 summary (旧数据兼容)，尝试保持当前的 spacetime，或者不回滚？
                // 策略：如果找不到上一条的 summary，最好不要用被删除的那条 summary，因为那肯定是错的。
                // 此时退回到 DEFAULT_SUMMARY + 当前 spacetime 可能是个折中，或者保持 spacetime 不变。
                // 为了安全，如果找不到历史 summary，我们假设回到了初始状态，或者保留上一帧快照。
                // 这里选择：如果有消息但无 summary，尽量保留当前的 spacetime 结构，但 summary 重置可能会丢失信息。
                // 考虑到这是"回滚"，重置为 Default 比较安全。
            }
            // 如果 newMessages 为空，则已经是上面的默认初始化值

            // 立即更新 UI 状态 (Side Effect in SetState callback is risky but effective for sync)
            setSummaryContent(nextSummary);
            setSpacetime(nextSpacetime);

            // 立即同步到 localStorage
            if (currentChatId) {
                saveChat(currentChatId, newMessages, nextSpacetime, inputValue, nextSummary);
            }

            return newMessages;
        });
    }, [currentChatId, inputValue]); // Remove 'spacetime' dependency as we overwrite it

    // 监听后台生成完成的信号，自动刷新最新消息
    useEffect(() => {
        if (!isGenerating && currentChatId) {
            // 当生成结束 trigger 变动，或者是切换回来发现已经生成完了
            // 重新加载 chat
            const chat = loadChat(currentChatId);
            if (chat) {
                setMessages(chat.messages || []);
                if (chat.spacetime) setSpacetime(chat.spacetime);
                if (chat.summary) setSummaryContent(chat.summary);

                // 解析最新任务选项 (优先查找 Summary，其次查找 Message)
                let foundOptions = null;

                // 1. 尝试从 Summary 解析 (因为Prompt规则常把选项放在总结后)
                if (chat.summary) {
                    const { options } = parseTaskOptions(chat.summary);
                    if (options && options.length > 0) {
                        foundOptions = options;
                    }
                }

                // 2. 如果 Summary 没找到，尝试从最后一条消息解析
                if (!foundOptions) {
                    const lastAssistant = [...(chat.messages || [])].reverse().find(m => m.role === 'assistant');
                    if (lastAssistant) {
                        const { options } = parseTaskOptions(lastAssistant.content);
                        if (options && options.length > 0) {
                            foundOptions = options;
                        }
                    }
                }

                if (foundOptions) {
                    setTaskOptions(foundOptions);
                }
            }
        }
    }, [theaterGenerationTrigger, currentChatId, isGenerating]);

    // 发送消息
    const handleSend = useCallback(async () => {
        if (!inputValue.trim() || isGenerating) return;

        // 如果没有当前对话，先创建一个
        let chatId = currentChatId;
        if (!chatId) {
            chatId = 'chat-' + Date.now();
            const newChat = {
                id: chatId,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                preview: inputValue.trim().slice(0, 30) + '...'
            };
            const newIndex = [newChat, ...chatIndex];
            setChatIndex(newIndex);
            saveChatIndex(newIndex);
            setCurrentChatIdState(chatId);
            setCurrentChatId(chatId);
        }

        // 构建用户消息，如果开启角色自决则追加后缀
        const freeWillSuffix = freeWillMode
            ? '\n\n【角色自决】角色可根据当前驯化等级和态度自由决定是否服从此命令。'
            : '';
        const USER_COLLAPSE_THRESHOLD = 100;
        const finalContent = inputValue.trim() + freeWillSuffix;
        const userMessage = {
            id: Date.now(),
            role: 'user',
            content: finalContent,
            collapsed: finalContent.length > USER_COLLAPSE_THRESHOLD // 自动折叠超长指令
        };

        // 折叠之前的所有 assistant 消息
        const updatedMessages = messages.map(msg =>
            msg.role === 'assistant' ? { ...msg, collapsed: true } : msg
        ).concat(userMessage);

        setMessages(updatedMessages);
        setInputValue('');

        // 立即保存用户消息
        saveChat(chatId, updatedMessages, spacetime, '', summaryContent);

        // [新增] 保存指令历史
        // 获取当前对话标题
        const currentChatObj = chatIndex.find(c => c.id === chatId);
        const chatTitle = currentChatObj ? currentChatObj.preview : '未命名对话';
        const newHistory = saveInstructionToHistory(chatId, chatTitle, inputValue.trim());
        setInsHistory([...newHistory]);

        // 启动后台生成
        const ai2Config = getAI2Config();

        // [纯总结模式] 不再发送历史消息，完全依赖 summaryContent
        const previousStory = '';

        // const recentMessages = updatedMessages.slice(-20);
        // const previousStory = recentMessages
        //     .filter(m => m.role === 'assistant')
        //     .map(m => m.content)
        //     .join('\n\n');
        const currentSpacetimeInfo = `当前时空：${spacetime.date} ${spacetime.time}，地点：${spacetime.location}，${spacetime.chapter}`;

        // 构建 presetPrompts
        const prompts = [
            // 1. 总结模块 (规则) - 放在最前，优先级最高
            {
                role: 'system',
                content: SUMMARY_RULES
            }];

        // 如果是开局（无历史消息），注入"避免重复开局"提示
        if (messages.length === 0) {
            const avoidancePrompt = buildOpeningAvoidancePrompt(10);
            if (avoidancePrompt) {
                prompts.push({
                    role: 'system',
                    content: avoidancePrompt
                });
                console.log('%c🎭 [开局模式] 已注入开局避免提示！', 'color: #ff6b6b; font-size: 14px; font-weight: bold');
                console.log('%c=== 避免重复开局 Prompt 内容 ===', 'color: #ffd93d; font-size: 12px');
                console.log(avoidancePrompt);
                console.log('%c================================', 'color: #ffd93d; font-size: 12px');
            } else {
                console.log('%c🎭 [开局模式] 无开局历史，跳过避免提示', 'color: #888');
            }
        }

        // 构建包含前情提要的用户输入
        // 算出当前是第几轮（每2条消息是一轮：User+AI）
        const currentTurn = Math.floor(messages.length / 2) + 1;

        // [核心逻辑] 只发送总结作为上下文，多次强调轮次，防止AI以为是第一次
        const contextInput = `
╔══════════════════════════════════════════════════════════════╗
║  ⚠️ 重要提示：这是第 ${currentTurn} 轮剧情生成，不是第一次！  ║
║  你必须基于下方的【累积总结】继续创作，严禁从头开始！          ║
╚══════════════════════════════════════════════════════════════╝

【当前轮次】第 ${currentTurn} 轮 ${currentTurn === 1 ? '（开局）' : `（已经进行了 ${currentTurn - 1} 轮剧情）`}

【累积总结（这是前 ${currentTurn - 1} 轮剧情的状态快照，你必须基于此继续）】
${(() => {
                // 移除总结中的任务选项部分，不发送给AI
                const taskOptionsIndex = summaryContent.indexOf('# 🎯 下一步选项');
                return taskOptionsIndex !== -1
                    ? summaryContent.slice(0, taskOptionsIndex).trim()
                    : summaryContent;
            })()}

════════════════════════════════════════════════════════════════

【第 ${currentTurn} 轮用户指令】
${userMessage.content}

════════════════════════════════════════════════════════════════
⚠️ 再次提醒：你正在续写第 ${currentTurn} 轮剧情，上方的总结是前情回顾，请直接续写，不要重复开头！

🎯 **【必须输出任务选项】**
在本轮剧情结束后，你**必须**在末尾输出3个下一步任务选项！
格式：# 🎯 下一步选项 + 三个 ## 【任务A/B/C：标题】+ 表格
不输出任务选项 = 任务失败！
`;

        startTheaterGeneration(chatId, {
            model: ai2Config.model,
            userInput: contextInput,
            previousStory: previousStory,
            presetPrompts: prompts,
            useStream: streamMode
        });

    }, [inputValue, isGenerating, messages, currentChatId, chatIndex, spacetime, startTheaterGeneration, freeWillMode, summaryContent, streamMode]);

    // 键盘事件：Enter 发送，Shift+Enter 换行
    const handleKeyDown = useCallback((e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
        // Shift+Enter 默认行为就是换行，不需要处理
    }, [handleSend]);

    // 切换折叠状态
    const toggleCollapse = useCallback((id) => {
        setMessages(prev => prev.map(msg =>
            msg.id === id ? { ...msg, collapsed: !msg.collapsed } : msg
        ));
    }, []);



    // 渲染消息
    const renderMessage = (msg, index) => {
        const isUser = msg.role === 'user';
        const isLast = index === messages.length - 1 && msg.role === 'assistant';
        const USER_COLLAPSE_THRESHOLD = 100;
        const USER_TRUNCATE_LENGTH = 40; // 折叠后只显示40字
        const shouldCollapse = isUser && msg.content.length > USER_COLLAPSE_THRESHOLD;

        return (
            <div
                key={msg.id}
                className={`story-message ${msg.role} ${msg.collapsed ? 'collapsed' : ''}`}
                ref={isLast ? lastMessageRef : null}
            >
                {/* User 消息的折叠按钮（与 Assistant 对齐） */}
                {isUser && (
                    <div className="message-actions">
                        <button
                            className="collapse-toggle"
                            onClick={() => toggleCollapse(msg.id)}
                            title={msg.collapsed ? '展开指令' : '折叠指令'}
                        >
                            {msg.collapsed ? '▶' : '▼'}
                        </button>
                        <button
                            className="delete-btn"
                            onClick={() => handleDelete(msg.id)}
                            title="删除此指令"
                        >
                            🗑️
                        </button>
                        <div className="word-count-badge" title="指令字数">
                            {msg.content.length}字
                        </div>
                    </div>
                )}
                {/* Assistant 消息的操作栏 */}
                {!isUser && (
                    <div className="message-actions">
                        <button
                            className="collapse-toggle"
                            onClick={() => toggleCollapse(msg.id)}
                            title={msg.collapsed ? '展开' : '折叠'}
                        >
                            {msg.collapsed ? '▶' : '▼'}
                        </button>
                        <button
                            className="delete-btn"
                            onClick={() => handleDelete(msg.id)}
                            title="删除此回复"
                        >
                            🗑️
                        </button>
                        <div className="word-count-badge" title="字符数统计">
                            {msg.content.length}字
                        </div>
                        {/* 查看历史状态按钮 */}
                        <button
                            className={`history-status-btn ${viewingMessageId === msg.id ? 'active' : ''}`}
                            onClick={() => setViewingMessageId(viewingMessageId === msg.id ? null : msg.id)}
                            title={viewingMessageId === msg.id ? "返回最新状态" : "查看此时的角色状态"}
                            style={{
                                marginLeft: '8px',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                opacity: viewingMessageId === msg.id ? 1 : 0.6,
                                fontSize: '1.1em',
                                transition: 'all 0.2s',
                                filter: viewingMessageId === msg.id ? 'none' : 'grayscale(1)'
                            }}
                        >
                            {viewingMessageId === msg.id ? '🔙' : '👁️'}
                        </button>
                    </div>
                )}
                <div className="message-content">
                    {isUser ? (
                        // 用户指令：支持折叠
                        shouldCollapse && msg.collapsed ? (
                            <div className="user-input-display collapsed-user" onClick={() => toggleCollapse(msg.id)}>
                                📝 {msg.content.slice(0, USER_TRUNCATE_LENGTH)}...
                            </div>
                        ) : (
                            <div className="user-input-display">📝 {msg.content}</div>
                        )
                    ) : (
                        msg.collapsed ? (
                            <div className="collapsed-preview" onClick={() => toggleCollapse(msg.id)}>
                                {msg.content.slice(0, 100)}...
                            </div>
                        ) : (
                            <>
                                <div className="story-text">
                                    {msg.content
                                        .replace(/^#+\s+.*$/gm, '')
                                        .replace(/^(?:[A-Z]\d+(?:\/[A-Z]\d+)?\s*\[.*?\]|Segment\s*\d+|【.*?】|Phase\s*\d+).*?[：:]\s*/gim, '')
                                        .replace(/[（(][A-Z]\d+(?:\/[A-Z]\d+)?[)）]/g, '')
                                        .replace(/[^。！？\n]*——不对[^。！？\n]*[。！？\n]?/g, '')
                                        .replace(/<\/?Segment_\d+_[^>]+>/gi, '')
                                    }
                                </div>

                            </>
                        )
                    )}
                </div>
            </div>
        );
    };

    // 获取当前对话在索引中的位置
    const currentIdx = chatIndex.findIndex(c => c.id === currentChatId);
    const hasPrev = currentIdx > 0;
    const hasNext = currentIdx < chatIndex.length - 1 && currentIdx >= 0;

    // 护眼模式状态
    const [isEyeCare, setIsEyeCare] = useState(true);

    // 侧边栏状态
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [sidebarTab, setSidebarTab] = useState('chats'); // 'chats' | 'trash' | 'openings'
    const [openingHistory, setOpeningHistory] = useState(() => getOpeningHistory());
    const [trashedChats, setTrashedChats] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('theater-trash') || '[]');
        } catch { return []; }
    });

    // --- 指令历史面板状态 ---
    const [showInsPanel, setShowInsPanel] = useState(false);
    const [insHistory, setInsHistory] = useState([]);

    // 加载指令历史
    useEffect(() => {
        setInsHistory(getInstructionHistory());
    }, []);

    // 切换折叠
    const handleToggleInsGroup = (chatId) => {
        const newHistory = toggleGroupCollapseInHistory(chatId);
        setInsHistory([...newHistory]); // 确保 React 感知变化
    };

    // 删除指令
    const handleDeleteIns = (chatId, insId, e) => {
        e.stopPropagation();
        if (!window.confirm('删除此指令记录？')) return;
        const newHistory = deleteInstructionFromHistory(chatId, insId);
        setInsHistory([...newHistory]);
    };

    // 复用指令
    const handleUseIns = (content) => {
        setInputValue(content);
        // 如果想要自动关闭面板可以 setShowInsPanel(false);
    };

    // 编辑指令 (简单 prompt 实现，复杂可改 UI)
    const handleEditIns = (chatId, insId, oldContent, e) => {
        e.stopPropagation();
        const newContent = prompt('修改指令内容：', oldContent);
        if (newContent !== null && newContent.trim() !== '') {
            const newHistory = updateInstructionInHistory(chatId, insId, newContent);
            setInsHistory([...newHistory]);
        }
    };

    // 删除整个对话组（指令库）
    const handleDeleteInsGroup = (chatId, e) => {
        e.stopPropagation();
        if (!window.confirm('删除这个对话的所有指令记录？')) return;
        const newHistory = deleteGroupFromHistory(chatId);
        setInsHistory([...newHistory]);
    };

    // 删除对话到回收站
    const handleTrashChat = useCallback((chatId) => {
        if (!window.confirm('确定要删除这个剧本吗？')) return;

        const chat = loadChat(chatId);
        if (chat) {
            const newTrashed = [...trashedChats, { ...chat, trashedAt: new Date().toISOString() }];
            setTrashedChats(newTrashed);
            localStorage.setItem('theater-trash', JSON.stringify(newTrashed));
        }

        // 从索引中移除
        const newIndex = chatIndex.filter(c => c.id !== chatId);
        setChatIndex(newIndex);
        saveChatIndex(newIndex);
        deleteChat(chatId);

        // 如果删除的是当前对话，切换到其他对话
        if (chatId === currentChatId) {
            if (newIndex.length > 0) {
                switchChat(newIndex[0].id);
            } else {
                setCurrentChatIdState(null);
                setCurrentChatId(null);
                setMessages([]);
            }
        }
    }, [chatIndex, currentChatId, trashedChats, switchChat]);

    // 从回收站恢复
    const handleRestoreChat = useCallback((chatId) => {
        const chat = trashedChats.find(c => c.id === chatId);
        if (!chat) return;

        // 从回收站移除
        const newTrashed = trashedChats.filter(c => c.id !== chatId);
        setTrashedChats(newTrashed);
        localStorage.setItem('theater-trash', JSON.stringify(newTrashed));

        // 恢复到索引
        const restoredMeta = {
            id: chat.id,
            createdAt: chat.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            preview: chat.messages?.[0]?.content?.slice(0, 30) + '...' || '已恢复'
        };
        const newIndex = [restoredMeta, ...chatIndex];
        setChatIndex(newIndex);
        saveChatIndex(newIndex);

        // 保存对话内容
        saveChat(chat.id, chat.messages || [], chat.spacetime, chat.inputValue, chat.summary);
    }, [chatIndex, trashedChats]);

    // 永久删除
    const handlePermanentDelete = useCallback((chatId) => {
        if (!window.confirm('永久删除后无法恢复，确定吗？')) return;
        const newTrashed = trashedChats.filter(c => c.id !== chatId);
        setTrashedChats(newTrashed);
        localStorage.setItem('theater-trash', JSON.stringify(newTrashed));
    }, [trashedChats]);

    // 清空回收站
    const handleEmptyTrash = useCallback(() => {
        if (!window.confirm('确定要清空回收站吗？')) return;
        setTrashedChats([]);
        localStorage.setItem('theater-trash', '[]');
    }, []);



    // 日常切片指令
    const handleDaily = useCallback(() => {
        setInputValue(DAILY_COMMAND);
    }, []);

    return (
        <div className={`theater-mode ${isEyeCare ? 'eye-care-mode' : ''}`}>

            {/* 故事档案侧边栏 */}
            <div className={`story-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
                {/* 侧边栏头部 */}
                <div className="sidebar-header">
                    <span className="sidebar-title">📚 故事档案</span>
                    <button
                        className="sidebar-toggle"
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                        title={sidebarCollapsed ? '展开' : '收起'}
                    >
                        {sidebarCollapsed ? '▶' : '◀'}
                    </button>
                </div>

                {!sidebarCollapsed && (
                    <>
                        {/* 新建按钮 */}
                        <button className="sidebar-new-btn" onClick={handleNewChat}>
                            ➕ 新建剧本
                        </button>

                        {/* 标签切换 */}
                        <div className="sidebar-tabs">
                            <button
                                className={`sidebar-tab ${sidebarTab === 'chats' ? 'active' : ''}`}
                                onClick={() => setSidebarTab('chats')}
                            >
                                📄 ({chatIndex.length})
                            </button>
                            <button
                                className={`sidebar-tab ${sidebarTab === 'trash' ? 'active' : ''}`}
                                onClick={() => setSidebarTab('trash')}
                            >
                                🗑️ ({trashedChats.length})
                            </button>
                            <button
                                className={`sidebar-tab ${sidebarTab === 'openings' ? 'active' : ''}`}
                                onClick={() => {
                                    setSidebarTab('openings');
                                    setOpeningHistory(getOpeningHistory()); // 刷新
                                }}
                            >
                                📋 ({openingHistory.length})
                            </button>
                        </div>

                        {/* 列表区域 */}
                        <div className="sidebar-list">
                            {sidebarTab === 'chats' && (
                                /* 剧本列表 */
                                chatIndex.length === 0 ? (
                                    <div className="sidebar-empty">暂无剧本</div>
                                ) : (
                                    chatIndex.map(chat => (
                                        <div
                                            key={chat.id}
                                            className={`sidebar-item ${chat.id === currentChatId ? 'active' : ''}`}
                                            onClick={() => switchChat(chat.id)}
                                        >
                                            <div className="item-content">
                                                <div className="item-title">
                                                    {chat.preview || '未命名剧本'}
                                                </div>
                                                <div className="item-meta">
                                                    {new Date(chat.updatedAt).toLocaleDateString()}
                                                </div>
                                            </div>
                                            <button
                                                className="item-delete"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleTrashChat(chat.id);
                                                }}
                                                title="删除"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    ))
                                )
                            )}

                            {sidebarTab === 'trash' && (
                                /* 回收站列表 */
                                <>
                                    {trashedChats.length === 0 ? (
                                        <div className="sidebar-empty">回收站为空</div>
                                    ) : (
                                        <>
                                            {trashedChats.map(chat => (
                                                <div key={chat.id} className="sidebar-item trashed">
                                                    <div className="item-content">
                                                        <div className="item-title">
                                                            {chat.messages?.[0]?.content?.slice(0, 20) || '已删除'}...
                                                        </div>
                                                        <div className="item-meta">
                                                            删除于 {new Date(chat.trashedAt).toLocaleDateString()}
                                                        </div>
                                                    </div>
                                                    <div className="item-actions">
                                                        <button
                                                            className="item-restore"
                                                            onClick={() => handleRestoreChat(chat.id)}
                                                            title="恢复"
                                                        >
                                                            ↩️
                                                        </button>
                                                        <button
                                                            className="item-delete"
                                                            onClick={() => handlePermanentDelete(chat.id)}
                                                            title="永久删除"
                                                        >
                                                            ❌
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                            <button
                                                className="trash-empty-btn"
                                                onClick={handleEmptyTrash}
                                            >
                                                🗑️ 清空回收站
                                            </button>
                                        </>
                                    )}
                                </>
                            )}

                            {sidebarTab === 'openings' && (
                                /* 开局历史列表 */
                                <>
                                    <button
                                        className="sidebar-new-btn"
                                        style={{ marginBottom: '10px', width: '100%' }}
                                        onClick={() => {
                                            generateOpeningHistory();
                                            setOpeningHistory(getOpeningHistory());
                                        }}
                                    >
                                        🔍 重新扫描
                                    </button>
                                    {openingHistory.length === 0 ? (
                                        <div className="sidebar-empty">暂无开局历史，点击上方按钮扫描</div>
                                    ) : (
                                        openingHistory.map((item, i) => (
                                            <div key={i} className="sidebar-item opening-item">
                                                <div className="item-content">
                                                    <div className="item-title" style={{ fontSize: '11px', color: '#aaa' }}>
                                                        指令: {item.userInstruction?.slice(0, 30) || '(无)'}...
                                                    </div>
                                                    <div className="item-meta" style={{
                                                        fontSize: '12px',
                                                        color: '#ccc',
                                                        whiteSpace: 'pre-wrap',
                                                        maxHeight: '80px',
                                                        overflow: 'auto'
                                                    }}>
                                                        {item.openingPreview?.slice(0, 150) || '(无开局内容)'}...
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* 中央舞台 */}
            <div className="center-stage">

                {/* 指令历史开关 & 面板 (Top-Left) */}
                <div className="ins-history-container">
                    <button
                        className={`ins-history-toggle ${showInsPanel ? 'active' : ''}`}
                        onClick={() => setShowInsPanel(!showInsPanel)}
                        title="📝 指令库"
                    >
                        📝 指令库
                    </button>

                    {showInsPanel && (
                        <div className="ins-history-panel">
                            <div className="ins-panel-header">
                                <span>📜 历史指令 ({insHistory.length} 组)</span>
                                <button className="close-panel-btn" onClick={() => setShowInsPanel(false)}>×</button>
                            </div>
                            <div className="ins-panel-content">
                                {insHistory.length === 0 ? (
                                    <div className="ins-empty">暂无发送记录</div>
                                ) : (
                                    insHistory.map(group => (
                                        <div key={group.chatId} className="ins-group">
                                            <div
                                                className="ins-group-header"
                                                onClick={() => handleToggleInsGroup(group.chatId)}
                                            >
                                                <span className="group-toggle-icon">{group.isCollapsed ? '▶' : '▼'}</span>
                                                <span className="group-title" title={group.chatTitle}>
                                                    {group.chatTitle.slice(0, 15)}...
                                                </span>
                                                <span className="group-count">({group.instructions.length})</span>
                                                <button
                                                    className="group-delete-btn"
                                                    onClick={(e) => handleDeleteInsGroup(group.chatId, e)}
                                                    title="删除此对话的所有指令"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                            {!group.isCollapsed && (
                                                <div className="ins-list">
                                                    {group.instructions.map(ins => (
                                                        <div key={ins.id} className="ins-item" onClick={() => handleUseIns(ins.content)}>
                                                            <div className="ins-item-text">{ins.content}</div>
                                                            <div className="ins-item-actions">
                                                                <button onClick={(e) => handleEditIns(group.chatId, ins.id, ins.content, e)}>✏️</button>
                                                                <button onClick={(e) => handleDeleteIns(group.chatId, ins.id, e)}>🗑️</button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* 时空信息条 */}
                <div className="spacetime-bar">
                    <span className="spacetime-item spacetime-date">
                        📅 {spacetime.date} {spacetime.time}
                    </span>
                    <span className="spacetime-divider">|</span>
                    <span className="spacetime-item spacetime-location">
                        📍 {spacetime.location}
                    </span>
                    <span className="spacetime-divider">|</span>
                    <span className="spacetime-item spacetime-chapter">
                        ⏳ {spacetime.cost || '消耗: --'}
                    </span>
                    <span className="spacetime-divider">|</span>
                    <span className="spacetime-item spacetime-section" style={{ color: '#c4e8e6' }}>
                        🏁 结束：{spacetime.endTime || '--'}
                    </span>
                </div>
                {/* 正文区 */}
                <div className="content-area" ref={contentRef}>
                    {messages.length === 0 && (
                        <div className="empty-state">
                            <div className="empty-icon">✍️</div>
                            <div className="empty-text">输入指令开始写作</div>
                            <div className="empty-hint">Enter 发送 | Shift+Enter 换行</div>
                        </div>
                    )}

                    {messages.map((msg, index) => renderMessage(msg, index))}

                    {/* 流式生成中：实时显示内容 */}
                    {isGenerating && (
                        <div className="story-message assistant streaming">
                            <div className="message-actions">
                                <div className="word-count-badge streaming" title="正在生成...">
                                    ⏳ {(() => {
                                        // 实时计算纯净字数（去除思考过程）
                                        const clean = theaterStreamingContent
                                            .replace(/<think>[\s\S]*?(<\/think>|$)/gi, '')
                                            .replace(/<inner_flow>[\s\S]*?(<\/inner_flow>|$)/gi, '')
                                            .replace(/<a\\bntml:thinking>[\s\S]*?(<\/a\\bntml:thinking>|$)/gi, '');
                                        return clean.length;
                                    })()}字
                                </div>
                            </div>
                            <div className="message-content">
                                {(() => {
                                    // 实时清洗显示逻辑
                                    // 优先处理最外层的包裹标签 <inner_flow>，因为它可能包含 <think>
                                    // 使用循环替换以处理嵌套情况（虽然通常 LLM 输出扁平，但防万一）

                                    let displayContent = theaterStreamingContent;

                                    // 1. 移除成对的 <inner_flow> 和 <think> (含内容)
                                    // 注意：这里先处理 inner_flow，希望能一次性把包裹的内容都去掉
                                    displayContent = displayContent
                                        .replace(/<inner_flow>[\s\S]*?<\/inner_flow>(\n)*/gi, '')
                                        .replace(/<think>[\s\S]*?<\/think>(\n)*/gi, '')
                                        .replace(/<a\\bntml:thinking>[\s\S]*?<\/a\\bntml:thinking>(\n)*/gi, '');

                                    // 2. 检测是否还残留未闭合的标签（即正在生成中）
                                    // 既然是未闭合，直接把标签及其后的所有内容截断，不显示
                                    const hasUnclosedInnerFlow = /<inner_flow>[\s\S]*/i.test(displayContent);
                                    const hasUnclosedThink = /<think>[\s\S]*/i.test(displayContent);
                                    const hasUnclosedAbntml = /<a\\bntml:thinking>[\s\S]*/i.test(displayContent);

                                    if (hasUnclosedInnerFlow) {
                                        displayContent = displayContent.replace(/<inner_flow>[\s\S]*/gi, '');
                                    } else if (hasUnclosedThink) {
                                        displayContent = displayContent.replace(/<think>[\s\S]*/gi, '');
                                    } else if (hasUnclosedAbntml) {
                                        displayContent = displayContent.replace(/<a\\bntml:thinking>[\s\S]*/gi, '');
                                    }

                                    // 3. 清洗元数据前缀 (支持 Markdown 格式，如 **Segment 0:**，以及 [Segment 5: ...])
                                    // 必须使用捕捉组 (^|\n) 才能配合 $1 保留换行符
                                    displayContent = displayContent
                                        .replace(/(^|\n)[*_~]*\[?\s*(?:Segment|Phase|Chapter|Section|Part)\s*\d+[^\n]*?[:：]?\s*\]?[*_~]*/gi, '$1')
                                        .replace(/(^|\n)[*_~]*\s*(?:[A-Z]\d+(?:\/[A-Z]\d+)?\s*\[.*?\]|【.*?】)[^\n]*?[:：]\s*[*_~]*/gi, '$1')
                                        .replace(/[^。！？\n]*——不对[^。！？\n]*[。！？\n]?/g, '');

                                    // 计算 isThinking 状态，供给后续 else if 使用
                                    const isThinking = hasUnclosedInnerFlow || hasUnclosedThink || hasUnclosedAbntml;

                                    if (displayContent.trim()) {
                                        return (
                                            <div className="story-text streaming-text">
                                                {displayContent}
                                                <span className="streaming-cursor">▌</span>
                                            </div>
                                        );
                                    } else if (isThinking || theaterStreamingContent.trim().length > 0) {
                                        // 内容还在思考块中，或者刚开始生成
                                        return (
                                            <div className="generating-text">
                                                🧠 AI 正在深度思考剧情...
                                                {/* 调试用：显示原始数据长度 */}
                                                <div style={{ fontSize: '10px', marginTop: '5px', opacity: 0.5 }}>
                                                    (已接收 {theaterStreamingContent.length} 字符原始数据)
                                                </div>
                                            </div>
                                        );
                                    } else {
                                        return (
                                            <div className="generating-text">
                                                ⏳ AI 正在构思中...
                                            </div>
                                        );
                                    }
                                })()}
                            </div>
                        </div>
                    )}
                </div>

                {/* 滚动到底部悬浮按钮 */}
                {showScrollBtn && (
                    <button
                        className="scroll-to-bottom-btn"
                        onClick={scrollToBottom}
                        title="回到底部"
                    >
                        ↓
                    </button>
                )}

                {/* 底部交互区 */}
                <div className="input-bar" style={{ height: `${sizes.inputBarHeight}px` }}>
                    {/* 左侧按钮 */}
                    <div className="input-bar-left">
                        <button
                            className="bar-btn save-btn"
                            onClick={handleSave}
                            title="保存"
                        >
                            💾
                        </button>
                        {/* 护眼模式开关 */}
                        <button
                            className={`bar-btn eye-care-btn ${isEyeCare ? 'active' : ''}`}
                            onClick={() => setIsEyeCare(!isEyeCare)}
                            title={isEyeCare ? "关闭护眼模式" : "开启护眼模式"}
                        >
                            {isEyeCare ? '🌿' : '👁️'}
                        </button>
                        {/* 日常切片按钮 */}
                        <button
                            className="bar-btn daily-btn"
                            onClick={handleDaily}
                            title="生成日常生活切片"
                            style={{ fontSize: '1.2em', marginLeft: '5px' }}
                        >
                            ☕
                        </button>
                        {/* 任务选项按钮 */}
                        <button
                            className={`bar-btn task-btn ${showTaskPanel ? 'active' : ''}`}
                            onClick={() => setShowTaskPanel(!showTaskPanel)}
                            title="查看三选一任务选项"
                            style={{ fontSize: '1.2em', marginLeft: '5px' }}
                        >
                            🎯
                        </button>
                        {chatIndex.length > 0 && (
                            <span className="chat-indicator">
                                {currentIdx + 1}/{chatIndex.length}
                            </span>
                        )}
                    </div>

                    {/* 输入框 */}
                    <textarea
                        className="story-input"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="输入续写指令... (Enter 发送, Shift+Enter 换行)"
                        disabled={isGenerating}
                    />

                    {/* 角色自决开关 */}
                    <label
                        className="free-will-toggle"
                        title="开启后，角色可根据驯化等级自由决定是否服从命令"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 8px',
                            backgroundColor: freeWillMode ? 'rgba(88, 101, 242, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                            border: `1px solid ${freeWillMode ? '#5865F2' : 'rgba(255,255,255,0.1)'}`,
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            color: freeWillMode ? '#fff' : '#888',
                            userSelect: 'none',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        <input
                            type="checkbox"
                            checked={freeWillMode}
                            onChange={(e) => setFreeWillMode(e.target.checked)}
                            style={{ display: 'none' }}
                        />
                        <span style={{ fontSize: '14px' }}>{freeWillMode ? '🎭' : '⛓️'}</span>
                        <span>角色自决</span>
                    </label>

                    {/* 流式/非流式切换 */}
                    <label
                        className="stream-mode-toggle"
                        title={streamMode ? "流式输出：实时显示生成内容" : "非流式输出：等待完整响应后显示"}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 8px',
                            backgroundColor: streamMode ? 'rgba(46, 204, 113, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                            border: `1px solid ${streamMode ? '#2ecc71' : 'rgba(255,255,255,0.1)'}`,
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            color: streamMode ? '#fff' : '#888',
                            userSelect: 'none',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        <input
                            type="checkbox"
                            checked={streamMode}
                            onChange={(e) => setStreamMode(e.target.checked)}
                            style={{ display: 'none' }}
                        />
                        <span style={{ fontSize: '14px' }}>{streamMode ? '🌊' : '📦'}</span>
                        <span>{streamMode ? '流式' : '整包'}</span>
                    </label>

                    {/* 右侧发送按钮 */}
                    <button
                        className="bar-btn send-btn"
                        onClick={handleSend}
                        disabled={isGenerating || !inputValue.trim()}
                    >
                        {isGenerating ? '⏳' : '➤'}
                    </button>
                </div>

                {/* 任务选项弹出面板 */}
                {showTaskPanel && (
                    <div className="task-options-panel">
                        <div className="task-panel-header">
                            <span className="task-panel-title">🎯 下一步选项（三选一）</span>
                            <button
                                className="task-panel-close"
                                onClick={() => setShowTaskPanel(false)}
                            >
                                ✕
                            </button>
                        </div>
                        <div className="task-options-list">
                            {taskOptions.map((option, index) => (
                                <div key={option.id} className="task-option-card">
                                    <div className="task-option-header">
                                        <span className="task-option-title">{option.title}</span>
                                        <button
                                            className="task-option-use-btn"
                                            onClick={() => {
                                                setInputValue(formatTaskOptionForSend(option));
                                                setShowTaskPanel(false);
                                            }}
                                            title="使用此选项"
                                        >
                                            ▶ 使用
                                        </button>
                                    </div>
                                    <div className="task-option-details">
                                        <div className="task-detail-row">
                                            <span className="task-detail-label">📍 地点</span>
                                            <textarea
                                                className="task-detail-input"
                                                value={option.location}
                                                onChange={(e) => {
                                                    const newOptions = [...taskOptions];
                                                    newOptions[index] = { ...option, location: e.target.value };
                                                    setTaskOptions(newOptions);
                                                }}
                                                rows={2}
                                            />
                                        </div>
                                        <div className="task-detail-row">
                                            <span className="task-detail-label">👥 角色</span>
                                            <textarea
                                                className="task-detail-input"
                                                value={option.characters}
                                                onChange={(e) => {
                                                    const newOptions = [...taskOptions];
                                                    newOptions[index] = { ...option, characters: e.target.value };
                                                    setTaskOptions(newOptions);
                                                }}
                                                rows={2}
                                            />
                                        </div>
                                        <div className="task-detail-row">
                                            <span className="task-detail-label">📝 内容</span>
                                            <textarea
                                                className="task-detail-textarea"
                                                value={option.content}
                                                onChange={(e) => {
                                                    const newOptions = [...taskOptions];
                                                    newOptions[index] = { ...option, content: e.target.value };
                                                    setTaskOptions(newOptions);
                                                }}
                                                rows={2}
                                            />
                                        </div>
                                        <div className="task-detail-row">
                                            <span className="task-detail-label">🎁 奖励</span>
                                            <textarea
                                                className="task-detail-input"
                                                value={option.reward}
                                                onChange={(e) => {
                                                    const newOptions = [...taskOptions];
                                                    newOptions[index] = { ...option, reward: e.target.value };
                                                    setTaskOptions(newOptions);
                                                }}
                                                rows={2}
                                            />
                                        </div>
                                        <div className="task-detail-row">
                                            <span className="task-detail-label">⚠️ 风险</span>
                                            <textarea
                                                className="task-detail-input"
                                                value={option.risk}
                                                onChange={(e) => {
                                                    const newOptions = [...taskOptions];
                                                    newOptions[index] = { ...option, risk: e.target.value };
                                                    setTaskOptions(newOptions);
                                                }}
                                                rows={2}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* 右侧总结栏 */}
            <div className={`story-sidebar right-sidebar ${rightSidebarCollapsed ? 'collapsed' : ''}`}>
                <div className="sidebar-header">
                    <button
                        className="sidebar-toggle"
                        onClick={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
                        title={rightSidebarCollapsed ? '展开' : '收起'}
                    >
                        {rightSidebarCollapsed ? '◀' : '▶'}
                    </button>
                    {!rightSidebarCollapsed && (
                        <span className="sidebar-title">
                            {rightSidebarPage === 'status' ? '🎭 角色状态' : '📝 完整总结'}
                        </span>
                    )}
                </div>

                {/* 历史查看模式提示条 */}
                {viewingMessageId && !rightSidebarCollapsed && (
                    <div
                        className="history-view-banner"
                        style={{
                            background: '#e67e22',
                            color: 'white',
                            padding: '8px',
                            textAlign: 'center',
                            fontSize: '12px',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}
                        onClick={() => setViewingMessageId(null)}
                        title="点击返回最新状态"
                    >
                        <span>🕰️ 正在查看历史状态</span>
                        <span style={{ fontWeight: 'bold' }}>[返回最新]</span>
                    </div>
                )}

                {!rightSidebarCollapsed && (
                    <div className="summary-container">
                        {/* 角色状态卡片面板 - 仅在 status 页显示 */}
                        {rightSidebarPage === 'status' && (
                            <div className="character-status-panel">
                                {/* 当前任务卡片 */}
                                {characterStatus?.currentTask && (
                                    <div className="current-task-card">
                                        <div className="task-header">
                                            <span className="task-icon">📌</span>
                                            <span className="task-id">{characterStatus.currentTask.id}</span>
                                            <span className="task-status">进行中</span>
                                        </div>
                                        <div className="task-summary">{characterStatus.currentTask.summary}...</div>
                                    </div>
                                )}

                                {/* 角色卡片列表 */}
                                <div className="character-cards">
                                    {characterStatus?.characters?.map((char) => (
                                        <div key={char.name} className="character-card">
                                            <div className="char-avatar">
                                                <img src={char.avatar} alt={char.name} />
                                            </div>
                                            <div className="char-info">
                                                <div className="char-header">
                                                    <span className="char-name">{char.name}</span>
                                                    {characterStatus.currentTask && (
                                                        <span className={`char-task-status status-${char.taskStatus === '✅' ? 'done' : char.taskStatus === '❌' ? 'reject' : char.taskStatus === '⏳' ? 'pending' : 'none'}`}>
                                                            {char.taskStatus}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="char-progress">
                                                    <span className="progress-badge level">{char.level}</span>
                                                    <span className="progress-badge stage">{char.stage}</span>
                                                    <span className="progress-badge phase">P{char.phase}</span>
                                                </div>
                                                <div className="char-attitude" title={char.attitude}>
                                                    {char.attitude}
                                                </div>
                                                <div className="char-breakthrough" title={`突破契机: ${char.breakthrough}`}>
                                                    {char.breakthrough}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 翻页切换 */}
                        {rightSidebarPage === 'status' ? (
                            <button
                                className="view-summary-btn"
                                onClick={() => setRightSidebarPage('summary')}
                            >
                                📝 查看完整总结
                            </button>
                        ) : (
                            <div className="summary-page">
                                <button
                                    className="back-to-status-btn"
                                    onClick={() => setRightSidebarPage('status')}
                                >
                                    ← 返回角色状态
                                </button>
                                <textarea
                                    className="summary-textarea full-page"
                                    value={displayedSummary} // 使用 displayedSummary
                                    onChange={(e) => {
                                        // 只有在查看最新状态时才允许编辑
                                        if (!viewingMessageId) {
                                            setSummaryContent(e.target.value);
                                        }
                                    }}
                                    readOnly={!!viewingMessageId} // 历史模式下只读
                                    placeholder="AI将在此处自动更新状态..."
                                />
                            </div>
                        )}
                    </div>
                )}
            </div>

        </div>
    );
}
