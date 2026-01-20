/**
 * My Story - 项目 API 路由
 * 处理项目的 CRUD 操作
 */

import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../db/index.js';

const router = Router();

/**
 * GET /api/projects - 获取所有项目
 */
router.get('/', (req, res) => {
    try {
        const db = getDatabase();
        const projects = db.prepare(`
      SELECT 
        p.id,
        p.name,
        p.created_at,
        p.updated_at,
        p.config_json,
        (SELECT COUNT(*) FROM characters WHERE project_id = p.id) as character_count
      FROM projects p
      ORDER BY p.updated_at DESC
    `).all();

        // 解析 config_json
        const result = projects.map(p => ({
            ...p,
            config: p.config_json ? JSON.parse(p.config_json) : null,
            config_json: undefined
        }));

        res.json({ projects: result });
    } catch (error) {
        console.error('[API] 获取项目列表失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/projects - 创建新项目
 */
router.post('/', (req, res) => {
    try {
        const { name, config } = req.body;

        if (!name) {
            return res.status(400).json({ error: '项目名称不能为空' });
        }

        const db = getDatabase();
        const id = uuidv4();
        const now = new Date().toISOString();
        const configJson = config ? JSON.stringify(config) : null;

        db.prepare(`
      INSERT INTO projects (id, name, created_at, updated_at, config_json)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, name, now, now, configJson);

        res.status(201).json({
            id,
            name,
            created_at: now,
            updated_at: now,
            config
        });
    } catch (error) {
        console.error('[API] 创建项目失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/projects/:id - 获取项目详情
 */
router.get('/:id', (req, res) => {
    try {
        const db = getDatabase();
        const project = db.prepare(`
      SELECT * FROM projects WHERE id = ?
    `).get(req.params.id);

        if (!project) {
            return res.status(404).json({ error: '项目不存在' });
        }

        // 获取角色列表
        const characters = db.prepare(`
      SELECT id, name, name_en, setting_json, created_at
      FROM characters WHERE project_id = ?
    `).all(req.params.id);

        res.json({
            ...project,
            config: project.config_json ? JSON.parse(project.config_json) : null,
            config_json: undefined,
            characters: characters.map(c => ({
                ...c,
                setting: c.setting_json ? JSON.parse(c.setting_json) : null,
                setting_json: undefined
            }))
        });
    } catch (error) {
        console.error('[API] 获取项目详情失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * PUT /api/projects/:id - 更新项目配置
 */
router.put('/:id', (req, res) => {
    try {
        const { name, config } = req.body;
        const db = getDatabase();
        const now = new Date().toISOString();

        const existing = db.prepare('SELECT id FROM projects WHERE id = ?').get(req.params.id);
        if (!existing) {
            return res.status(404).json({ error: '项目不存在' });
        }

        const updates = [];
        const params = [];

        if (name !== undefined) {
            updates.push('name = ?');
            params.push(name);
        }
        if (config !== undefined) {
            updates.push('config_json = ?');
            params.push(JSON.stringify(config));
        }
        updates.push('updated_at = ?');
        params.push(now);
        params.push(req.params.id);

        db.prepare(`
      UPDATE projects SET ${updates.join(', ')} WHERE id = ?
    `).run(...params);

        res.json({ success: true, updated_at: now });
    } catch (error) {
        console.error('[API] 更新项目失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * DELETE /api/projects/:id - 删除项目
 */
router.delete('/:id', (req, res) => {
    try {
        const db = getDatabase();
        const result = db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);

        if (result.changes === 0) {
            return res.status(404).json({ error: '项目不存在' });
        }

        res.json({ success: true, deleted: req.params.id });
    } catch (error) {
        console.error('[API] 删除项目失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/projects/:id/initialize - 一键初始化（创建角色和初始状态）
 */
router.post('/:id/initialize', (req, res) => {
    try {
        const { characters: characterNames } = req.body;
        const db = getDatabase();
        const projectId = req.params.id;

        // 检查项目是否存在
        const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(projectId);
        if (!project) {
            return res.status(404).json({ error: '项目不存在' });
        }

        // 检查是否已经初始化
        const existingCharacters = db.prepare(
            'SELECT COUNT(*) as count FROM characters WHERE project_id = ?'
        ).get(projectId);

        if (existingCharacters.count > 0) {
            return res.status(400).json({ error: '项目已初始化，请先清空角色数据' });
        }

        const createdCharacters = [];
        const createdStates = [];
        const influenceMatrix = [];

        // 使用事务
        const transaction = db.transaction(() => {
            const now = new Date().toISOString();

            // 创建角色
            for (const name of characterNames) {
                const charId = uuidv4();
                db.prepare(`
          INSERT INTO characters (id, project_id, name, created_at)
          VALUES (?, ?, ?, ?)
        `).run(charId, projectId, name, now);

                createdCharacters.push({ id: charId, name });

                // 创建初始状态卡
                const stateId = uuidv4();
                db.prepare(`
          INSERT INTO character_states (
            id, project_id, character_id, day,
            dim_body, dim_heart, dim_cognition, dim_social,
            level_external, level_internal,
            updated_at
          ) VALUES (?, ?, ?, 1, 100, 100, 100, 100, 0, 10, ?)
        `).run(stateId, projectId, charId, now);

                createdStates.push({
                    character_id: charId,
                    name,
                    dim_body: 100,
                    dim_heart: 100,
                    dim_cognition: 100,
                    dim_social: 100,
                    level_external: 0,
                    level_internal: 10
                });
            }

            // 创建影响力矩阵（每对角色之间）
            for (const from of createdCharacters) {
                for (const to of createdCharacters) {
                    if (from.id !== to.id) {
                        const matrixId = uuidv4();
                        const initialValue = 50; // 默认中等影响力

                        db.prepare(`
              INSERT INTO influence_matrix (
                id, project_id, from_character_id, to_character_id, influence_value, updated_at
              ) VALUES (?, ?, ?, ?, ?, ?)
            `).run(matrixId, projectId, from.id, to.id, initialValue, now);

                        influenceMatrix.push({
                            from: from.name,
                            to: to.name,
                            value: initialValue
                        });
                    }
                }
            }
        });

        transaction();

        res.json({
            success: true,
            message: `成功初始化 ${createdCharacters.length} 个角色`,
            characters: createdCharacters,
            states: createdStates,
            influence_matrix: influenceMatrix
        });
    } catch (error) {
        console.error('[API] 项目初始化失败:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
