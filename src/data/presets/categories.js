/**
 * 模块分类定义
 * 五大分类：破限、文风、行为、推理、NSFW
 */

export const CATEGORIES = {
    jailbreak: {
        id: 'jailbreak',
        name: '破限',
        icon: '🔓',
        color: 'var(--cat-jailbreak)',
        bgColor: 'var(--cat-jailbreak-bg)',
    },
    style: {
        id: 'style',
        name: '文风',
        icon: '✨',
        color: 'var(--cat-style)',
        bgColor: 'var(--cat-style-bg)',
    },
    behavior: {
        id: 'behavior',
        name: '行为',
        icon: '🎭',
        color: 'var(--cat-behavior)',
        bgColor: 'var(--cat-behavior-bg)',
    },
    reasoning: {
        id: 'reasoning',
        name: '推理',
        icon: '🧠',
        color: 'var(--cat-reasoning)',
        bgColor: 'var(--cat-reasoning-bg)',
    },
    nsfw: {
        id: 'nsfw',
        name: 'NSFW',
        icon: '🔞',
        color: 'var(--cat-nsfw)',
        bgColor: 'var(--cat-nsfw-bg)',
    },
};

export const CATEGORY_ORDER = ['jailbreak', 'style', 'behavior', 'reasoning', 'nsfw'];
