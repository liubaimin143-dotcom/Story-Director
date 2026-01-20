/**
 * My Story - 影响力矩阵 API 路由
 * 处理角色间影响力的查询和更新
 */

import { Router } from 'express';
import { getDatabase } from '../db/index.js';

const router = Router({ mergeParams: true });

/**
 * GET /api/projects/:id/influence - 获取影响力矩阵
 */
router.get('/', (req, res) => {
    try {
        const db = getDatabase();
        const projectId = req.params.id;

        // 获取所有角色
        const characters = db.prepare(`
      SELECT id, name FROM characters WHERE project_id = ?
    `).all(projectId);

        const idToName = {};
        for (const char of characters) {
            idToName[char.id] = char.name;
        }

        // 获取影响力矩阵数据
        const influences = db.prepare(`
      SELECT from_character_id, to_character_id, influence_value
      FROM influence_matrix
      WHERE project_id = ?
    `).all(projectId);

        // 构建矩阵结构
        const matrix = {};
        for (const char of characters) {
            matrix[char.name] = {};
        }

        for (const inf of influences) {
            const fromName = idToName[inf.from_character_id];
            const toName = idToName[inf.to_character_id];
            if (fromName && toName) {
                matrix[fromName][toName] = inf.influence_value;
            }
        }

        res.json({ matrix });
    } catch (error) {
        console.error('[API] 获取影响力矩阵失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * PATCH /api/projects/:id/influence - 更新影响力矩阵
 */
router.patch('/', (req, res) => {
    try {
        const db = getDatabase();
        const projectId = req.params.id;
        const { updates } = req.body;
        const now = new Date().toISOString();

        if (!updates || !Array.isArray(updates)) {
            return res.status(400).json({ error: 'updates 必须是数组' });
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

        const transaction = db.transaction(() => {
            for (const update of updates) {
                const { from, to, value } = update;
                const fromId = nameToId[from];
                const toId = nameToId[to];

                if (!fromId || !toId) {
                    console.warn(`[API] 角色不存在: ${from} 或 ${to}`);
                    continue;
                }

                // 确保值在有效范围内
                const safeValue = Math.max(0, Math.min(100, value));

                db.prepare(`
          UPDATE influence_matrix 
          SET influence_value = ?, updated_at = ?
          WHERE project_id = ? AND from_character_id = ? AND to_character_id = ?
        `).run(safeValue, now, projectId, fromId, toId);

                updatedCount++;
            }
        });

        transaction();

        res.json({ success: true, updated_count: updatedCount });
    } catch (error) {
        console.error('[API] 更新影响力矩阵失败:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
