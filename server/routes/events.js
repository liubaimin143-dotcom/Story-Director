/**
 * My Story - 事件 API 路由
 * 处理事件日志的记录和查询
 */

import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../db/index.js';

const router = Router({ mergeParams: true });

/**
 * GET /api/projects/:id/events - 获取事件日志
 */
router.get('/', (req, res) => {
    try {
        const db = getDatabase();
        const projectId = req.params.id;
        const { day, limit = 50 } = req.query;

        let query = `
      SELECT * FROM events 
      WHERE project_id = ?
    `;
        const params = [projectId];

        if (day) {
            query += ' AND day = ?';
            params.push(parseInt(day));
        }

        query += ' ORDER BY created_at DESC LIMIT ?';
        params.push(parseInt(limit));

        const events = db.prepare(query).all(...params);

        // 解析 JSON 字段
        const result = events.map(e => ({
            id: e.id,
            day: e.day,
            event_type: e.event_type,
            description: e.description,
            affected_characters: e.affected_characters ? JSON.parse(e.affected_characters) : [],
            state_changes: e.state_changes_json ? JSON.parse(e.state_changes_json) : null,
            thoughts_generated: e.thoughts_generated_json ? JSON.parse(e.thoughts_generated_json) : null,
            created_at: e.created_at
        }));

        res.json({ events: result });
    } catch (error) {
        console.error('[API] 获取事件日志失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/projects/:id/events - 记录新事件
 */
router.post('/', (req, res) => {
    try {
        const db = getDatabase();
        const projectId = req.params.id;
        const {
            day,
            event_type,
            description,
            affected_characters,
            state_changes,
            thoughts_generated
        } = req.body;

        if (!day || !event_type) {
            return res.status(400).json({ error: 'day 和 event_type 是必填字段' });
        }

        // 验证事件类型
        const validTypes = ['大事件', '中事件', '小事件'];
        if (!validTypes.includes(event_type)) {
            return res.status(400).json({
                error: `event_type 必须是: ${validTypes.join(', ')}`
            });
        }

        const id = uuidv4();
        const now = new Date().toISOString();

        db.prepare(`
      INSERT INTO events (
        id, project_id, day, event_type, description,
        affected_characters, state_changes_json, thoughts_generated_json,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
            id,
            projectId,
            day,
            event_type,
            description || null,
            affected_characters ? JSON.stringify(affected_characters) : null,
            state_changes ? JSON.stringify(state_changes) : null,
            thoughts_generated ? JSON.stringify(thoughts_generated) : null,
            now
        );

        res.status(201).json({
            id,
            created_at: now
        });
    } catch (error) {
        console.error('[API] 记录事件失败:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
