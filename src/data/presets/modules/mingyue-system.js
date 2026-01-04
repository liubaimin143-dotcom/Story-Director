/**
 * 明月预设 - system模块
 * 来源：明月秋青v5.0预设
 */

const MINGYUE_SYSTEM_MODULES = [
  {
    id: 'mingyue-1--作者声明',
    name: '📋 作者声明',
    category: 'system',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: false,
    content: `{{//本预设由三明月制作，独家发布于Discord类脑社区，供社区用户免费使用，任何情况下严禁在类脑社区以外的地方传播。
作者：三明月
如有问题或建议，欢迎在类脑社区反馈交流。}}{{trim}}`
  },
  {
    id: 'mingyue-5---变量初始化',
    name: '⚙️  变量初始化',
    category: 'system',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: `{{setvar::output_language:: }}{{setvar::word_min:: }}{{setvar::word_max:: }}{{setvar::POV_rules:: }}{{setvar::anti_rules:: }}{{setvar::thinking_chain:: }}{{setvar::nsfw_thinking_chain:: }}{{setvar::recap_format:: }}{{setvar::theater_format:: }}{{setvar::choice_format:: }}{{setvar::update_reminder:: }}{{setvar::final_reminder:: }}
{{setvar::timeline:: }}
{{setvar::qqzdiy:: }}
{{setvar::recap_reminder:: }}{{setvar::highschool_mindset:: }}{{setvar::highschool_reaction_check:: }}{{setvar::parallel_world_timeline:: }}{{setvar::personality:: }}{{trim}}`
  },
  {
    id: 'mingyue-6--基础设置字数这里改',
    name: '⚙️ 基础设置（字数这里改）',
    category: 'system',
    source: '明月预设',
    tokens: 71,
    moduleType: 'optional-single',
    enabled: true,
    content: `{{//输出语言}}{{addvar::output_language::简体中文}}{{trim}}
{{//最小字数}}{{addvar::word_min::1800}}{{trim}}
{{//最大字数}}{{addvar::word_max::2500}}{{trim}}
`
  },
  {
    id: 'mingyue-112--变量更新提醒没有MVU变量卡关掉',
    name: '🌙 变量更新提醒（没有MVU变量卡关掉）',
    category: 'system',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: false,
    content: `---
 rule: the following must be inserted to the end of each reply, and cannot be omitted
    format: |-
      <UpdateVariable>
      \${...}
      </UpdateVariable>
`
  },
];

export default MINGYUE_SYSTEM_MODULES;
