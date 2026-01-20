import { create } from 'zustand';
import { callAI2Stream, callAI2 } from '../services/aiService';
import { loadChat, saveChat, parseSpacetime, parseSummary, parseSpacetimeFromSummary } from '../utils/theaterUtils';

export const useGameStore = create((set, get) => ({
    // --- 剧场模式数据 ---
    // --- 剧场模式数据 ---
    storyText: '', // 小说正文
    isWriting: false, // AI2 是否正在写作
    setStoryText: (text) => set({ storyText: text }),
    appendStoryText: (chunk) => set((state) => ({ storyText: state.storyText + chunk })),
    setIsWriting: (status) => set({ isWriting: status }),

    // --- 调度模式数据 ---
    messages: [
        { id: 1, sender: 'ai', text: '主人您好，我是您的军师。请告诉我接下来的剧情计划。' }
    ],
    addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
    clearMessages: () => set({ messages: [] }),

    // --- 角色状态 ---
    characters: [
        {
            id: 1,
            name: '李思雨',
            light: '🟢', // 信号灯：🟢 🔴 🟡 ⚪ (未知)
            stress: 0,   // 压力值 0-100
            stage: '平时', // 当前阶段
            clothes: '校服', // 服装状态
            organs: { mouth: '正常', chest: '正常', pussy: '正常', anus: '正常' }, // 器官开发
            status: '正常' // 总体状态描述
        },
        { id: 2, name: '李佳茜', light: '🟢', stress: 0, stage: '平时', clothes: '校服', organs: { mouth: '正常', chest: '正常', pussy: '正常', anus: '正常' }, status: '正常' },
        { id: 3, name: '包鑫敏', light: '🟢', stress: 0, stage: '平时', clothes: '校服', organs: { mouth: '正常', chest: '正常', pussy: '正常', anus: '正常' }, status: '正常' },
        { id: 4, name: '孙艺文', light: '🟢', stress: 0, stage: '平时', clothes: '校服', organs: { mouth: '正常', chest: '正常', pussy: '正常', anus: '正常' }, status: '正常' },
        { id: 5, name: '韦苑栋', light: '🟢', stress: 0, stage: '平时', clothes: '校服', organs: { mouth: '正常', chest: '正常', pussy: '正常', anus: '正常' }, status: '正常' },
    ],
    // 更新角色状态 (支持部分更新)
    updateCharacterStatus: (id, updates) => set((state) => ({
        characters: state.characters.map(c =>
            c.id === id ? { ...c, ...updates } : c
        )
    })),
    // 批量更新角色状态 (用于 AI1 脚本执行)
    batchUpdateCharacters: (updatesArray) => set((state) => ({
        characters: state.characters.map(c => {
            const update = updatesArray.find(u => u.id === c.id || u.name === c.name);
            return update ? { ...c, ...update } : c;
        })
    })),

    // --- 剧场模式后台生成 (持久化) ---
    theaterIsGenerating: false,
    theaterGeneratingChatId: null,
    theaterGenerationTrigger: 0, // 用于通知组件更新的计数器
    theaterStreamingContent: '', // 流式生成中的实时内容

    // 更新流式内容 (供外部调用或内部使用)
    setTheaterStreamingContent: (content) => set({ theaterStreamingContent: content }),

    // 启动后台生成任务 (支持流式和非流式)
    startTheaterGeneration: async (chatId, aiParams) => {
        const useStream = aiParams.useStream !== false; // 默认为流式模式

        set({
            theaterIsGenerating: true,
            theaterGeneratingChatId: chatId,
            theaterStreamingContent: '' // 清空之前的流式内容
        });

        try {
            console.log('🚀 [Store] 开始调用 AI 生成...', useStream ? '(流式)' : '(非流式)');
            console.log('🔧 [Store] AI 参数:', JSON.stringify({
                model: aiParams.model,
                userInputLength: aiParams.userInput?.length,
                previousStoryLength: aiParams.previousStory?.length,
                presetPromptsCount: aiParams.presetPrompts?.length,
                useStream: useStream
            }));

            let fullContent;

            if (useStream) {
                // 流式调用 AI，通过 onChunk 实时更新状态
                fullContent = await callAI2Stream(aiParams, (chunk, accumulated) => {
                    // [DEBUG] 打印原始流式数据
                    if (accumulated.length < 100 || accumulated.length % 500 < 50) {
                        console.log(`📡 [Store Stream] Accumulated Length: ${accumulated.length}, Chunk: "${chunk.slice(0, 30)}..."`);
                    }

                    // [前端展示清洗]：尝试过滤掉顶部的多行时空信息块，只显示正文
                    // 1. 过滤掉顶部的详细信息块 (兼容紧凑单行和多行)
                    let displayContent = accumulated.replace(/^(?:#\s*.*?(?:\s+|\n*))?(?:【(?:当前|结束)?(?:时间|地点|剧情消耗).*?】(?:\s*|))+[-—=]*\s*/, '').trim();

                    // 2. 截断底部的总结模块 (只要检测到总结头，后面全部不要)
                    // 匹配：(任意换行/横线) -> # 📋 -> (任意后续)
                    const summaryMatch = displayContent.match(/[-—=]*\s*# 📋/);
                    if (summaryMatch) {
                        displayContent = displayContent.slice(0, summaryMatch.index).trim();
                    }

                    // 每收到一块数据就更新 Store (展示给用户看的是洗过的)
                    set({ theaterStreamingContent: displayContent || accumulated }); // 如果洗完为空(比如刚开始生成头部)，暂时显示原样或空
                });
            } else {
                // [DEPRECATED] 非流式调用：显示等待提示
                // 注意：非流式模式已不再推荐使用，未来版本可能会移除
                set({ theaterStreamingContent: '⏳ AI 正在生成中，请稍候...' });
                fullContent = await callAI2(aiParams);
            }

            // [DEBUG] 打印完整原始输出
            console.log('📝 [Store] AI 完整原始输出 (fullContent):', fullContent);
            console.log('📝 [Store] fullContent 长度:', fullContent?.length || 0);

            // 如果 fullContent 为空，直接报错
            if (!fullContent || fullContent.trim().length === 0) {
                console.error('❌ [Store] AI 返回了空内容！这可能是 API 调用问题或破甲失败！');
            }

            // 2. 解析总结模块 (通常在文末)
            const { summary, cleanContent: contentWithoutSummary } = parseSummary(fullContent);
            console.log('📊 [Store] parseSummary 结果:', {
                summaryLength: summary?.length || 0,
                contentWithoutSummaryLength: contentWithoutSummary?.length || 0
            });

            // 3. 解析时空信息 (Legacy Clean & New Parse)
            // 先执行旧解析以清理正文头部的旧格式（如果有）
            let { spacetime, cleanContent } = parseSpacetime(contentWithoutSummary);
            console.log('🕐 [Store] parseSpacetime 结果:', {
                spacetime: spacetime,
                cleanContentLength: cleanContent?.length || 0
            });

            // [New] 尝试从总结中提取新的时空信息
            const summarySpacetime = parseSpacetimeFromSummary(summary);
            if (summarySpacetime) {
                // 如果总结里有时空信息，以总结为准
                spacetime = summarySpacetime;
            }

            // 4. 加载最新对话数据 (直接操作 LocalStorage)
            const chat = loadChat(chatId);
            if (chat) {
                const newMessages = chat.messages || [];

                // 5. 构建助手消息
                console.log('💬 [Store] 最终 cleanContent 长度:', cleanContent?.length || 0);
                console.log('💬 [Store] 最终 cleanContent 预览:', cleanContent?.slice(0, 200) || '[空]');

                // [FALLBACK] 如果 cleanContent 为空但 fullContent 不为空，使用 fullContent
                let finalContent = cleanContent;
                if ((!cleanContent || cleanContent.trim().length === 0) && fullContent && fullContent.trim().length > 0) {
                    console.warn('⚠️ [Store] cleanContent 为空，回退到 fullContent！');
                    finalContent = fullContent;
                }

                const assistantMessage = {
                    id: Date.now() + 1,
                    role: 'assistant',
                    content: finalContent, // 此时已去除时空行和总结模块（或回退到原始内容）
                    summary: summary, // 将总结保存为独立字段，用于历史查看
                    collapsed: false
                };

                // 6. 更新并保存
                const nextSpacetime = spacetime || chat.spacetime;
                const nextSummary = summary || chat.summary;
                saveChat(chatId, [...newMessages, assistantMessage], nextSpacetime, chat.inputValue, nextSummary);

                // 7. 更新触发器，清空流式内容
                set((state) => ({
                    theaterGenerationTrigger: state.theaterGenerationTrigger + 1,
                    theaterIsGenerating: false,
                    theaterGeneratingChatId: null,
                    theaterStreamingContent: '' // 生成完毕，清空
                }));
            } else {
                set({ theaterIsGenerating: false, theaterGeneratingChatId: null, theaterStreamingContent: '' });
            }

        } catch (e) {
            console.error('后台生成失败:', e);

            // 🚨 关键修复：尝试保存已接收的流式内容，而不是直接丢弃
            const chat = loadChat(chatId);
            const currentStreamContent = get().theaterStreamingContent;

            if (chat) {
                // 如果流式内容已经有足够长度（比如超过100字），则保存它而不是只记录错误
                if (currentStreamContent && currentStreamContent.trim().length > 100) {
                    console.warn('⚠️ [Store] 网络中断，但已有 ' + currentStreamContent.length + ' 字内容，尝试保存...');

                    // 尝试解析时空和总结（可能不完整，但尽量保存）
                    const { summary, cleanContent: contentWithoutSummary } = parseSummary(currentStreamContent);
                    let { spacetime, cleanContent } = parseSpacetime(contentWithoutSummary || currentStreamContent);
                    const summarySpacetime = parseSpacetimeFromSummary(summary);
                    if (summarySpacetime) spacetime = summarySpacetime;

                    const recoveredMessage = {
                        id: Date.now() + 1,
                        role: 'assistant',
                        content: cleanContent || currentStreamContent,
                        summary: summary,
                        collapsed: false,
                        isRecovered: true // 标记为恢复的内容
                    };

                    const nextSpacetime = spacetime || chat.spacetime;
                    const nextSummary = summary || chat.summary;
                    saveChat(chatId, [...(chat.messages || []), recoveredMessage], nextSpacetime, chat.inputValue, nextSummary);

                    console.log('✅ [Store] 已保存中断前的内容 (' + (cleanContent?.length || currentStreamContent.length) + ' 字)');
                } else {
                    // 内容太短，只记录错误
                    const errorMessage = {
                        id: Date.now() + 1,
                        role: 'assistant',
                        content: `❌ 生成失败: ${e.message}\n\n(如果内容在中途丢失，可能是网络问题。建议使用【整包】模式重试)`,
                        collapsed: false
                    };
                    saveChat(chatId, [...(chat.messages || []), errorMessage], chat.spacetime, chat.inputValue, chat.summary);
                }

                set((state) => ({
                    theaterGenerationTrigger: state.theaterGenerationTrigger + 1,
                    theaterIsGenerating: false,
                    theaterGeneratingChatId: null,
                    theaterStreamingContent: '' // 清空
                }));
            } else {
                set({ theaterIsGenerating: false, theaterGeneratingChatId: null, theaterStreamingContent: '' });
            }
        }
    },
}));
