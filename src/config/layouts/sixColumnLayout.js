import { ComponentTypes } from '../../types/cardLayout';

/**
 * 六列布局配置 - 现代都市言情小说
 *
 * 特点：信息丰富，包含详细的身体数据、特殊潜力、状态值、叙事信息
 * 适用于：现代都市、成人向、角色关系复杂的小说
 */
export const sixColumnLayout = {
  layoutName: '六列详细布局（现代都市）',
  columns: 6,
  mirrorForRightSide: true,
  gap: 12,
  areas: [
    // 列1：视觉与身份 (90px)
    {
      column: 1,
      width: 90,
      align: 'center',
      components: [
        {
          type: ComponentTypes.TEXT,
          props: {
            field: 'core.selfPraise',
            className: 'self-praise',
            style: { fontSize: '8px', fontStyle: 'italic' }
          }
        },
        {
          type: ComponentTypes.AVATAR,
          props: {
            field: 'core.avatar',
            size: 64
          }
        },
        {
          type: ComponentTypes.NAME,
          props: {
            field: 'core.name',
            style: { fontSize: '18px', fontWeight: 'bold' }
          }
        },
        {
          type: ComponentTypes.BADGE,
          props: {
            field: 'core.mood',
            icon: '😊',
            className: 'mood-badge'
          }
        },
        {
          type: ComponentTypes.TEXT,
          props: {
            field: 'core.profession',
            className: 'profession-text',
            style: { fontSize: '12px', color: 'var(--ink-secondary)' }
          }
        }
      ]
    },

    // 列2：身体密码 (100px)
    {
      column: 2,
      width: 100,
      components: [
        {
          type: ComponentTypes.STATS,
          props: {
            label: '身体数据',
            items: [
              { icon: '📏', field: 'stats.height', formatter: (v) => `${v}cm` },
              { icon: '⚖️', field: 'stats.weight', formatter: (v) => `${v}kg` },
              { field: 'stats.measurements', formatter: (v) => `${v.bust}/${v.waist}/${v.hips}` }
            ]
          }
        },
        {
          type: ComponentTypes.STATS,
          props: {
            label: '衣着',
            items: [
              { icon: '👙', field: 'stats.underwear' },
              { icon: '👗', field: 'stats.outfit' },
              { icon: '👠', field: 'stats.footwear' }
            ]
          }
        },
        {
          type: ComponentTypes.STATS,
          props: {
            label: '细节',
            items: [
              { field: 'stats.scent' },
              { field: 'stats.posture' }
            ]
          }
        }
      ]
    },

    // 列3：特殊潜力 (70px)
    {
      column: 3,
      width: 70,
      align: 'center',
      components: [
        {
          type: ComponentTypes.SPECIAL,
          props: {
            field: 'extensions.specialAbility',
            className: 'special-potential-box'
          }
        }
      ]
    },

    // 列4：状态数值 (100px)
    {
      column: 4,
      width: 100,
      components: [
        {
          type: ComponentTypes.PROGRESS,
          props: {
            label: '役从',
            field: 'status.submission',
            color: 'var(--accent-color)',
            showValue: true
          }
        },
        {
          type: ComponentTypes.PROGRESS,
          props: {
            label: '亲密',
            field: 'status.intimacy',
            color: '#d0a8b8',
            showValue: true
          }
        },
        {
          type: ComponentTypes.PROGRESS,
          props: {
            label: '主导',
            field: 'status.dominance',
            color: '#8a9ba8',
            showValue: true,
            dynamicLabel: true // 根据值显示"主导"或"怒气"
          }
        }
      ]
    },

    // 列5：叙事逻辑 (Flex)
    {
      column: 5,
      flex: 1,
      components: [
        {
          type: ComponentTypes.NARRATIVE,
          props: {
            icon: '💭',
            field: 'narrative.innerMonologue',
            className: 'inner-monologue',
            maxLines: 2
          }
        },
        {
          type: ComponentTypes.ATTENTION,
          props: {
            field: 'narrative.attention',
            prefix: '→ 注意力:'
          }
        },
        {
          type: ComponentTypes.TEXT,
          props: {
            field: 'narrative.comment',
            className: 'comment-text',
            style: { fontSize: '12px', color: 'var(--ink-tertiary)' }
          }
        }
      ]
    },

    // 列6：预留扩展 (80px)
    {
      column: 6,
      width: 80,
      align: 'center',
      components: [
        {
          type: ComponentTypes.TEXT,
          props: {
            content: '🚧 PENDING',
            className: 'placeholder-text',
            style: { fontSize: '10px', color: 'var(--ink-tertiary)' }
          }
        }
      ]
    }
  ]
};
