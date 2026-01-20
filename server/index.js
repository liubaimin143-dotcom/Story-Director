/**
 * My Story - 统一服务器入口
 * 整合状态存储和预设存储 API
 */

import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// ============================================
// 中间件配置
// ============================================
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// ============================================
// 数据库初始化（懒加载，避免依赖未安装时报错）
// ============================================
let dbModule = null;
let dbInitialized = false;

async function ensureDatabase() {
    if (dbInitialized) return true;

    try {
        dbModule = await import('./db/index.js');
        dbModule.initDatabase();
        dbInitialized = true;
        console.log('[Server] 数据库初始化成功');
        return true;
    } catch (error) {
        console.warn('[Server] 数据库模块未就绪:', error.message);
        console.warn('[Server] 请运行: npm install better-sqlite3 uuid');
        return false;
    }
}

// ============================================
// 路由注册（懒加载）
// ============================================
async function registerRoutes() {
    const dbReady = await ensureDatabase();

    if (dbReady) {
        try {
            // 动态导入路由模块
            const { default: projectsRouter } = await import('./routes/projects.js');
            const { default: statesRouter } = await import('./routes/states.js');
            const { default: influenceRouter } = await import('./routes/influence.js');
            const { default: eventsRouter } = await import('./routes/events.js');
            const { default: chaptersRouter } = await import('./routes/chapters.js');
            const { default: judgeRouter } = await import('./routes/judge.js');
            const { default: presetsRouter } = await import('./routes/presets.js');

            // 注册状态存储 API 路由
            app.use('/api/projects', projectsRouter);
            app.use('/api/projects/:id/states', statesRouter);
            app.use('/api/projects/:id/influence', influenceRouter);
            app.use('/api/projects/:id/events', eventsRouter);
            app.use('/api/projects/:id/chapters', chaptersRouter);
            app.use('/api/projects/:id/judge', judgeRouter);

            // 注册预设存储 API 路由
            app.use('/api/presets', presetsRouter);

            console.log('[Server] 状态存储 API 路由已注册');
            console.log('[Server] 预设存储 API 路由已注册');
        } catch (error) {
            console.error('[Server] 路由注册失败:', error.message);
        }
    }
}

// ============================================
// 项目文档 API
// ============================================
const PROJECT_ROOT = 'E:\\APP\\Novel';

app.get('/api/health', async (req, res) => {
    const dbReady = await ensureDatabase();
    res.json({
        status: 'ok',
        databaseReady: dbReady,
        features: {
            stateStorage: dbReady,
            presetStorage: dbReady
        }
    });
});

app.get('/api/project-docs', async (req, res) => {
    const DOCS_TO_LOAD = [
        { name: '全局设计方案', path: '项目设计集\\全局设计方案.md' },
        { name: '内容范围确定', path: '角色卡\\野性与服从\\野性与服从内容范围确定.md' },
        { name: '角色设计', path: '角色卡\\野性与服从\\角色设计（性奴化）.md' }
    ];
    try {
        const docContents = await Promise.all(DOCS_TO_LOAD.map(async (doc) => {
            const filePath = path.join(PROJECT_ROOT, doc.path);
            try {
                const content = await fs.readFile(filePath, 'utf-8');
                return `\n\n=== 文档: ${doc.name} ===\n${content}\n=== 文档结束 ===\n`;
            } catch (err) {
                console.warn(`Failed to load doc: ${doc.path}`, err.message);
                return `\n[System Warning: Failed to load document ${doc.name}]\n`;
            }
        }));
        const fullContext = docContents.join('\n');
        res.json({ success: true, data: fullContext, scannedAt: new Date().toISOString() });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// ============================================
// 启动服务器
// ============================================
async function startServer() {
    // 注册路由
    await registerRoutes();

    app.listen(PORT, () => {
        console.log(`🎬 My Story 服务器运行在 http://localhost:${PORT}`);
        console.log(`📊 API 端点:`);
        console.log(`   - GET  /api/health - 健康检查`);
        console.log(`   - GET  /api/presets/modules - 预设模块`);
        console.log(`   - GET  /api/presets/configs - 预设配置`);
        console.log(`   - GET  /api/projects - 项目列表`);
        console.log(`   - POST /api/projects - 创建项目`);
        console.log(`   - GET  /api/projects/:id/states - 角色状态`);
    });
}

startServer();
