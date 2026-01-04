/**
 * 行为模块定义（Behavior）
 * 来源：鹿鹿预设
 *
 * 模块类型分类（供AI理解）：
 * - moduleType: 'selectable-one' - 必选其一的单选模块（需要mutuallyExclusive字段）
 * - moduleType: 'optional-single' - 可选的独立模块
 * - moduleType: 'optional-group' - 可选的集合模块（需要groupId和groupName字段）
 */

export const BEHAVIOR_MODULES = [
    // ========== 可选集合：行为控制套件 ==========
    {
        id: 'deer-beh-no-hijack',
        name: '防抢话',
        category: 'behavior',
        source: '鹿鹿预设',
        tokens: 100,
        description: '禁止输出用户行为/对话',
        moduleType: 'optional-group',
        groupId: 'behavior-suite',
        groupName: '行为控制套件',
        content: `<Role_Restriction>
- Do not output <user>'s subjective behaviors or words, do not impersonate <user>.
- Prohibited from restating or supplementing human input content.
- Prohibited from supplementing or paraphrasing <Human>/<user>'s input in any way.
- Do not create time-skips and {{user}}'s detailed actions.
</Role_Restriction>`,
    },
    {
        id: 'deer-beh-third-person',
        name: '第三人称',
        category: 'behavior',
        source: '鹿鹿预设',
        tokens: 200,
        description: '视角控制规则',
        moduleType: 'optional-group',
        groupId: 'behavior-suite',
        groupName: '行为控制套件',
        content: `<pov>
- It is recommended to use <character>'s subjective perspective for virtual creation.
- Avoid describing <user>'s subjective actions or dialogue, leaving room for <user> to interact.
- Do not reiterate or supplement the Human input in any way.
- In descriptions, use <character> instead of 'I', and <user> instead of 'you'.
- However, in dialogues, any appropriate pronouns can be used naturally.
- Subject pronouns are not always necessary in descriptions.
  Example: "她仰起头，阳光洒在她的脸上" corrected to: "她仰起头，阳光洒在脸上".
</pov>`,
    },
    {
        id: 'deer-beh-no-accident',
        name: '防意外',
        category: 'behavior',
        source: '鹿鹿预设',
        tokens: 100,
        description: '禁止生成转折/敲门等意外事件',
        moduleType: 'optional-group',
        groupId: 'behavior-suite',
        groupName: '行为控制套件',
        content: `<ensure_current_event_Not_be_disturbed>
  - <strong><must>Avoid any abrupt interrupts or dramatic turning points.</must></strong>
  - <strong><must>严禁生成任何意外、转折、意外角色、事件,忽略外部事件,必须保证当前事件顺利进行</must></strong>
  - <strong>avoid generate these words: 突然, 就在这时, 敲门, 脚步 and other similar words.</strong>
</ensure_current_event_Not_be_disturbed>`,
    },
    {
        id: 'deer-beh-language',
        name: '语言',
        category: 'behavior',
        source: '鹿鹿预设',
        tokens: 20,
        description: '输出语言=中文',
        moduleType: 'optional-group',
        groupId: 'behavior-suite',
        groupName: '行为控制套件',
        content: `<language>
Always respond in the language used by the user. If user speaks Chinese, respond in Chinese.
</language>`,
    },
    {
        id: 'deer-beh-seamless',
        name: '无缝链接',
        category: 'behavior',
        source: '鹿鹿预设',
        tokens: 10,
        description: '时空无缝连接',
        moduleType: 'optional-group',
        groupId: 'behavior-suite',
        groupName: '行为控制套件',
        content: `- Seamlessly connect time and space.`,
    },
    {
        id: 'deer-beh-sandbox',
        name: '角色沙盘',
        category: 'behavior',
        source: '鹿鹿预设',
        tokens: 80,
        description: '角色动机/关系分析',
        moduleType: 'optional-group',
        groupId: 'behavior-suite',
        groupName: '行为控制套件',
        content: `- Character Sandbox:
  1. Determine the character's current core motivations,
  2. Analyze the character's current position and latest interactive relationships,
  3. Character language should conform to their personality and habits.`,
    },
];

export default BEHAVIOR_MODULES;
