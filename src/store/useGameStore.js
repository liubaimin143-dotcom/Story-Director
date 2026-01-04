import { create } from 'zustand';

export const useGameStore = create((set) => ({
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
        { id: 5, name: '待定', light: '⚪', stress: 0, stage: '未知', clothes: '未知', organs: {}, status: '未知' },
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
}));
