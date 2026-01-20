/**
 * My Story - 角色状态 API 路由
 * 处理角色状态的查询和更新
 */

import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../db/index.js';

const router = Router({ mergeParams: true }); // 需要访问父路由的 params

/**
 * GET /api/projects/:id/states - 获取所有角色状态
 */
router.get('/', (req, res) => {
    try {
        const db = getDatabase();
        const projectId = req.params.id;

        // 获取项目当前天数（取最大的 day）
        const dayInfo = db.prepare(`
      SELECT MAX(day) as current_day FROM character_states WHERE project_id = ?
    `).get(projectId);

        // 获取所有角色状态
        const states = db.prepare(`
      SELECT 
        cs.*,
        c.name,
        c.name_en
      FROM character_states cs
      JOIN characters c ON cs.character_id = c.id
      WHERE cs.project_id = ?
    `).all(projectId);

        // 解析 JSON 字段并计算当前阶段
        const result = states.map(s => {
            const stages = s.stages_json ? JSON.parse(s.stages_json) : null;

            // 根据当前数值计算所处阶段
            const getCurrentStage = (dimValue, dimStages) => {
                if (!dimStages || !Array.isArray(dimStages)) return null;
                for (const stage of dimStages) {
                    if (dimValue >= stage.min && dimValue <= stage.max) {
                        return stage.name;
                    }
                }
                return null;
            };

            return {
                character_id: s.character_id,
                name: s.name,
                name_en: s.name_en,
                day: s.day,
                dim_body: s.dim_body,
                dim_heart: s.dim_heart,
                dim_cognition: s.dim_cognition,
                dim_social: s.dim_social,
                level_external: s.level_external,
                level_internal: s.level_internal,
                level_weights: s.level_weights_json ? JSON.parse(s.level_weights_json) : null,
                dominant_thought: s.dominant_thought,
                thoughts: s.thoughts_json ? JSON.parse(s.thoughts_json) : [],
                current_stage: stages ? {
                    body: getCurrentStage(s.dim_body, stages.body),
                    heart: getCurrentStage(s.dim_heart, stages.heart),
                    cognition: getCurrentStage(s.dim_cognition, stages.cognition),
                    social: getCurrentStage(s.dim_social, stages.social)
                } : null,
                extra: s.extra_json ? JSON.parse(s.extra_json) : null,
                updated_at: s.updated_at
            };
        });

        res.json({
            day: dayInfo?.current_day || 1,
            states: result
        });
    } catch (error) {
        console.error('[API] 获取角色状态失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/projects/:id/states/:characterId - 获取单个角色状态
 */
router.get('/:characterId', (req, res) => {
    try {
        const db = getDatabase();
        const { id: projectId, characterId } = req.params;

        const state = db.prepare(`
      SELECT 
        cs.*,
        c.name,
        c.name_en,
        c.setting_json
      FROM character_states cs
      JOIN characters c ON cs.character_id = c.id
      WHERE cs.project_id = ? AND cs.character_id = ?
    `).get(projectId, characterId);

        if (!state) {
            return res.status(404).json({ error: '角色状态不存在' });
        }

        res.json({
            character_id: state.character_id,
            name: state.name,
            name_en: state.name_en,
            setting: state.setting_json ? JSON.parse(state.setting_json) : null,
            day: state.day,
            dim_body: state.dim_body,
            dim_heart: state.dim_heart,
            dim_cognition: state.dim_cognition,
            dim_social: state.dim_social,
            level_external: state.level_external,
            level_internal: state.level_internal,
            level_weights: state.level_weights_json ? JSON.parse(state.level_weights_json) : null,
            dominant_thought: state.dominant_thought,
            thoughts: state.thoughts_json ? JSON.parse(state.thoughts_json) : [],
            thoughts_history: state.thoughts_history_json ? JSON.parse(state.thoughts_history_json) : [],
            stages: state.stages_json ? JSON.parse(state.stages_json) : null,
            extra: state.extra_json ? JSON.parse(state.extra_json) : null,
            updated_at: state.updated_at
        });
    } catch (error) {
        console.error('[API] 获取单个角色状态失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * PATCH /api/projects/:id/states/:characterId - 更新单个角色状态
 */
router.patch('/:characterId', (req, res) => {
    try {
        const db = getDatabase();
        const { id: projectId, characterId } = req.params;
        const updates = req.body;
        const now = new Date().toISOString();

        // 检查状态是否存在
        const existing = db.prepare(`
      SELECT id FROM character_states WHERE project_id = ? AND character_id = ?
    `).get(projectId, characterId);

        if (!existing) {
            return res.status(404).json({ error: '角色状态不存在' });
        }

        // 构建更新语句
        const allowedFields = [
            'day', 'dim_body', 'dim_heart', 'dim_cognition', 'dim_social',
            'level_external', 'level_internal', 'dominant_thought'
        ];
        const jsonFields = ['level_weights', 'thoughts', 'thoughts_history', 'stages', 'extra'];

        const setClauses = [];
        const params = [];

        for (const [key, value] of Object.entries(updates)) {
            if (allowedFields.includes(key)) {
                setClauses.push(`${key} = ?`);
                params.push(value);
            } else if (jsonFields.includes(key)) {
                const dbField = key === 'thoughts' ? 'thoughts_json'
                    : key === 'thoughts_history' ? 'thoughts_history_json'
                        : key === 'level_weights' ? 'level_weights_json'
                            : key === 'stages' ? 'stages_json'
                                : 'extra_json';
                setClauses.push(`${dbField} = ?`);
                params.push(JSON.stringify(value));
            }
        }

        if (setClauses.length === 0) {
            return res.status(400).json({ error: '没有有效的更新字段' });
        }

        setClauses.push('updated_at = ?');
        params.push(now);
        params.push(projectId);
        params.push(characterId);

        db.prepare(`
      UPDATE character_states 
      SET ${setClauses.join(', ')}
      WHERE project_id = ? AND character_id = ?
    `).run(...params);

        res.json({ success: true, updated_at: now });
    } catch (error) {
        console.error('[API] 更新角色状态失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/projects/:id/states/batch - 批量更新状态（AI1输出后调用）
 */
router.post('/batch', (req, res) => {
    try {
        const db = getDatabase();
        const projectId = req.params.id;
        const { day, updates } = req.body;
        const now = new Date().toISOString();

        if (!updates || typeof updates !== 'object') {
            return res.status(400).json({ error: 'updates 字段必须是对象' });
        }

        // 获取角色名到ID的映射
        const characters = db.prepare(`
      SELECT id, name FROM characters WHERE project_id = ?
    `).all(projectId);

        const nameToId = {};
        for (const char of characters) {
            nameToId[char.name] = char.id;
        }

        let updatedCount = 0;
        const newStates = {};

        const transaction = db.transaction(() => {
            for (const [characterName, changes] of Object.entries(updates)) {
                const characterId = nameToId[characterName];
                if (!characterId) {
                    console.warn(`[API] 角色不存在: ${characterName}`);
                    continue;
                }

                // 获取当前状态
                const current = db.prepare(`
          SELECT * FROM character_states WHERE character_id = ?
        `).get(characterId);

                if (!current) continue;

                // 计算新值（支持相对变化，如 dim_body: -5）
                const newValues = {};
                for (const [key, value] of Object.entries(changes)) {
                    if (['dim_body', 'dim_heart', 'dim_cognition', 'dim_social'].includes(key)) {
                        // 相对变化
                        newValues[key] = Math.max(-100, Math.min(100, current[key] + value));
                    } else if (key === 'dominant_thought') {
                        newValues[key] = value;
                    }
                }

                // 更新数据库
                if (Object.keys(newValues).length > 0) {
                    const setClauses = Object.keys(newValues).map(k => `${k} = ?`);
                    const params = Object.values(newValues);

                    if (day) {
                        setClauses.push('day = ?');
                        params.push(day);
                    }
                    setClauses.push('updated_at = ?');
                    params.push(now);
                    params.push(characterId);

                    db.prepare(`
            UPDATE character_states SET ${setClauses.join(', ')} WHERE character_id = ?
          `).run(...params);

                    updatedCount++;
                    newStates[characterName] = { ...current, ...newValues, day: day || current.day };
                }
            }
        });

        transaction();

        res.json({
            success: true,
            updated_count: updatedCount,
            new_states: newStates
        });
    } catch (error) {
        console.error('[API] 批量更新状态失败:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
