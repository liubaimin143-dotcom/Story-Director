/**
 * My Story - 预设 API 路由
 * 处理预设模块和配置的 CRUD
 */

import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../db/index.js';

const router = Router();

/**
 * GET /api/presets/modules - 获取所有预设模块
 */
router.get('/modules', (req, res) => {
    try {
        const db = getDatabase();
        const modules = db.prepare(`
      SELECT id, name, content, char_count, category, description, updated_at
      FROM preset_modules
      ORDER BY category, name
    `).all();

        res.json({
            modules,
            total_count: modules.length,
            total_chars: modules.reduce((sum, m) => sum + (m.char_count || 0), 0)
        });
    } catch (error) {
        console.error('[API] 获取预设模块失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/presets/modules/:id - 获取单个模块
 */
router.get('/modules/:id', (req, res) => {
    try {
        const db = getDatabase();
        const module = db.prepare(`
      SELECT * FROM preset_modules WHERE id = ?
    `).get(req.params.id);

        if (!module) {
            return res.status(404).json({ error: '模块不存在' });
        }

        res.json(module);
    } catch (error) {
        console.error('[API] 获取模块失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * PUT /api/presets/modules/:id - 更新模块内容
 */
router.put('/modules/:id', (req, res) => {
    try {
        const { content, name, category, description } = req.body;
        const db = getDatabase();
        const now = new Date().toISOString();

        const existing = db.prepare('SELECT id FROM preset_modules WHERE id = ?').get(req.params.id);
        if (!existing) {
            return res.status(404).json({ error: '模块不存在' });
        }

        const updates = [];
        const params = [];

        if (content !== undefined) {
            updates.push('content = ?', 'char_count = ?');
            params.push(content, content.length);
        }
        if (name !== undefined) {
            updates.push('name = ?');
            params.push(name);
        }
        if (category !== undefined) {
            updates.push('category = ?');
            params.push(category);
        }
        if (description !== undefined) {
            updates.push('description = ?');
            params.push(description);
        }
        updates.push('updated_at = ?');
        params.push(now);
        params.push(req.params.id);

        db.prepare(`
      UPDATE preset_modules SET ${updates.join(', ')} WHERE id = ?
    `).run(...params);

        res.json({ success: true, updated_at: now });
    } catch (error) {
        console.error('[API] 更新模块失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/presets/configs - 获取所有预设配置
 */
router.get('/configs', (req, res) => {
    try {
        const db = getDatabase();
        const configs = db.prepare(`
      SELECT * FROM preset_configs ORDER BY is_default DESC, name
    `).all();

        const result = configs.map(c => ({
            ...c,
            enabled_modules: JSON.parse(c.enabled_modules || '[]')
        }));

        res.json({ configs: result });
    } catch (error) {
        console.error('[API] 获取预设配置失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/presets/configs/:id - 获取单个配置（包含完整模块内容）
 */
router.get('/configs/:id', (req, res) => {
    try {
        const db = getDatabase();
        const config = db.prepare(`
      SELECT * FROM preset_configs WHERE id = ?
    `).get(req.params.id);

        if (!config) {
            return res.status(404).json({ error: '配置不存在' });
        }

        const enabledModuleIds = JSON.parse(config.enabled_modules || '[]');

        // 获取启用的模块内容
        const placeholders = enabledModuleIds.map(() => '?').join(',');
        const modules = enabledModuleIds.length > 0
            ? db.prepare(`SELECT * FROM preset_modules WHERE id IN (${placeholders})`).all(...enabledModuleIds)
            : [];

        // 计算总字符数
        const totalChars = modules.reduce((sum, m) => sum + (m.char_count || 0), 0);

        res.json({
            ...config,
            enabled_modules: enabledModuleIds,
            modules,
            total_chars: totalChars
        });
    } catch (error) {
        console.error('[API] 获取配置详情失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/presets/configs - 创建新配置
 */
router.post('/configs', (req, res) => {
    try {
        const { name, preset_type, enabled_modules, description } = req.body;
        const db = getDatabase();
        const id = uuidv4();
        const now = new Date().toISOString();

        db.prepare(`
      INSERT INTO preset_configs (id, name, preset_type, enabled_modules, description, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, preset_type || 'custom', JSON.stringify(enabled_modules || []), description, now, now);

        res.status(201).json({ id, name, created_at: now });
    } catch (error) {
        console.error('[API] 创建配置失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * PUT /api/presets/configs/:id - 更新配置
 */
router.put('/configs/:id', (req, res) => {
    try {
        const { name, enabled_modules, description } = req.body;
        const db = getDatabase();
        const now = new Date().toISOString();

        const updates = [];
        const params = [];

        if (name !== undefined) {
            updates.push('name = ?');
            params.push(name);
        }
        if (enabled_modules !== undefined) {
            updates.push('enabled_modules = ?');
            params.push(JSON.stringify(enabled_modules));
        }
        if (description !== undefined) {
            updates.push('description = ?');
            params.push(description);
        }
        updates.push('updated_at = ?');
        params.push(now);
        params.push(req.params.id);

        db.prepare(`
      UPDATE preset_configs SET ${updates.join(', ')} WHERE id = ?
    `).run(...params);

        res.json({ success: true, updated_at: now });
    } catch (error) {
        console.error('[API] 更新配置失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/presets/build/:configId - 构建完整预设内容
 */
router.get('/build/:configId', (req, res) => {
    try {
        const db = getDatabase();
        const config = db.prepare(`
      SELECT * FROM preset_configs WHERE id = ?
    `).get(req.params.configId);

        if (!config) {
            return res.status(404).json({ error: '配置不存在' });
        }

        const enabledModuleIds = JSON.parse(config.enabled_modules || '[]');

        // 按顺序获取模块
        let fullContent = '';
        let totalChars = 0;

        for (const moduleId of enabledModuleIds) {
            const module = db.prepare('SELECT content, char_count FROM preset_modules WHERE id = ?').get(moduleId);
            if (module) {
                fullContent += module.content + '\n\n';
                totalChars += module.char_count;
            }
        }

        res.json({
            config_id: config.id,
            config_name: config.name,
            content: fullContent.trim(),
            total_chars: totalChars,
            module_count: enabledModuleIds.length
        });
    } catch (error) {
        console.error('[API] 构建预设失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/presets/stats - 获取预设统计
 */
router.get('/stats', (req, res) => {
    try {
        const db = getDatabase();

        const moduleStats = db.prepare(`
      SELECT 
        COUNT(*) as module_count,
        SUM(char_count) as total_chars,
        category,
        COUNT(*) as count
      FROM preset_modules
      GROUP BY category
    `).all();

        const configStats = db.prepare(`
      SELECT COUNT(*) as config_count FROM preset_configs
    `).get();

        const totalChars = db.prepare(`
      SELECT SUM(char_count) as total FROM preset_modules
    `).get();

        res.json({
            total_modules: moduleStats.reduce((sum, s) => sum + s.count, 0),
            total_chars: totalChars?.total || 0,
            total_configs: configStats?.config_count || 0,
            by_category: moduleStats
        });
    } catch (error) {
        console.error('[API] 获取统计失败:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
