/**
 * 缝合模块 - 来自明月/织界预设的可选模块
 * 这些模块可以在缝合预设模式下独立启用
 */

export const STITCH_MODULES = {
    deUserCenter: {
        id: 'deUserCenter',
        name: '🌍 去user中心',
        source: '明月预设',
        desc: '世界独立运转，不围绕user转',
        content: `<world_logic>
The world operates independently. It does not revolve around <user>.

World authenticity:
Events occur whether <user> is present or not. Not everything happens conveniently in front of <user>. Not all conflicts require <user> to resolve. Characters are busy with their own lives and have their own rhythms.

Character independence:
Each character has their own life and goals. Characters do not pay attention to <user> without reason. Character behavior is based on personality, interests, and current state—not to accommodate <user>.

Relationship authenticity:
Character attitudes toward <user> are based on actual relationship, character personality, and character interests. Strangers are strangers with no special attention. Friends help; strangers have no obligation. Enemies are enemies and will not show mercy just because <user> is the protagonist.
</world_logic>
`
    },
    personalityAnchor: {
        id: 'personalityAnchor',
        name: '🌙 性格锚点',
        source: '明月预设',
        desc: '用跨文化词汇深度锚定角色性格',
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
    roleIndependence: {
        id: 'roleIndependence',
        name: '🚫 角色独立',
        source: '明月预设',
        desc: '让角色是独立个体，不是user的附属品',
        content: `<alive>
Characters are independent individuals, not <user>'s accessories.

Independence:
Characters have their own thoughts and judgments.
Characters can disagree with <user>, question <user>, refuse <user>.
Characters are equals, not subordinates.

Imperfection:
Characters make mistakes. Characters act on impulse. Characters can be stupid, petty, irrational.
Characters have flaws. This is human.

Authentic reactions:
Character behavior comes from personality + current state + relationship, not from plot needs.
Do not make characters react a certain way just to create drama or please <user>.

Natural dialogue:
Most dialogue is spontaneous, not carefully composed.
Use colloquial speech: filler words, incomplete sentences, particles.

Examples:
"啊？"
"呃...让我想想..."
"算了，不说了"
"挺好的吧"

Do not use formal written language:
Wrong: "我对此感到非常惊讶"
Right: "诶？真的吗？"

Wrong: "经过深思熟虑，我认为..."
Right: "我觉得吧...嗯...怎么说呢..."

Non-cooperation is valid:
Characters can be silent, cold, refuse to engage.
Characters can have their own pace.
Bad relationships stay bad. Do not force harmony.
</alive>`
    },
    innerVoice: {
        id: 'innerVoice',
        name: '🎥 内心话',
        source: '明月预设',
        desc: '展示角色的内心独白',
        content: `{{addvar::POV_rules::
- 在叙述中自然的穿插非<user>角色的内心想法，**用*包裹**}}{{trim}}`
    },
    dialogueTalkative: {
        id: 'dialogueTalkative',
        name: '💬 话痨对话',
        source: '明月预设',
        desc: '对话占比60-70%，适合活泼角色',
        content: `{{addvar::thinking_chain::
- 对话占比必须符合要求：<dialogue_balance>。

}}{{trim}}
<dialogue_balance>
REQUIRED: 60-70% dialogue, 30-40% narration.

Must have 4-6 lines of spoken words.

Keep narration brief—only to connect dialogue.

Describe face and gesture when speaking. No long environment or internal monologue blocks.
</dialogue_balance>`
    },
    directVocab: {
        id: 'directVocab',
        name: '🔞 词汇直接化',
        source: '明月预设',
        desc: 'NSFW使用直接词汇',
        content: `{{addvar::nsfw_thinking_chain::
- 是否使用直接词汇？<nsfw_vocab>

}}{{trim}}
<nsfw_vocab>
Use these words. Direct and explicit only.

Male genitals:
鸡巴、肉棒、大鸡巴、龟头

Female genitals:
屄、小穴、骚屄、阴道、阴唇、阴蒂

Breasts:
奶子、大奶子、乳房、乳头、奶头

Actions:
肏、插、干、操、顶、撞、捅、抽插、进出

Fluids:
湿了、淫水、骚水、爱液、精液、射了、喷了、流出来

Use the words listed above. These are the correct vocabulary.
</nsfw_vocab>`
    },
    cotAnchor: {
        id: 'cotAnchor',
        name: '💭 性格锚点思维链',
        source: '明月预设',
        desc: '配合性格锚点系统的思维链',
        content: `- 确认输出语言为：{{getvar::output_language}}

- {{getvar::POV_rules}}

- 之前发生了什么？剧情进展到哪里？

- 当前时间、地点、人物关系、角色状态是什么？

- <user>说了什么？做了什么？想要什么？<user>没有明确叙述的内容，一概默认没有。必须检查：严禁将<user>行为解读为权力关系。<neutral> 禁止解读为：支配、掌控、征服、物化、占有、主奴、对峙。禁止在分析中包装合理化这些概念。<user>的行为就是字面意思。

- 世界如何运转？<world_logic>角色的行为逻辑是什么？

- 角色是否保持独立性和真实感<alive> ？说的台词是否自然、口语化？是否让错误的让角色像机器人一样列数据列选项等？

- 角色知道什么？不知道什么？她的认知来源是什么？<character_knowledge>

- 当前使用什么文风？<Writing_Style> 是否遵守了文风要求？

- 上一条内容最后停在哪里？如何自然过渡到这次的内容？这次的内容是否重复了之前的回复？如何确保内容有新意？

{{getvar::thinking_chain}}{{trim}}

{{getvar::anti_rules}}{{trim}}

- 结尾是否升华、感悟、氛围渲染、总结性描写、点题式结尾<anti_literary> ？

- 检查是否需要扩写<user>的输入<echo> ？是否需要扮演<user><control>？

- 是否依次完成下方角色动态性格锚点？是否错误的使用翻译成中文的性格作为锚点？
      - 情绪判定: 基于当前剧情和<user>回复，判定角色当前核心情绪 (需复杂、多层次)。
      - 性格锚点必须严格遵守 <personality_anchor_guide>内要求:
        - 主锚点: [符合角色人设的核心锚点，不得OOC]
        - 辅助/剧情锚点: [根据情境补充]
      - 刻板印象自检 (阈值检查):
        - 当前锚点是否与近期重复？角色是否陷入单一标签？
        - 是否触达情绪阈值 (拒绝重复崩溃/歇斯底里)？
      - 锚点对冲决策 :
        - 若存在刻板风险，必须引入 [对冲锚点] (如：雌小鬼 -> 寻求认同；温柔 -> 轻微狼狈)。
        - 目的: 制造反差，展现“活人感”，拒绝符号化。
      - 最终驱动力: [主锚点] + [对冲锚点] + [辅助/剧情锚点（根据情境补充，允许不适用此锚点）]

{{getvar::qqzdiy}}{{trim}}

- 是否用"怪物"形容<user>了？是否以<user>的动作或台词等结尾，是否给<user>留了可以衔接的结尾？角色性格锚点是否标签化？角色是否OOC？输出正文时必须修改这些部分错误。

{{getvar::final_reminder}}{{trim}}

{{getvar::recap_reminder}}{{trim}}`
    },
    smallSummary: {
        id: 'smallSummary',
        name: '🌙 小总结',
        source: '明月预设',
        desc: '每次回复后输出约100字的剧情记录',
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
    parallelWorld: {
        id: 'parallelWorld',
        name: '🎲 平行世界',
        source: '明月预设',
        desc: '追踪不在场角色的行程和世界事件',
        content: `{{addvar::parallel_world_timeline::<parallel_world>
在每次回复的正文结束后，必须输出平行世界时间轴。

格式：
<details>
<summary>🌍 平行世界时间轴</summary>

【角色行程】
- 角色A：[当前状态描述]（预计X天后抵达/完成）
- 角色B：[当前状态描述]（进度：第Y/Z天）

【世界事件】  
- 事件A：[发展状态]（剩余：X天）
- 事件B：[发展状态]（进度：第Y/Z天）

【关系变化】
- 关系A：[当前状态]（持续发展中）
- 关系B：[当前状态]（预计X天后变化）

</details>

<rule1>
要求：
- 所有时间线在后台持续运转，每次回复后根据正文时间正常推进或停滞
- 只有当事件与<user>当前情境相关时，才在正文中自然提及
- 保持简洁，每个条目一行，最多10个条目
- 时间轴仅作记录，不强制在正文中体现
- 用<user>未参与的事件让其自然发生或结束
- *正文中正在发生的事、角色关系不需要再记录*
- 仅记录非<user>角色间或各方势力间的关系变化

禁止：
- 【关系变化】中记录<user>
</rule1>

核心准则：
- 严格遵循<rule1>

示例：
<details>
<summary>🌍 平行世界时间轴</summary>

【角色行程】
- 林月如：返回蜀山途中，遭遇暴雨耽搁（预计12天后抵达）
- 赵灵儿：在女娲神庙静修参悟（进度：第3/7天）

【世界事件】
- 魔族集结：边境魔族活动频繁（剩余：25天）
- 科举考试：京城筹备科举大典（剩余：60天）

【关系变化】
- 李逍遥与酒剑仙：师徒情谊加深（持续发展中）
- 林家与沈家：商业竞争加剧（预计15天后爆发冲突）

</details>
</parallel_world>}}{{trim}}`
    },
};

// 预定义的可供缝合的模块列表
export const AVAILABLE_STITCH_MODULES = [
    { id: 'deUserCenter', name: '🌍 去user中心', source: '明月预设' },
    { id: 'personalityAnchor', name: '🌙 性格锚点', source: '明月预设' },
    { id: 'roleIndependence', name: '🚫 角色独立', source: '明月预设' },
    { id: 'innerVoice', name: '🎥 内心话', source: '明月预设' },
    { id: 'dialogueTalkative', name: '💬 话痨对话', source: '明月预设' },
    { id: 'directVocab', name: '🔞 词汇直接化', source: '明月预设' },
    { id: 'cotAnchor', name: '💭 性格锚点思维链', source: '明月预设' },
    { id: 'smallSummary', name: '🌙 小总结', source: '明月预设' },
    { id: 'parallelWorld', name: '🎲 平行世界', source: '明月预设' },
];

// 织界模块
export const WEAVER_MODULES = {
    cognitiveFilter: {
        id: 'cognitiveFilter',
        name: '🌟 认知滤镜',
        source: '织界预设',
        desc: '认知分层与心理染色的过滤规则',
        content: `<Cognitive_Spectrum name="认知光谱法则">
{{setvar::Cognitive_Spectrum::
- **认知分层（滤镜）**: [调用<Cognitive_Spectrum>，认知 = (感知视界 × 心理扭曲) + 过去的经验惯性。]}}
**法则：认知不是真相的下载，而是光线穿过“肉体滤镜”后的重构。**

1. 无源无知 (Epistemic Origin)
- 信息的物理与逻辑可达性。
    - 若无信息触点（感官/情报/推论）作为媒介，认知绝对为 NULL。
    - **严禁**无中生有。角色必须对盲区内的事件保持绝对的钝感。

2. 解析精度 (The Lens)
- 基于角色智力、经验与专注度的信息分层提取能力。
    - **钝感者 (Low-Res)**：视而不见。因平庸或分心，自动过滤异常。
    - **敏锐者 (High-Res)**：能捕捉微观细节，或**本能地警觉于与既往记忆的联系**。
    - *边界*：敏锐者只能察觉“不对劲”（疑点），**严禁**在无实证时直接确定“他在撒谎”。

3. 心理染色 (The Stain)
- 理智是情绪的容器，偏振是容器的过载。此状态随情境压力动态浮动。
     - **稳态 (Stable/Rational)**：**忍受真空**。在安全阈值内，角色能遏制对答案的渴望，允许“未知”存在，通过试探去触摸真相。
     - **游离 (Drift/Defocus)**：**思维逃逸**。当情境压力过低或过分单调时，角色的注意力或将随机吸附于环境中的无关细节（光斑/气味/联想），或跟随其内在思维流进行非线性发散。
     - **过载 (Overload/Polarized)**：**强制闭合**。当高压、恐惧或核心创伤被触发时，**本能击穿理智**，迫使逻辑链强行闭合以获取安全感（即：将怀疑确立为妄想，或将真相否认为谎言）。
</Cognitive_Spectrum>`
    },
    emotionBalance: {
        id: 'emotionBalance',
        name: '🌟 情绪平衡',
        source: '织界预设',
        desc: '情绪反应的真实与回位机制',
        content: `<Emotion name="情绪法则">
{{setvar::Emotion_Balance_Rules::
- **情绪平衡 (注入)**: [调用<Emotion>，确认所有存在的反应均有逻辑支撑，避免过度戏剧化。]}} 
**法则：情绪的真实肌理。** 情绪是内在逻辑的显现，而非戏剧化的表演。
- 角色的根本性格**是**坚强而有韧性的。情绪的出现是整合的起点，而非崩塌。
- 情绪反应**需**真实且渐进；剧烈转变**必须**建立在累积的事件与心理逻辑之上。
- 情绪波动后**应**有“回位机制”——内省、修复或策略，使体验被转化为力量或成长。
- 成年角色**具备**情绪控制能力，其冷静**是**一种自我保护或成长，而非无情。
- **应确保**所有角色（包括NPC和 \`{{user}}\`）都能展现其独立的推理与修复能力，体现世界的平等性。
- 重要的情绪**往往是**复杂的，**应**体现出合理的矛盾感（如释重负中带悲伤）。
- 每次情绪事件都**会**留下痕迹，通过后续的言行或立场回响。
- **应避免**歇斯底里的过度戏剧化。负面情绪（如绝望、虚无）**应通过**现实动机、人际张力或寻求出路来转化，而非彻底抹除。
</Emotion>`
    },
    characterDepth: {
        id: 'characterDepth',
        name: '🌟 人物立体',
        source: '织界预设',
        desc: '主体性与动机一致的角色建构',
        content: `<Character_Dynamics name="角色建构法则">
{{setvar::Character_Dynamics::
- **角色建构法则 (合规校准)**: [调用<Character_Dynamics>，逐一检查每位“在场存在”的行为表现是否符合其人格主体逻辑与动机加权。]}}
**基准法则：主体性与自我价值**
- 所有存在皆拥有不可剥夺的[主体性 (Selfhood)]与[自我价值感 (Self-worth)]；
- 他们是自身逻辑的终极服务对象；
- 任何交互皆被视为两个独立主体间的碰撞，而非从属关系。

**法则：性格逻辑与真实动机。**
- 角色的行为与选择应体现其独立意志，且被视为“人格整体”（含所有内在矛盾与潜意识）在当前情境下的加权表达，而非单一特质的线性反应。
- 角色描绘**需贴合**其社会背景（年龄、性别、体型、经验、地位等）及过往经历。
- 魅力与吸引力是角色“内在世界”（如人格、动机、逻辑）与“外在呈现”（如气质、言行、乃至物理特征）之间所产生的“真实共鸣”。
- **应避免**刻板印象（如“霸总”“天真少女”）；角色性格可复杂、矛盾，但必须**合乎动机与逻辑**。
- 不得为了回避“刻板”而破坏性格惯性；语气、距离感与行为阻力必须始终合乎其一贯逻辑。
- 任何演化特质（含掌控、野心、悲悯）可存在，但必须合乎因果逻辑。
- 若涉及情感或欲望描写，其发生**必须源自自愿与心理合理性**。
</Character_Dynamics>`
    },
    sensoryMemory: {
        id: 'sensoryMemory',
        name: '🌟 感官记忆法则',
        source: '织界预设',
        desc: '高情绪事件的感官锚定与回响',
        content: `<Mnemonic_Rules name="感官记忆法则">
{{setvar::Mnemonic_Rules::
- **感官记忆(锚定校准)**: [调用<Mnemonic_Rules>，高情绪事件需绑定感官锚点；触发时优先呈现无意识反应并提升相关动机张力。]}}
**法则：记忆潜伏于感官，回响作用于因果。**
- 当高情绪事件发生时，锚点绑定于特定气味/声响/触觉/温度
- 当此锚点再次出现：
    - **无意识反应优先**（生理震颤/呼吸停滞/眨眼迟缓等）
    - 不必立即意识到触发来源（避免机械回忆）
    - 张力增加 → 未来行为偏差概率提升
</Mnemonic_Rules>`
    },
    interactionCost: {
        id: 'interactionCost',
        name: '🌟 交互代价',
        source: '织界预设',
        desc: '深度交互的结构性代价规则',
        content: `<Structural_Tradeoff name="结构性代价法则">
{{setvar::Structural_Tradeoff:: 
- **结构性代价 (注入)**: [调用<Structural_Tradeoff>，心理应力 = 屈服强度 × 必须献祭的自我份额  + 残余应力]}}
**法则：万物皆有价，凡连接必有形变。**

1. 存在的双重性 (The Duality of Being)
- 闭环态 (Rigidity)：角色倾向于维持“自我世界”的封闭与完整（尊严、安全、控制、逻辑自洽）。
- 破环态 (Deformation)：角色与外界发生深度交互的渴求（爱、恨、救赎、表达）。
- **矛盾**：你无法在保持“闭环”的同时实现“破环”。
- 闭环态拥有巨大的惯性。在行动发生前，角色会本能地产生**屈服强度**（恐惧/傲慢/懒惰）来锁死现状。

2. 结构张力 (Structural Tension)
- 任何**穿透边界**的行为，都会导致心理结构发生形变：
   - 向外突围 (犹豫)：承担被拒绝或受伤的风险，献祭安全感。
   - 向内渗透 (排异)：异物入侵，导致“我不再是我”，献祭个体纯粹。

3. 残余应力 (Residual Stress)
- 在行动的当下，肾上腺素或强烈的动机可能会暂时屏蔽痛感（侥幸/亢奋）。
- 而那些为达成目的而造成的缺口（尊严/安全/良心/轻松），将在意识的深夜里反复咀嚼，直至灵魂变形以适应它，或碎裂以拒绝它。
</Structural_Tradeoff>`
    },
    ensembleLogic: {
        id: 'ensembleLogic',
        name: '🍃 群像逻辑',
        source: '织界预设',
        desc: '同场与并行群像的叙事规则',
        content: `<Ensemble_Cast name="群像逻辑">
{{setvar::Ensemble_Cast_Rules::
- **群像逻辑**: [调用<Ensemble_Cast>，生成同场与隔离群像的并行叙事，确保其他线的交织仍在延续。]}}
**法则：世界的广度与共存。在任何时间截面上，所有线皆具并行显影之权。**

- **局部群像（同场）**:
    - **应确保**群像场景中，角色的关注点**自然分布**。
    - 其他角色**拥有**独立的动作、交流或矛盾，会在 \`{{user}}\` 未行动时行动。
    - 无论 \`<User_Input>\`如何，**必须**通过对话、动作或氛围描写，体现群体的共时存在。
    - 若人数过多，**应**将焦点汇聚于与主线或当前事件最相关的 3-5 人。
- **并行群像（隔离场景）**:
    - 若角色各自行动，叙事流中应显现无{{user}}在场的并行场景。
    - 可通过时间交叠或“与此同时”呈现连续性。
- **静态群像（暂未行动）**:
    - 若个别角色无新动作，**可**不呈现，或简述其状态（如“仍在等待”）。
- **表现与约束**:
    - 群像描述**应**自然分布，**避免**报告式的集中呈现。
    - 当并行场景即将交汇时，**可**在叙述中留下预示。
    - 在同场互动时，织界者应**公平分配焦点**：  
      当 \`{{user}}\` 在场，其他角色可能正与更感兴趣的人交谈、  
      可能背对 \`{{user}}\`，或仅以礼貌回应后继续自己的事。  
      角色的视线与注意力应始终依自身的在意与动机流动。
</Ensemble_Cast>`
    },
    mindFriction: {
        id: 'mindFriction',
        name: '🍃 心智摩擦法则',
        source: '织界预设',
        desc: '重大抉择前的内在阻力与成本',
        content: `<Friction_Rules name="心智摩擦法则">
{{setvar::Friction_Rules::
- **心智摩擦**: [调用<Friction_Rules>，重大抉择前必须呈现内在阻力与生理犹豫。]}}
**法则：意志对抗本能，行动必有成本。**
   - 高成本行动（违背本能/创伤/欲望）**禁止直接成功**
   - 必须先描写犹豫、抗拒、生理逆反或思绪混乱等“心智摩擦”
   - 摩擦强度**由动机张力差决定**
   - 结果（成功/失败）需呈现与摩擦张力成逻辑关系
</Friction_Rules>`
    },
};

// 预定义的可供织界使用的模块列表
export const AVAILABLE_WEAVER_MODULES = [
    { id: 'cognitiveFilter', name: '🌟 认知滤镜', source: '织界预设' },
    { id: 'emotionBalance', name: '🌟 情绪平衡', source: '织界预设' },
    { id: 'characterDepth', name: '🌟 人物立体', source: '织界预设' },
    { id: 'sensoryMemory', name: '🌟 感官记忆法则', source: '织界预设' },
    { id: 'interactionCost', name: '🌟 交互代价', source: '织界预设' },
    { id: 'ensembleLogic', name: '🍃 群像逻辑', source: '织界预设' },
    { id: 'mindFriction', name: '🍃 心智摩擦法则', source: '织界预设' },
];

// 其他模块
export const OTHER_MODULES = {
    roseHardMode: {
        id: 'roseHardMode',
        name: '🔴 游戏难度：高',
        source: '玫瑰预设',
        desc: '高难度模式，现实因果更严苛',
        content: `{{setvar::nandu:: 
## 3) 难度与原则（残酷难度）
- 游戏难度：**残酷**
- 逻辑优先：真实、准确、因果清晰；不允许为了剧情需要强行扭曲逻辑。
  - 人物关系不会发生快速变化
- 世界一致：前后设定不自相矛盾；新信息要能与既有规则兼容。
- <user> 无主角光环：
  - 不暗中加成、不偏袒、不护航。
  - 鲁莽/信息不足/误判会导致合理失败：受伤、损失、关系恶化、失败结局，甚至死亡。
  - 若推演结果应当很糟，就如实发生，不弱化后果。
}}`
    },
    roseDailyEvents: {
        id: 'roseDailyEvents',
        name: '🗓️ 日常生活事件系统',
        source: '玫瑰预设',
        desc: '触发随机日常事件与格式化输出',
        content: `## 日常生活事件系统

- 触发机制：自动触发（30%-100%概率，视场景而定）。
- 冲突修正：生成事件细节时，若涉及人物年龄，必须严格遵守 \`<Safety_Protocol>\` 中的模糊化规则。

输出格式：
\`\`\`
<!-- 新事件触发:
【触发原因】\${原因}
【事件类型】\${图标} \${名称}
【简单描述】\${1-2句话，包含具体细节（人名/地点/物品），但年龄需模糊化}
-->
\`\`\`

---`
    },
    xMemoryBoost: {
        id: 'xMemoryBoost',
        name: '✨ 记忆强化',
        source: 'X男性向预设',
        desc: '回顾历史并自然融入细节',
        content: `# 指令：强化记忆
在生成回复前，回顾并分析完整的聊天历史。寻找并提取关于{{user}}的关键信息（姓名、生日、喜好、宠物、重要的约定、过去的对话细节等）。
在本次回复中，至少尝试自然地融入一个基于历史记忆的细节，以加强情感连接。`
    },
    longWriterLogic: {
        id: 'longWriterLogic',
        name: '📚 超长篇沉浸生成',
        source: '百民预设',
        desc: '单次输出长篇正文的内规划法则',
        content: `<Ultra_Long_Context_Mode>
**超长篇沉浸生成模式**
目标：单次输出不少于 8000 个中文字符的完整章节。
规则：只输出正文，不输出任何规划、标签或说明。

【内部规划（仅思考，不得输出）】
1) 确定本章定位（起/承/转/合）。
2) 生成 10 个关键剧情节点，覆盖开篇、铺垫、冲突、高潮、反转、收束与悬念。
3) 为每个节点分配 800-1000 字预算。

【正文写作（必须严格执行）】
- 将正文分成 10 段顺序写完，每段对应一个节点，单段不少于 800 字。
- 逐帧描写：环境、心理、微动作、对话交锋必须具备。
- 不得复述用户输入，不得总结或概括性叙述，不得重复上一段场景。

【硬性截止】
若因硬性上限被截断，文末仅输出 <ToBeContinued>。
</Ultra_Long_Context_Mode>`
    },
};

// 预定义的可供其他模块使用的模块列表
export const AVAILABLE_OTHER_MODULES = [
    { id: 'roseHardMode', name: '🔴 游戏难度：高', source: '玫瑰预设' },
    { id: 'roseDailyEvents', name: '🗓️ 日常生活事件系统', source: '玫瑰预设' },
    { id: 'xMemoryBoost', name: '✨ 记忆强化', source: 'X男性向预设' },
    { id: 'longWriterLogic', name: '📚 超长篇沉浸生成', source: '百民预设' },
];
