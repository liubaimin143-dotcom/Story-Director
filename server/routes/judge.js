/**
 * My Story - 联合判定 API 路由
 * 处理AI1的联合/响应判定逻辑
 */

import { Router } from 'express';
import { getDatabase } from '../db/index.js';

const router = Router({ mergeParams: true });

/**
 * POST /api/projects/:id/judge/alliance - 联合判定
 * 判定女主之间的呼吁/请求是否生效
 */
router.post('/alliance', (req, res) => {
    try {
        const db = getDatabase();
        const projectId = req.params.id;
        const { initiator, appeal, context } = req.body;

        if (!initiator || !appeal) {
            return res.status(400).json({ error: 'initiator 和 appeal 是必填字段' });
        }

        // 获取所有角色
        const characters = db.prepare(`
      SELECT c.id, c.name, cs.dominant_thought, cs.dim_heart, cs.dim_cognition
      FROM characters c
      LEFT JOIN character_states cs ON c.id = cs.character_id
      WHERE c.project_id = ?
    `).all(projectId);

        const nameToId = {};
        const idToName = {};
        const characterData = {};

        for (const char of characters) {
            nameToId[char.name] = char.id;
            idToName[char.id] = char.name;
            characterData[char.name] = {
                dominant_thought: char.dominant_thought,
                dim_heart: char.dim_heart,
                dim_cognition: char.dim_cognition
            };
        }

        const initiatorId = nameToId[initiator];
        if (!initiatorId) {
            return res.status(400).json({ error: `发起者不存在: ${initiator}` });
        }

        // 获取发起者对其他人的影响力
        const influences = db.prepare(`
      SELECT to_character_id, influence_value
      FROM influence_matrix
      WHERE project_id = ? AND from_character_id = ?
    `).all(projectId, initiatorId);

        const influenceMap = {};
        for (const inf of influences) {
            influenceMap[inf.to_character_id] = inf.influence_value;
        }

        // 判定每个角色的响应
        const results = {};
        let respondCount = 0;
        let rejectCount = 0;

        for (const char of characters) {
            if (char.name === initiator) continue;

            const influenceValue = influenceMap[char.id] || 50;
            const data = characterData[char.name];

            // 判定逻辑（简化版，实际应由AI1处理）
            // 基础响应概率 = 影响力 / 100
            // 调整因素：心驯化度（越低越容易被说服）、当前主导念头
            let responseChance = influenceValue / 100;

            // 心驯化度调整：野性越高（值越大），越不容易听劝
            if (data.dim_heart !== null) {
                responseChance *= (100 - data.dim_heart) / 100 + 0.5;
            }

            // 简化判定：超过 0.5 则响应
            const responds = responseChance >= 0.5;

            results[char.name] = {
                response: responds,
                reason: responds
                    ? `影响力足够 (${influenceValue}) + 当前状态可接受`
                    : `影响力不足 (${influenceValue}) 或 心理抵触`,
                influence_used: influenceValue,
                response_chance: Math.round(responseChance * 100)
            };

            if (responds) {
                respondCount++;
            } else {
                rejectCount++;
            }
        }

        // 判定联合是否成立（超过半数响应）
        const totalOthers = characters.length - 1;
        const allianceFormed = respondCount > totalOthers / 2;

        res.json({
            initiator,
            appeal,
            context: context || null,
            results,
            alliance_formed: allianceFormed,
            summary: `${respondCount}人响应，${rejectCount}人拒绝，联合${allianceFormed ? '成功' : '失败'}`
        });
    } catch (error) {
        console.error('[API] 联合判定失败:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/projects/:id/judge/command - 命令执行判定
 * 判定男主命令是否能成功执行
 */
router.post('/command', (req, res) => {
    try {
        const db = getDatabase();
        const projectId = req.params.id;
        const { command, target_characters } = req.body;

        if (!command) {
            return res.status(400).json({ error: 'command 是必填字段' });
        }

        // 获取目标角色的状态
        const characters = db.prepare(`
      SELECT c.name, cs.dim_body, cs.dim_heart, cs.dim_cognition, cs.level_internal
      FROM characters c
      LEFT JOIN character_states cs ON c.id = cs.character_id
      WHERE c.project_id = ?
    `).all(projectId);

        const results = {};
        let successCount = 0;
        let failCount = 0;

        for (const char of characters) {
            // 如果指定了目标，只判定目标
            if (target_characters && !target_characters.includes(char.name)) {
                continue;
            }

            // 简化判定：对内野性等级越低，越容易服从
            const obedienceChance = (10 - char.level_internal) / 10;
            const obeys = obedienceChance >= 0.3; // 阈值

            results[char.name] = {
                obeys,
                level_internal: char.level_internal,
                obedience_chance: Math.round(obedienceChance * 100),
                reaction: obeys ? '服从执行' : '拒绝执行'
            };

            if (obeys) {
                successCount++;
            } else {
                failCount++;
            }
        }

        res.json({
            command,
            results,
            summary: `${successCount}人服从，${failCount}人拒绝`,
            command_success: failCount === 0
        });
    } catch (error) {
        console.error('[API] 命令判定失败:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
