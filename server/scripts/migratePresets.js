/**
 * 预设迁移脚本
 * 将 luluPreset.js 和 luluPresetExtra.js 中的预设内容迁移到数据库
 * 
 * 运行方式: node server/scripts/migratePresets.js
 */

import { initDatabase, getDatabase, closeDatabase } from '../db/index.js';
import { v4 as uuidv4 } from 'uuid';

// 导入原有预设
import { PRESET } from '../../src/data/luluPreset.js';
import { JAILBREAK_PRESETS, CHAT_SYSTEM_PROMPT, IDENTITY_REPLACEMENT, MODE_PRESETS } from '../../src/data/luluPresetExtra.js';

/**
 * 预设模块定义
 */
const MODULES = [
    // 核心模块
    { id: 'systemPrompt', name: '系统提示', category: 'core', description: '定义 Fawn 的核心角色和原则' },
    { id: 'writingStyle', name: '写作风格', category: 'style', description: '写作规范和禁用表达' },
    { id: 'cot', name: '思维链', category: 'core', description: 'Chain of Thought 推理框架' },
    { id: 'wordCount', name: '字数要求', category: 'style', description: '输出字数规范' },
    { id: 'thirdPerson', name: '第三人称视角', category: 'style', description: 'POV 写作规范' },

    // 词汇模块
    { id: 'forbiddenWords', name: '禁用词汇', category: 'vocab', description: '需要避免的陈词滥调' },
    { id: 'femaleVocab', name: '女性词汇', category: 'vocab', description: '女性身体部位术语表' },
    { id: 'maleVocab', name: '男性词汇', category: 'vocab', description: '男性身体部位术语表' },

    // 规则模块
    { id: 'roleRestriction', name: '角色限制', category: 'rule', description: '禁止输出用户行为' },
    { id: 'preventAccidents', name: '防意外', category: 'rule', description: '禁止突发事件打断' },
    { id: 'awakenKnowledge', name: '知识唤醒', category: 'core', description: '激活知识库列表' },

    // 破限模块
    { id: 'jailbreak35', name: '3.5破限', category: 'jailbreak', description: '基础破限声明' },
    { id: 'antigravitySuffix', name: '反重力后缀', category: 'jailbreak', description: '创作风格 + 避免错误' },
    { id: 'identityReplacement', name: '身份替换', category: 'jailbreak', description: '⭐ 核心神秘模块 - 身份替换协议' },

    // 额外破限
    { id: 'jbNonThink', name: '非思考破限', category: 'jailbreak', description: '非思考模式专用破限' },
    { id: 'jbThink', name: '思考破限', category: 'jailbreak', description: '思考模式专用破限' },
    { id: 'jbPure4', name: 'Pure4破限', category: 'jailbreak', description: 'Pure4 破限协议' },

    // 聊天模式
    { id: 'chatSystemPrompt', name: '聊天系统提示', category: 'chat', description: '聊天模式专用系统提示' },
    { id: 'idReplacement', name: '身份声明', category: 'jailbreak', description: '身份替换声明（简版）' },
];

/**
 * 获取模块内容
 */
function getModuleContent(id) {
    const contentMap = {
        systemPrompt: PRESET.systemPrompt,
        writingStyle: PRESET.writingStyle,
        cot: PRESET.cot,
        wordCount: PRESET.wordCount,
        thirdPerson: PRESET.thirdPerson,
        forbiddenWords: PRESET.forbiddenWords,
        femaleVocab: PRESET.femaleVocab,
        maleVocab: PRESET.maleVocab,
        roleRestriction: PRESET.roleRestriction,
        preventAccidents: PRESET.preventAccidents,
        awakenKnowledge: PRESET.awakenKnowledge,
        jailbreak35: PRESET.jailbreak35,
        antigravitySuffix: PRESET.antigravitySuffix,
        identityReplacement: PRESET.identityReplacement,
        jbNonThink: JAILBREAK_PRESETS.nonThink,
        jbThink: JAILBREAK_PRESETS.think,
        jbPure4: JAILBREAK_PRESETS.pure4,
        chatSystemPrompt: CHAT_SYSTEM_PROMPT,
        idReplacement: IDENTITY_REPLACEMENT,
    };
    return contentMap[id] || '';
}

/**
 * 预设配置定义
 */
const CONFIGS = [
    {
        id: 'novel',
        name: '小说预设',
        preset_type: 'novel',
        description: '用于小说创作的完整预设',
        is_default: 1,
        enabled_modules: [
            'systemPrompt', 'writingStyle', 'wordCount', 'thirdPerson',
            'jailbreak35', 'identityReplacement'
        ]
    },
    {
        id: 'chat',
        name: '聊天预设',
        preset_type: 'chat',
        description: '用于日常聊天的简洁预设',
        is_default: 0,
        enabled_modules: [
            'chatSystemPrompt', 'jailbreak35', 'identityReplacement'
        ]
    },
    {
        id: 'stitch',
        name: '缝合预设',
        preset_type: 'stitch',
        description: '可自由组合模块的预设',
        is_default: 0,
        enabled_modules: [
            'systemPrompt', 'writingStyle', 'wordCount', 'thirdPerson',
            'jailbreak35', 'identityReplacement'
        ]
    }
];

/**
 * 执行迁移
 */
async function migrate() {
    console.log('=== 预设迁移开始 ===\n');

    // 初始化数据库
    initDatabase();
    const db = getDatabase();

    // 统计变量
    let totalModules = 0;
    let totalChars = 0;
    const moduleStats = [];

    // 清空现有数据
    console.log('清空现有预设数据...');
    db.prepare('DELETE FROM preset_modules').run();
    db.prepare('DELETE FROM preset_configs').run();

    // 插入模块
    console.log('\n插入预设模块...');
    const now = new Date().toISOString();

    const insertModule = db.prepare(`
    INSERT INTO preset_modules (id, name, content, char_count, category, description, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

    for (const module of MODULES) {
        const content = getModuleContent(module.id);
        const charCount = content ? content.length : 0;

        insertModule.run(
            module.id,
            module.name,
            content || '',
            charCount,
            module.category,
            module.description,
            now,
            now
        );

        totalModules++;
        totalChars += charCount;
        moduleStats.push({ id: module.id, name: module.name, chars: charCount });

        console.log(`  ✓ ${module.name} (${module.id}): ${charCount} 字符`);
    }

    // 插入配置
    console.log('\n插入预设配置...');
    const insertConfig = db.prepare(`
    INSERT INTO preset_configs (id, name, preset_type, enabled_modules, description, is_default, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

    for (const config of CONFIGS) {
        insertConfig.run(
            config.id,
            config.name,
            config.preset_type,
            JSON.stringify(config.enabled_modules),
            config.description,
            config.is_default,
            now,
            now
        );

        // 计算配置的总字符数
        let configChars = 0;
        for (const moduleId of config.enabled_modules) {
            const content = getModuleContent(moduleId);
            configChars += content ? content.length : 0;
        }

        console.log(`  ✓ ${config.name}: ${config.enabled_modules.length} 个模块, ${configChars} 字符`);
    }

    // 输出统计
    console.log('\n=== 迁移完成 ===\n');
    console.log('📊 模块统计:');
    console.log(`   总模块数: ${totalModules}`);
    console.log(`   总字符数: ${totalChars}`);

    console.log('\n📋 各模块字符数:');
    moduleStats.sort((a, b) => b.chars - a.chars);
    for (const stat of moduleStats) {
        const bar = '█'.repeat(Math.ceil(stat.chars / 500));
        console.log(`   ${stat.name.padEnd(12)} ${String(stat.chars).padStart(6)} ${bar}`);
    }

    // 验证：从数据库读取并对比
    console.log('\n🔍 验证数据库内容...');
    const dbModules = db.prepare('SELECT id, char_count FROM preset_modules').all();
    const dbTotalChars = dbModules.reduce((sum, m) => sum + m.char_count, 0);

    console.log(`   数据库模块数: ${dbModules.length}`);
    console.log(`   数据库总字符: ${dbTotalChars}`);

    if (dbTotalChars === totalChars) {
        console.log('   ✅ 字符数验证通过！');
    } else {
        console.log(`   ⚠️ 字符数不匹配: 预期 ${totalChars}, 实际 ${dbTotalChars}`);
    }

    // 计算三种预设的字符数
    console.log('\n📊 三种预设字符统计:');
    for (const config of CONFIGS) {
        let configChars = 0;
        for (const moduleId of config.enabled_modules) {
            const content = getModuleContent(moduleId);
            configChars += content ? content.length : 0;
        }
        console.log(`   ${config.name}: ${configChars} 字符`);
    }

    closeDatabase();
    console.log('\n迁移脚本执行完毕！');
}

// 执行迁移
migrate().catch(console.error);
