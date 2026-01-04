# 动态网格角色卡片系统

## 📋 概述

这是一个高度灵活的角色卡片布局系统，支持任意列数配置（3列、4列、6列等），专为适配不同类型的小说而设计。

## 🎯 核心特性

- ✅ **列数可变**: 从3列到任意列数，完全可配置
- ✅ **组件化**: 可复用的原子组件，按需组合
- ✅ **布局模板**: 预设三种布局（现代都市6列/修仙4列/轻小说3列）
- ✅ **左右镜像**: 自动处理左右卡片的布局反转
- ✅ **数据分层**: 核心字段 + 扩展字段，适配不同小说类型

## 📁 文件结构

```
CharacterCard/
├── DynamicCard.jsx          # 动态网格卡片主组件
├── DynamicCard.css          # 卡片样式
├── FieldComponents.jsx      # 可复用字段组件库
├── FieldComponents.css      # 字段组件样式
├── index.js                 # 导出文件
└── README.md               # 本文档
```

## 🚀 快速开始

```jsx
import { DynamicCard } from '@/components/CharacterCard';
import { getLayoutConfig } from '@/config/layouts';
import { LayoutTypes } from '@/types/cardLayout';

// 1. 准备角色数据
const character = {
  core: {
    id: 'char-001',
    name: '李思雨',
    avatar: '/avatars/li-siyu.jpg',
    mood: '不悦'
  },
  stats: { height: 168, weight: 54 },
  status: { intimacy: 45 },
  narrative: { innerMonologue: '"蠢货..."' }
};

// 2. 获取布局配置
const layout = getLayoutConfig(LayoutTypes.SIX_COLUMN);

// 3. 渲染卡片
<DynamicCard
  character={character}
  layoutConfig={layout}
  side="left"
/>
```

## 🎨 可用组件

| 组件 | 用途 | 示例配置 |
|------|------|---------|
| `avatar` | 圆形头像 | `{ type: 'avatar', props: { field: 'core.avatar', size: 64 } }` |
| `name` | 角色姓名 | `{ type: 'name', props: { field: 'core.name' } }` |
| `text` | 通用文本 | `{ type: 'text', props: { field: 'core.profession' } }` |
| `badge` | 徽章标签 | `{ type: 'badge', props: { field: 'core.mood', icon: '😊' } }` |
| `stats` | 数据列表 | `{ type: 'stats', props: { items: [...] } }` |
| `progress` | 进度条 | `{ type: 'progress', props: { field: 'status.intimacy', label: '亲密度' } }` |
| `special` | 特殊标记框 | `{ type: 'special', props: { field: 'extensions.ability' } }` |
| `narrative` | 叙事文本 | `{ type: 'narrative', props: { field: 'narrative.innerMonologue', icon: '💭' } }` |
| `attention` | 注意力指向 | `{ type: 'attention', props: { field: 'narrative.attention' } }` |

## 🔧 创建自定义布局

在 `src/config/layouts/` 下创建新文件：

```javascript
// myNovelLayout.js
export const myNovelLayout = {
  layoutName: '我的小说布局',
  columns: 5,
  mirrorForRightSide: true,
  gap: 16,
  areas: [
    {
      column: 1,
      width: 100,  // 固定宽度
      align: 'center',
      components: [
        { type: 'avatar', props: { field: 'core.avatar', size: 70 } },
        { type: 'name', props: { field: 'core.name' } }
      ]
    },
    {
      column: 2,
      flex: 1,  // 弹性宽度
      components: [
        // 你的组件配置...
      ]
    }
    // ...更多列
  ]
};
```

## 📊 数据结构规范

```javascript
{
  // 核心字段 - 所有小说通用
  core: {
    id: string,
    name: string,
    avatar: string,
    mood: string
  },

  // 扩展字段 - 小说特定
  extensions: {
    [key: string]: any
  },

  // 统计数据
  stats: {
    [key: string]: any
  },

  // 状态值 (0-100)
  status: {
    [key: string]: number
  },

  // 叙事信息
  narrative: {
    innerMonologue?: string,
    attention?: string
  }
}
```

## 💡 最佳实践

### ✅ 推荐做法

1. **使用布局模板**: 为每个小说项目选择合适的布局模板
2. **扩展字段分层**: 核心信息放 `core`，特定数据放 `extensions`
3. **Formatter函数**: 使用 `formatter` 格式化显示值
4. **合理列数**: 建议 3-6 列，避免过于复杂

### ❌ 避免做法

1. 不要在角色数据中硬编码布局信息
2. 避免创建过多列（超过8列会影响可读性）
3. 不要直接修改预设布局，应创建新布局

## 🔄 切换布局示例

```jsx
// 根据小说类型动态选择
const layoutTypeMap = {
  'modern-romance': LayoutTypes.SIX_COLUMN,
  'cultivation': LayoutTypes.FOUR_COLUMN,
  'light-novel': LayoutTypes.THREE_COLUMN
};

const novelType = 'modern-romance'; // 从配置获取
const layout = getLayoutConfig(layoutTypeMap[novelType]);
```

## 🎭 预设布局对比

| 布局 | 列数 | 适用场景 | 特点 |
|------|------|---------|------|
| **六列** | 6 | 现代都市、成人向 | 信息丰富，包含身体数据、状态、叙事 |
| **四列** | 4 | 修仙、玄幻 | 平衡实用，聚焦修为、战力、好感度 |
| **三列** | 3 | 轻小说、移动端 | 极简清爽，快节奏阅读 |

## 📝 完整配置示例

详见：
- `src/config/layouts/sixColumnLayout.js` - 六列布局
- `src/config/layouts/fourColumnLayout.js` - 四列布局
- `src/config/layouts/threeColumnLayout.js` - 三列布局
- `src/data/mockCharacters.js` - Mock数据示例

## 🐛 常见问题

**Q: 如何添加自定义字段？**
A: 在角色数据的 `extensions` 中添加，然后在布局配置中引用 `field: 'extensions.yourField'`

**Q: 如何修改列宽？**
A: 使用 `width` (固定像素) 或 `flex` (弹性比例)，两者互斥

**Q: 左右镜像如何工作？**
A: 设置 `mirrorForRightSide: true`，右侧卡片会自动反转 `areas` 数组顺序

**Q: 如何扩展新组件？**
A: 在 `FieldComponents.jsx` 中添加组件并注册到 `componentMap`

## 📚 相关文档

- [UI需求文档](../../../设计/UI需求文档.md) - 完整的UI设计规范
- [类型定义](../../types/cardLayout.js) - JSDoc类型定义
- [布局配置](../../config/layouts/) - 预设布局配置
