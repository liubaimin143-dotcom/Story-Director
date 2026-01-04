/**
 * Mock 角色数据
 *
 * 演示不同布局配置下的数据结构
 */

import { LayoutTypes } from '../types/cardLayout';

/**
 * 六列布局示例数据 - 现代都市小说
 */
export const modernNovelCharacters = [
  {
    core: {
      id: 'char-001',
      name: '李思雨',
      avatar: '/avatars/li-siyu.jpg',
      mood: '不悦',
      profession: '总裁秘书',
      selfPraise: '"优雅与智慧的化身"'
    },
    stats: {
      height: 168,
      weight: 54,
      measurements: { bust: 93, waist: 60, hips: 90 },
      underwear: 'D93/W60',
      outfit: '灰色裙装',
      footwear: '10cm高跟鞋',
      scent: '淡香水味',
      posture: '端庄挺拔'
    },
    extensions: {
      specialAbility: '嘴穴 Lv.1 15%'
    },
    status: {
      submission: 45,
      intimacy: 30,
      dominance: 15
    },
    narrative: {
      innerMonologue: '"蠢货...不过也有几分可爱"',
      attention: '李佳茜『草包』',
      comment: '表面冷淡，内心动摇'
    },
    renderConfigKey: LayoutTypes.SIX_COLUMN
  },
  {
    core: {
      id: 'char-002',
      name: '林婉儿',
      avatar: '/avatars/lin-waner.jpg',
      mood: '害羞',
      profession: '实习生',
      selfPraise: '"努力上进的小绵羊"'
    },
    stats: {
      height: 162,
      weight: 48,
      measurements: { bust: 85, waist: 58, hips: 86 },
      underwear: 'B85/W58',
      outfit: '白衬衫黑短裙',
      footwear: '5cm单鞋',
      scent: '樱花香',
      posture: '微微低头'
    },
    extensions: {
      specialAbility: '未开发'
    },
    status: {
      submission: 65,
      intimacy: 55,
      dominance: -10
    },
    narrative: {
      innerMonologue: '"前辈好厉害...我要加油"',
      attention: '主角',
      comment: '天真烂漫，易于引导'
    },
    renderConfigKey: LayoutTypes.SIX_COLUMN
  }
];

/**
 * 四列布局示例数据 - 修仙小说
 */
export const cultivationNovelCharacters = [
  {
    core: {
      id: 'char-101',
      name: '云霄仙子',
      avatar: '/avatars/yunxiao.jpg',
      mood: '平静'
    },
    extensions: {
      realm: '元婴期',
      sect: '天剑宗',
      specialAbility: '冰灵根',
      technique1: '冰封千里',
      technique2: '剑气纵横'
    },
    stats: {
      spiritualPower: 8500,
      combatPower: 9200,
      cultivation: 78
    },
    status: {
      hp: 85,
      mp: 72,
      affection: 45,
      trust: 60
    },
    narrative: {
      innerMonologue: '"此子天赋异禀，或可成就大道"',
      attention: '主角',
      currentAction: '静坐调息'
    },
    renderConfigKey: LayoutTypes.FOUR_COLUMN
  },
  {
    core: {
      id: 'char-102',
      name: '紫萱仙子',
      avatar: '/avatars/zixuan.jpg',
      mood: '欣喜'
    },
    extensions: {
      realm: '金丹期',
      sect: '百花谷',
      specialAbility: '木灵根+特殊体质',
      technique1: '百花齐放',
      technique2: '生生不息'
    },
    stats: {
      spiritualPower: 6800,
      combatPower: 7100,
      cultivation: 92
    },
    status: {
      hp: 95,
      mp: 88,
      affection: 75,
      trust: 80
    },
    narrative: {
      innerMonologue: '"师兄今日格外好看呢~"',
      attention: '主角',
      currentAction: '采集灵药'
    },
    renderConfigKey: LayoutTypes.FOUR_COLUMN
  }
];

/**
 * 三列布局示例数据 - 轻小说
 */
export const lightNovelCharacters = [
  {
    core: {
      id: 'char-201',
      name: '樱井美咲',
      avatar: '/avatars/sakurai.jpg',
      mood: '开心'
    },
    extensions: {
      keyInfo: '学生会长 · 优等生'
    },
    status: {
      affection: 68,
      condition: 85
    },
    narrative: {
      innerMonologue: '"呐，今天也要一起回家吗？"',
      attention: '主角'
    },
    renderConfigKey: LayoutTypes.THREE_COLUMN
  }
];

/**
 * 获取指定布局类型的Mock数据
 */
export function getMockCharacters(layoutType) {
  switch (layoutType) {
    case LayoutTypes.SIX_COLUMN:
      return modernNovelCharacters;
    case LayoutTypes.FOUR_COLUMN:
      return cultivationNovelCharacters;
    case LayoutTypes.THREE_COLUMN:
      return lightNovelCharacters;
    default:
      return modernNovelCharacters;
  }
}
