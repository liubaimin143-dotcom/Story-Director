import { ComponentTypes } from '../../types/cardLayout';

/**
 * 三列布局配置 - 极简版
 *
 * 特点：高度精简，适合快节奏阅读，聚焦核心信息
 * 适用于：轻小说、快节奏剧情、移动端适配
 */
export const threeColumnLayout = {
  layoutName: '三列极简布局（轻小说）',
  columns: 3,
  mirrorForRightSide: true,
  gap: 20,
  areas: [
    // 列1：核心身份 (100px)
    {
      column: 1,
      width: 100,
      align: 'center',
      components: [
        {
          type: ComponentTypes.AVATAR,
          props: {
            field: 'core.avatar',
            size: 70
          }
        },
        {
          type: ComponentTypes.NAME,
          props: {
            field: 'core.name',
            style: { fontSize: '18px', fontWeight: 'bold', marginTop: '8px' }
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

    // 列2：关键状态 (Flex 1)
    {
      column: 2,
      flex: 1,
      components: [
        {
          type: ComponentTypes.TEXT,
          props: {
            field: 'extensions.keyInfo',
            className: 'key-info',
            style: { fontSize: '14px', marginBottom: '8px' }
          }
        },
        {
          type: ComponentTypes.PROGRESS,
          props: {
            label: '好感',
            field: 'status.affection',
            color: 'var(--accent-color)',
            showValue: true,
            compact: true
          }
        },
        {
          type: ComponentTypes.PROGRESS,
          props: {
            label: '状态',
            field: 'status.condition',
            color: '#3498db',
            showValue: true,
            compact: true
          }
        }
      ]
    },

    // 列3：叙事 (Flex 2)
    {
      column: 3,
      flex: 2,
      components: [
        {
          type: ComponentTypes.NARRATIVE,
          props: {
            icon: '💭',
            field: 'narrative.innerMonologue',
            className: 'inner-monologue',
            maxLines: 4,
            style: { fontSize: '14px' }
          }
        },
        {
          type: ComponentTypes.ATTENTION,
          props: {
            field: 'narrative.attention',
            prefix: '→ '
          }
        }
      ]
    }
  ]
};
