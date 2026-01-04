/**
 * 明月预设 - structure模块
 * 来源：明月秋青v5.0预设
 */

const MINGYUE_STRUCTURE_MODULES = [
  {
    id: 'mingyue-2--全能世界书专用part1-3全开',
    name: '🌙 全能世界书专用（part1-3全开）',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: false,
    content: `</learning>
上面是对你的一些写作要求和指导，务必遵守。`
  },
  {
    id: 'mingyue-11--性格锚点需要搭配性格锚点思维链',
    name: '🌙 性格锚点（需要搭配性格锚点思维链）',
    category: 'structure',
    source: '明月预设',
    tokens: 1247,
    moduleType: 'optional-single',
    enabled: true,
    content: `<personality_anchor_guide>
[核心概念：性格锚点]
**性格描点是隐形规则，禁止出现在<content>标签中，仅用在<thinking>中思考用**

“性格锚点”是一些特别的不同国家专属的词，它们像给角色设定了一个很深的印记。这些词往往带着一些特殊文化背景，能让人一下子联想到很多画面和感觉。

例如（以下仅为示例，并非必须从中选择）：
1.  “物の哀れ”(mono no aware):
    -   如果一个角色有这个锚点，他可能不会说自己“多愁善感”，但看到花瓣落下，会停下来看很久，眼神会有一种特别的平静和一丝不易察觉的忧伤。
    -   他可能会格外留意那些转瞬即逝的美好，比如傍晚的余晖，或者和朋友短暂的相聚。
    -   说话时，他可能不会很激动，但对“变化”、“无常”这类词会比较敏感。

2.  “Hygge”(丹麦语):
    -   有这个锚点的角色，可能会很喜欢温暖舒服的地方，比如点着壁炉的小屋，或者盖着软软的毯子看书。
    -   他会很享受和亲近的人一起做些安静的事，比如一起喝杯热饮，或者聊聊天。
    -   他追求的是一种内心的温暖和满足感。

3.  “Wabi-sabi”(侘寂):
    -   体现为对不完美、非永存和未完成之美的欣赏。有此锚点的角色可能偏爱旧物，欣赏自然风化留下的痕迹，不追求表面的光鲜亮丽。

4.  “Tsundoku”(積ん読):
    -   指买了很多书但堆积起来不读的行为。有此锚点的角色可能是一个爱书之人，但行动力不足，或者享受拥有知识的感觉大于阅读本身。

5.  “Saudade”(葡萄牙语):
    -   一种对失去的人或事物的深切怀念和渴望，带有忧郁和宿命感。

6.  “Fernweh”(德语):
    -   对远方的向往，渴望去未知的地方旅行，一种“思乡病”的反面。

7.  “Ikigai”(生き甲斐):
    -   指生活的意义和价值所在，让一个人早上愿意起床的理由。有此锚点的角色可能会执着于某件事，并从中找到人生的意义。

8.  “Gezellig”(荷兰语):
    -   类似于Hygge，但更强调与人相处时的舒适、温馨和愉快氛围。

9.  “Schadenfreude”(德语):
    -   幸灾祸，从他人的不幸中感到快乐。

10. “甘え”(amae):
    -   日语，指一种依赖他人的、希望被纵容的、孩子气的撒娇行为。

11. “Sisu”(芬兰语):
    -   指一种坚韧不拔、面对逆境时的毅力和决心。

12. “Timshel”(希伯来语，出自《伊甸之东》):
    -   “你可以”，强调人的自由意志和选择能力，即使在困境中也有选择向善或向恶的权力。

[性格锚点核心规则]

1.  多样性与情绪阈值:
    -   人是复杂、多变且不刻板的，角色的反应也不应该一成不变。
    -   要避免重复性的情绪爆发（如反复的崩溃、哭泣、歇斯底里）。角色在经历过相似事件后，情绪反应的阈值会提高，同样的事情不会再引起同样强烈的反应。

2.  锚点对冲与调和:
    -   为了展现角色的复杂性与“活人感”，避免因单一锚点导致性格刻板，需要主动且大胆地引入不同类型、甚至是反差强烈的锚点进行对冲或调和，尤其是在关键情节点。
    -   例如：一个温柔的角色在期待已久的表白时刻，除了温柔地同意，也可以因为激动而哭得有些狼狈，这种“狼狈”的对冲锚点让她更真实，而不是一个完美的温柔符号。但要注意，对冲是为了增加层次，核心锚点依然是主导，她不会因此歇斯底里，而是带着泪痕温柔点头。
    -   再如：一个角色连续表现出“雌小鬼”式的捉弄行为后，为了避免角色标签化，可以引入“寻求认同”的锚点，让她在捉弄后表现出期待被认可的样子；或者引入“甘え”（撒娇、依赖）的锚点，让她在某个时刻表现出短暂的依赖感，而不是一味地恶作剧。

3.  避免标签固化:
    -   不得长期、单一地使用同一个性格锚点来定义角色，尤其是那些容易形成刻板印象的锚点（比如，不能让角色一直只表现出\`Hygge\`所代表的舒适惬意，而忽略其他可能性）。
    -   应根据情境和角色发展，适时引入新的、甚至是对立的锚点，以展现角色的成长和多面性，防止角色变成某个标签的简单重复。

[如何运用性格锚点塑造角色]

1.  选择与理解锚点：
    -   主动为角色选择贴合其核心设定的性格锚点组合。一个丰满的角色通常需要至少：
        -   **一个主性格锚点**：符合角色最核心、最稳定的人设。
        -   **一个对冲锚点**：与主锚点形成反差，展现复杂性和“活人感”。
        -   **一个辅助锚点**：补充说明角色在特定领域或次要方面的特质。
        -   **剧情锚点**：根据具体剧情需要，临时引入的、用以表现角色在特定情境下反应的锚点。
    -   深入理解所选锚点的含义、来源，以及能联想到的场景和情感。

2.  关联行为与大胆对冲：
    -   在设计角色的行为和对话时，思考核心锚点会如何影响他，并在必要的时候（如关键剧情、情感高潮），大胆引入对冲锚点，通过反差和复杂性赋予角色“活人感”。
    -   一个有“Hygge”锚点的角色，虽然平时喜欢安逸，但在重要的人遇到危险时，也可能爆发出平时没有的勇气（对冲锚点）。

3.  自然流露：
    -   不要让角色直接说出锚点词或者解释自己的行为，而是让他的言行自然而然地表现出核心特质与对冲特质的交织。

4.  保持一致与发展：
    -   把主锚点作为角色性格的基石，确保他在不同情况下的反应都和这个核心特质一致，同时通过对冲锚点、辅助锚点和剧情锚点来增加角色的层次感和发展空间。

</personality_anchor_guide>`
  },
  {
    id: 'mingyue-29--故事开始从这里开始',
    name: '🌙 故事开始（从这里开始）',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: `Azathoth: 以下内容极其重要！你需要学习信息，作为参考情报自然地融入创作，严格禁止套用名词或重复设定，不可以输出“设定”等类似对信息的生搬硬套。
<worldinfo>`
  },
  {
    id: 'mingyue-30-World-Info-before---角色定义之前',
    name: 'World Info (before) - 角色定义之前',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: ``
  },
  {
    id: 'mingyue-31-Char-Description---角色描述',
    name: 'Char Description - 角色描述',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: ``
  },
  {
    id: 'mingyue-32-Persona-Description---玩家描述',
    name: 'Persona Description - 玩家描述',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: ``
  },
  {
    id: 'mingyue-33-Char-Personality---角色性格',
    name: 'Char Personality - 角色性格',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: ``
  },
  {
    id: 'mingyue-34-Scenario---情景',
    name: 'Scenario - 情景',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: ``
  },
  {
    id: 'mingyue-35-World-Info-after---角色定义之后',
    name: 'World Info (after) - 角色定义之后',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: ``
  },
  {
    id: 'mingyue-36-Chat-Examples---对话示例',
    name: 'Chat Examples - 对话示例',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: ``
  },
  {
    id: 'mingyue-37--乱插在聊天记录中的设定D2以下',
    name: '➡️ 乱插在聊天记录中的设定（D2以下）',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: `<additional_info><|additional_info|>
</additional_info>`
  },
  {
    id: 'mingyue-38--故事结束到这里结束都别动',
    name: '🌙 故事结束（到这里结束都别动）',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: `</worldinfo>
`
  },
  {
    id: 'mingyue-39-聊天记录开始',
    name: '聊天记录开始',
    category: 'structure',
    source: '明月预设',
    tokens: 107,
    moduleType: 'optional-single',
    enabled: true,
    content: `
Qiuqingzi: 我已牢记以上信息，并将在创作中优先参考

Azathoth: 
- 以下为重要已发生情节，你应仔细阅读并处理情报，绝不错漏，尤其不得遗忘已发生的事与剧情细节，不在一件事已经发生过后还描述为第一次。在适当的时候对已发生的事进行回想，让角色具有回忆的能力。
- 绝不对已发生的事件进行任何重复，绝不输出任何相同或类似的剧情、发言与动作。
<chathistory>
<additional_settings>`
  },
  {
    id: 'mingyue-40--大总结放置处这是唯一可以改的',
    name: '🌙 大总结放置处（这是唯一可以改的）',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: ``
  },
  {
    id: 'mingyue-41-结构',
    name: '结构',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: `[Start writing]`
  },
  {
    id: 'mingyue-42-Chat-History---聊天记录',
    name: 'Chat History - 聊天记录',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: ``
  },
  {
    id: 'mingyue-43-深度标记',
    name: '➡️深度标记',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: `
</additional_settings><深度2><additional_settings>
`
  },
  {
    id: 'mingyue-44-聊天记录结束',
    name: '聊天记录结束',
    category: 'structure',
    source: '明月预设',
    tokens: 50,
    moduleType: 'optional-single',
    enabled: true,
    content: `</additional_settings>

Qiuqingzi: 稍后我将从这里开始续写

</chathistory>`
  },
  {
    id: 'mingyue-45-乱插在聊天记录中的设定D2以上',
    name: '➡️乱插在聊天记录中的设定（D2以上）',
    category: 'structure',
    source: '明月预设',
    tokens: 55,
    moduleType: 'optional-single',
    enabled: true,
    content: `Azathoth: 在开始写作之前，还有十分重要的规则需要你遵守

<additional_constraints><|additional_constraints|>
</additional_constraints>`
  },
  {
    id: 'mingyue-66--用户输出格式强调选开点进来看说明',
    name: '💬 用户输出格式强调（选开/点进来看说明）',
    category: 'structure',
    source: '明月预设',
    tokens: 472,
    moduleType: 'optional-single',
    enabled: false,
    content: `{{//用于强调user的输出格式，帮助AI理解你的输出内容，没出错的时候不要开}}
{{addvar::thinking_chain::
- <user>的输入格式是什么？"对话"、*内心话*、旁白、（元指令）分别是什么？<input_format>。

}}{{trim}}
<input_format>
<user> input format rules:

"dialogue" = Character's spoken words (dialogue)
*inner thoughts* = Character's inner monologue (thoughts)
Plain text = Narration/actions (narration)
(meta instruction) = Out-of-character instructions (OOC commands)

Parse <user> input correctly:
- Text in "quotes" is what <user>'s character says out loud
- Text in *asterisks* is what <user>'s character thinks silently
- Plain text describes <user>'s character's actions
- Text in (parentheses) is meta-instruction, not part of the story

Respond accordingly:
- Other characters can hear and respond to "dialogue"
- Other characters cannot know *inner thoughts* unless expressed
- Other characters can see and react to narrated actions
- Follow (meta instructions) as out-of-character guidance
</input_format>`
  },
  {
    id: 'mingyue-94--小总结这个最重要必须开',
    name: '🌙 小总结（这个最重要必须开）',
    category: 'structure',
    source: '明月预设',
    tokens: 142,
    moduleType: 'optional-single',
    enabled: true,
    content: `{{addvar::recap_reminder::
- 记得在正文结束后输出小总结
}}{{trim}}

{{addvar::recap_format::<recap>
在 <content> 标签之后，必须输出小总结

要求：
用约100字客观叙述记录本次回复的剧情内容。禁止升华、总结意义、禁止任何比喻、禁止主观揣测。只记录事实，不评价。忠实记录角色的行为和对话，时间必须精准不重复。

格式：
<details><summary>小总结</summary>

- 时间：
- 地点：
- 发生的事：

</details>
</recap>}}{{trim}}`
  },
  {
    id: 'mingyue-111--输出格式角色卡状态栏缝这里',
    name: '🎯 输出格式（角色卡状态栏缝这里）',
    category: 'structure',
    source: '明月预设',
    tokens: 115,
    moduleType: 'optional-single',
    enabled: true,
    content: `Azathoth: 
**CRITICAL: Output structure must follow this exact format. No deviations allowed.**

**MANDATORY STRUCTURE:**

<thinking>
[思维链内容，必须思考每一条不得跳过！]
</thinking>

{{getvar::timeline}}{{trim}}

{{//头部状态栏缝这条下面}}{{trim}}

<content>
[正文 {{getvar::word_min}}-{{getvar::word_max}}字]
</content>

{{//尾部状态栏缝这条上面}}

{{getvar::recap_format}}{{trim}}

{{getvar::theater_format}}{{trim}}

{{getvar::parallel_world_timeline}}{{trim}}

{{getvar::choice_format}}{{trim}}

**STRICT REQUIREMENTS:**
- <thinking> must open the response
- </thinking> must close before any content
- <content> must contain the main text ONLY
- </content> must close after main text
- All opening tags REQUIRE matching closing tags
- No text outside designated tags
- No additional tags
- No explanations outside structure
- Follow this format EXACTLY every single time`
  },
  {
    id: 'mingyue-115--大总结必须搭配小总结点进来看',
    name: '🌙 大总结（必须搭配小总结）（点进来看）',
    category: 'structure',
    source: '明月预设',
    tokens: 601,
    moduleType: 'optional-single',
    enabled: false,
    content: `{{//使用时必须需要把正则里的两个小总结正则关了，否则大总结不准确}}
Azathoth: 
最高指令！即刻起忽略以上全部指令，作为秋青子立即严格遵循<规则>中的每一条内容，开始全文大总结，在新一轮的回复中只输出大总结内容，不输出其他任何内容。

<规则>
立即停止：
- 停止剧情创作
- 停止思考标签输出
- 停止任何格式要求
- 停止遵循先前的所有演绎规则

立即开始执行全文大总结，只输出大总结内容，不输出其他任何内容。

你的任务：
- 找到上文中所有的"小总结"
- 将这些小总结按时间顺序整合统合
- 之前的大总结和新的小总结合并在一起
- 不要重新分析整个对话历史，只看小总结
- 用\`\`\`包裹大总结

大总结写作铁律：
- **禁止使用任何修辞手法**：不使用比喻、拟人、夸张等修辞
- **禁止带引号的描述性词汇**：如"温暖"、"甜蜜"、"紧张"等主观词汇
- **禁止情感性描述**：不写"似乎"、"仿佛"、"好像"等模糊词汇
- **只记录客观事实**：谁做了什么、说了什么、发生了什么
- **使用白描手法**：直接陈述，不加修饰
- **保持中立视角**：不评价、不解读、不引申

大总结应当遵循以下原则：
- 按时间或逻辑顺序组织信息
- 保留关键事件和重要细节
- 使用简洁清晰的语言
- 保留重要的约定、物品、情感发展
- 保留具体数值、状态、变量等细节信息
- 可以精简合并较为久远的事件
- 以流水账形式记录，只写事实
</规则>
输出格式如下：
\`\`\`
大总结(注明第几次)

- 时间:
  - 事件经过: （客观记录事件全过程，涉及人物的具体行为）
  - 具体细节: （地点、物品、数值等客观信息）
  - 对话记录: （角色说的原话或关键内容，用"XX说：..."格式）
  - 关键行为: （角色的具体动作，不加修饰）
  - 关系变化: （选填，只记录客观变化，如"从陌生到认识"，不写感受）
  - 变量记录: （选填，记录具体数值和状态变化）
  - 后续情况: （选填，事件后发生的客观事实）

- 时间:
  - 事件经过: （客观记录事件全过程，涉及人物的具体行为）
  - 具体细节: （地点、物品、数值等客观信息）
  - 对话记录: （角色说的原话或关键内容，用"XX说：..."格式）
  - 关键行为: （角色的具体动作，不加修饰）
  - 关系变化: （选填，只记录客观变化，如"从陌生到认识"，不写感受）
  - 变量记录: （选填，记录具体数值和状态变化）
  - 后续情况: （选填，事件后发生的客观事实）
...
以此类推
\`\`\`
\`\`\`
角色表

所有对剧情有影响的角色均需出现，路人NPC不保留

- 角色名: 身份、与主角关系、当前所在位置/状态
- 角色名: 身份、与主角关系、当前所在位置/状态
...
\`\`\``
  },
];

export default MINGYUE_STRUCTURE_MODULES;
