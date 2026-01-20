/**
 * My Story - 章节 API 路由
 * 处理章节/正文的保存和查询
 */

import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../db/index.js';

const router = Router({ mergeParams: true });

/**
 * GET /api/projects/:id/chapters - 获取所有章节
 */
router.get('/', (req, res) => {
    try {
        const db = getDatabase();
        const projectId = req.params.id;
        const { day, limit = 100 } = req.query;

        let query = `
      SELECT * FROM chapters 
      WHERE project_id = ?
    `;
        const params = [projectId];

        if (day) {
            query += ' AND day = ?';
            params.push(parseInt(day));
        }

        query += ' ORDER BY day ASC, sequence ASC LIMIT ?';
        params.push(parseInt(limit));

        const chapters = db.prepare(query).all(...params);

        // 解析 JSON 字段
        const result = chapters.map(c => ({
            id: c.id,
            day: c.day,
            sequence: c.sequence,
            command: c.command_json ? JSON.parse(c.command_json) : null,
            script: c.script_json ? JSON.parse(c.script_json) : null,
            content: c.content,
            word_count: c.word_count,
            created_at: c.created_at
        }));

        res.json({ chapters: result });
    } catch (error) {
        console.error('[API] 获取章节失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/projects/:id/chapters/:day - 获取某天的章节
 */
router.get('/:day', (req, res) => {
    try {
        const db = getDatabase();
        const projectId = req.params.id;
        const day = parseInt(req.params.day);

        const chapters = db.prepare(`
      SELECT * FROM chapters 
      WHERE project_id = ? AND day = ?
      ORDER BY sequence ASC
    `).all(projectId, day);

        const result = chapters.map(c => ({
            id: c.id,
            day: c.day,
            sequence: c.sequence,
            command: c.command_json ? JSON.parse(c.command_json) : null,
            script: c.script_json ? JSON.parse(c.script_json) : null,
            content: c.content,
            word_count: c.word_count,
            created_at: c.created_at
        }));

        res.json({
            day,
            chapters: result,
            total_words: result.reduce((sum, c) => sum + (c.word_count || 0), 0)
        });
    } catch (error) {
        console.error('[API] 获取某天章节失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/projects/:id/chapters - 保存新章节
 */
router.post('/', (req, res) => {
    try {
        const db = getDatabase();
        const projectId = req.params.id;
        const { day, sequence, command, script, content } = req.body;

        if (!day) {
            return res.status(400).json({ error: 'day 是必填字段' });
        }

        // 如果没有指定 sequence，自动计算
        let seq = sequence;
        if (seq === undefined || seq === null) {
            const maxSeq = db.prepare(`
        SELECT MAX(sequence) as max_seq FROM chapters 
        WHERE project_id = ? AND day = ?
      `).get(projectId, day);
            seq = (maxSeq?.max_seq || 0) + 1;
        }

        const id = uuidv4();
        const now = new Date().toISOString();
        const wordCount = content ? content.length : 0;

        db.prepare(`
      INSERT INTO chapters (
        id, project_id, day, sequence,
        command_json, script_json, content, word_count,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
            id,
            projectId,
            day,
            seq,
            command ? JSON.stringify(command) : null,
            script ? JSON.stringify(script) : null,
            content || null,
            wordCount,
            now
        );

        res.status(201).json({
            id,
            day,
            sequence: seq,
            word_count: wordCount,
            created_at: now
        });
    } catch (error) {
        console.error('[API] 保存章节失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * PUT /api/projects/:id/chapters/:chapterId - 更新章节内容
 */
router.put('/:chapterId', (req, res) => {
    try {
        const db = getDatabase();
        const { id: projectId, chapterId } = req.params;
        const { command, script, content } = req.body;

        const existing = db.prepare(`
      SELECT id FROM chapters WHERE id = ? AND project_id = ?
    `).get(chapterId, projectId);

        if (!existing) {
            return res.status(404).json({ error: '章节不存在' });
        }

        const updates = [];
        const params = [];

        if (command !== undefined) {
            updates.push('command_json = ?');
            params.push(JSON.stringify(command));
        }
        if (script !== undefined) {
            updates.push('script_json = ?');
            params.push(JSON.stringify(script));
        }
        if (content !== undefined) {
            updates.push('content = ?');
            params.push(content);
            updates.push('word_count = ?');
            params.push(content.length);
        }

        if (updates.length === 0) {
            return res.status(400).json({ error: '没有有效的更新字段' });
        }

        params.push(chapterId);

        db.prepare(`
      UPDATE chapters SET ${updates.join(', ')} WHERE id = ?
    `).run(...params);

        res.json({ success: true });
    } catch (error) {
        console.error('[API] 更新章节失败:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
