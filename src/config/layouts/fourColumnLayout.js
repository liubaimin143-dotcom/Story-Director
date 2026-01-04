import { ComponentTypes } from '../../types/cardLayout';

/**
 * 四列布局配置 - 修仙/玄幻小说
 *
 * 特点：精简实用，聚焦于核心身份、修炼状态、战斗力信息
 * 适用于：修仙、玄幻、武侠类小说
 */
export const fourColumnLayout = {
  layoutName: '四列精简布局（修仙玄幻）',
  columns: 4,
  mirrorForRightSide: true,
  gap: 16,
  areas: [
    // 列1：核心身份 (120px) - 合并了头像+姓名+基础信息
    {
      column: 1,
      width: 120,
      align: 'center',
      components: [
        {
          type: ComponentTypes.AVATAR,
          props: {
            field: 'core.avatar',
            size: 80
          }
        },
        {
          type: ComponentTypes.NAME,
          props: {
            field: 'core.name',
            style: { fontSize: '20px', fontWeight: 'bold' }
          }
        },
        {
          type: ComponentTypes.TEXT,
          props: {
            field: 'extensions.realm',
            className: 'realm-badge',
            prefix: '境界: '
          }
        },
        {
          type: ComponentTypes.TEXT,
          props: {
            field: 'extensions.sect',
            className: 'sect-text',
            prefix: '门派: ',
            style: { fontSize: '12px' }
          }
        },
        {
          type: ComponentTypes.BADGE,
          props: {
            field: 'core.mood',
            className: 'mood-badge'
          }
        }
      ]
    },

    // 列2：修炼与能力 (Flex) - 合并了身体数据和特殊能力
    {
      column: 2,
      flex: 1,
      components: [
        {
          type: ComponentTypes.STATS,
          props: {
            label: '修为',
            items: [
              { icon: '⚡', field: 'stats.spiritualPower', formatter: (v) => `灵力: ${v}` },
              { icon: '🗡️', field: 'stats.combatPower', formatter: (v) => `战力: ${v}` },
              { icon: '🧘', field: 'stats.cultivation', formatter: (v) => `修炼进度: ${v}%` }
            ]
          }
        },
        {
          type: ComponentTypes.SPECIAL,
          props: {
            field: 'extensions.specialAbility',
            label: '特殊体质',
            className: 'special-physique-box'
          }
        },
        {
          type: ComponentTypes.STATS,
          props: {
            label: '神通',
            items: [
              { field: 'extensions.technique1' },
              { field: 'extensions.technique2' }
            ]
          }
        }
      ]
    },

    // 列3：状态值 (150px)
    {
      column: 3,
      width: 150,
      components: [
        {
          type: ComponentTypes.PROGRESS,
          props: {
            label: '生命值',
            field: 'status.hp',
            color: '#e74c3c',
            showValue: true
          }
        },
        {
          type: ComponentTypes.PROGRESS,
          props: {
            label: '灵力值',
            field: 'status.mp',
            color: '#3498db',
            showValue: true
          }
        },
        {
          type: ComponentTypes.PROGRESS,
          props: {
            label: '好感度',
            field: 'status.affection',
            color: '#f39c12',
            showValue: true
          }
        },
        {
          type: ComponentTypes.PROGRESS,
          props: {
            label: '信任度',
            field: 'status.trust',
            color: '#27ae60',
            showValue: true
          }
        }
      ]
    },

    // 列4：叙事 (Flex * 2) - 扩展的叙事空间
    {
      column: 4,
      flex: 2,
      components: [
        {
          type: ComponentTypes.NARRATIVE,
          props: {
            icon: '💭',
            field: 'narrative.innerMonologue',
            className: 'inner-monologue',
            maxLines: 3
          }
        },
        {
          type: ComponentTypes.ATTENTION,
          props: {
            field: 'narrative.attention',
            prefix: '→ 关注:'
          }
        },
        {
          type: ComponentTypes.TEXT,
          props: {
            field: 'narrative.currentAction',
            className: 'action-text',
            prefix: '行动: ',
            style: { fontSize: '12px', fontStyle: 'italic' }
          }
        }
      ]
    }
  ]
};
