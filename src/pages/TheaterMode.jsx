import { useGameStore } from '../store/useGameStore';
import { getRegexScripts, applyRegexScripts } from '../services/aiService';
import { useEffect, useState } from 'react';
import './TheaterMode.css';

/**
 * 剧场模式页面
 * 布局：左3角色 | 中央文本 | 右3角色
 * 5女主 + 1男主 = 6角色
 */
export default function TheaterMode() {
    const { storyText, characters } = useGameStore();
    const [scripts, setScripts] = useState([]);
    const [displayHtml, setDisplayHtml] = useState('');

    // 加载正则脚本 (明月预设)
    useEffect(() => {
        getRegexScripts('明月秋清预设').then(loadedScripts => {
            console.log("Loaded regex scripts:", loadedScripts.map(s => s.name));
            setScripts(loadedScripts);
        });
    }, []);

    // 监听文本变化并应用正则
    useEffect(() => {
        if (!storyText) {
            setDisplayHtml('');
            return;
        }

        // 应用正则替换
        // 注意：这里可能会有些性能损耗，但在几千字范围内通常还好
        // 如果卡顿，可考虑 debounce
        const result = applyRegexScripts(storyText, scripts);
        setDisplayHtml(result);

    }, [storyText, scripts]);

    // 映射角色到左右位置 (这部分逻辑后续可根据 store 中的实际角色数据动态调整)
    // 暂时先用 store 中的前6个角色，或者用 Mock 数据填充不足的
    // 左侧：角色 0, 1, 2
    // 右侧：角色 3, 4 (以及可能的男主?)

    // 如果 store 为空（初始状态），也要保证布局不崩
    const displayCharacters = characters && characters.length > 0 ? characters : [];

    const leftRoles = [0, 1, 2].map(idx => {
        const char = displayCharacters[idx];
        return char ? { ...char, isEmpty: false } : { id: `empty-l-${idx}`, name: '待定', isEmpty: true };
    });

    const rightRoles = [3, 4, 5].map(idx => {
        const char = displayCharacters[idx];
        return char ? { ...char, isEmpty: false } : { id: `empty-r-${idx}`, name: '待定', isEmpty: true };
    });

    // 渲染角色卡片
    const renderRoleCard = (role) => {
        if (role.isEmpty) {
            return (
                <div key={role.id} className="role-card empty">
                    <div className="card-placeholder">
                        <div className="placeholder-avatar">?</div>
                        <div className="placeholder-name">{role.name}</div>
                    </div>
                </div>
            );
        }

        return (
            <div key={role.id} className="role-card">
                <div className="role-inner">
                    <div className="role-avatar-area">
                        <span className="role-light">{role.light || '⚪'}</span>
                        <span className="role-name">{role.name}</span>
                    </div>
                    <div className="role-status-preview">
                        <span className="mini-tag">{role.stage || '初始'}</span>
                        <div className="mini-bar-container" title={`压力: ${role.stress}%`}>
                            <div className="mini-bar-fill" style={{ width: `${role.stress || 0}%` }}></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="theater-mode">
            {/* 左侧角色列 */}
            <div className="character-column column-left">
                {leftRoles.map(role => renderRoleCard(role))}
            </div>

            {/* 中央舞台 - 正文区 */}
            <div className="center-stage">
                {/* 时空信息条 */}
                <div className="spacetime-bar">
                    <div className="spacetime-content">
                        <span className="st-item">
                            <span className="st-label">📅</span>
                            <span className="st-value">2024年12月15日</span>
                        </span>
                        <span className="st-divider">|</span>
                        <span className="st-item">
                            <span className="st-label">🕐</span>
                            <span className="st-value">下午 14:30</span>
                        </span>
                        <span className="st-divider">|</span>
                        <span className="st-item">
                            <span className="st-label">📍</span>
                            <span className="st-value">星耀律所 · 会议室A</span>
                        </span>
                        <span className="st-divider">|</span>
                        <span className="st-item">
                            <span className="st-label">🎬</span>
                            <span className="st-value">{storyText ? '正在演出' : '等待开场'}</span>
                        </span>
                    </div>
                </div>

                <div className="story-content">
                    {storyText ? (
                        <div className="story-text-container">
                            {/* 使用 dangerouslySetInnerHTML 渲染经过正则处理的 HTML (支持样式和结构) */}
                            <div
                                className="story-text-display html-content"
                                dangerouslySetInnerHTML={{ __html: displayHtml }}
                            />
                        </div>
                    ) : (
                        <div className="stage-placeholder">
                            <div className="placeholder-icon">📜</div>
                            <div className="placeholder-text">正文显示区</div>
                            <div className="placeholder-hint">请在调度模式与 AI1 互动生成大纲，并由 AI2 撰写正文</div>
                        </div>
                    )}
                </div>
            </div>

            {/* 右侧角色列 */}
            <div className="character-column column-right">
                {rightRoles.map(role => renderRoleCard(role))}
            </div>
        </div>
    );
}
