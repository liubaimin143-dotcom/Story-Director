/**
 * 角色卡片动态网格布局系统 - 类型定义
 *
 * 设计理念：
 * - 列数完全可配置（3列、4列、6列等）
 * - 每列内容通过组件配置动态渲染
 * - 支持左右镜像布局
 * - 不同小说项目可使用不同布局模板
 */

/**
 * @typedef {Object} ComponentConfig
 * @property {string} type - 组件类型 (avatar|name|stats|progress|text|badge|custom)
 * @property {Object} props - 组件属性
 * @property {string} [props.label] - 标签文本
 * @property {string} [props.field] - 数据字段路径 (如: 'core.name', 'stats.height')
 * @property {string} [props.icon] - 图标
 * @property {Function} [props.formatter] - 值格式化函数
 * @property {string} [props.className] - 自定义样式类
 */

/**
 * @typedef {Object} ColumnConfig
 * @property {number} column - 列索引 (1-based)
 * @property {number} [width] - 固定宽度 (px)
 * @property {number} [flex] - 弹性比例 (与width互斥)
 * @property {'left'|'center'|'right'} [align] - 水平对齐
 * @property {ComponentConfig[]} components - 该列要渲染的组件列表
 */

/**
 * @typedef {Object} CardLayoutConfig
 * @property {string} layoutName - 布局名称
 * @property {number} columns - 总列数
 * @property {boolean} [mirrorForRightSide] - 右侧是否镜像布局
 * @property {number} [gap] - 列间距 (px)
 * @property {ColumnConfig[]} areas - 列配置数组
 */

/**
 * @typedef {Object} CharacterCore
 * @property {string} id - 角色ID
 * @property {string} name - 角色姓名
 * @property {string} avatar - 头像URL
 * @property {string} mood - 心情状态
 * @property {string} [profession] - 职业
 * @property {string} [selfPraise] - 自夸短句
 */

/**
 * @typedef {Object} CharacterData
 * @property {CharacterCore} core - 核心字段（所有小说通用）
 * @property {Object} extensions - 扩展字段（根据小说类型动态）
 * @property {Object} [stats] - 统计数据（身体数据、战斗力等）
 * @property {Object} [status] - 状态值（进度条类数据）
 * @property {Object} [narrative] - 叙事信息（内心独白、注意力等）
 * @property {string} renderConfigKey - 使用的布局配置key
 */

export const LayoutTypes = {
  SIX_COLUMN: 'six-column',
  FOUR_COLUMN: 'four-column',
  THREE_COLUMN: 'three-column',
  CUSTOM: 'custom'
};

export const ComponentTypes = {
  AVATAR: 'avatar',           // 头像
  NAME: 'name',               // 姓名
  TEXT: 'text',               // 文本
  BADGE: 'badge',             // 标签/徽章
  STATS: 'stats',             // 统计数据列表
  PROGRESS: 'progress',       // 进度条
  SPECIAL: 'special',         // 特殊标记框
  NARRATIVE: 'narrative',     // 叙事文本
  ATTENTION: 'attention',     // 注意力指向
  CUSTOM: 'custom'            // 自定义组件
};
