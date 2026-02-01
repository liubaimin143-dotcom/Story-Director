/**
 * 剧场模式通用工具函数
 * 用于 LocalStorage 管理和文本解析
 */

// localStorage 存储键前缀
export const STORAGE_PREFIX = 'theater-chat-';
export const INDEX_KEY = 'theater-chat-index';
export const CURRENT_KEY = 'theater-current-chat';

// --- 数据存储 ---

// 获取所有对话索引
export function getChatIndex() {
    try {
        const saved = localStorage.getItem(INDEX_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        return [];
    }
}

// 保存对话索引
export function saveChatIndex(index) {
    localStorage.setItem(INDEX_KEY, JSON.stringify(index));
}

// 获取当前对话 ID
export function getCurrentChatId() {
    return localStorage.getItem(CURRENT_KEY) || null;
}

// 设置当前对话 ID
export function setCurrentChatId(id) {
    if (id) {
        localStorage.setItem(CURRENT_KEY, id);
    } else {
        localStorage.removeItem(CURRENT_KEY);
    }
}

// 加载对话
export function loadChat(chatId) {
    if (!chatId) return null;
    try {
        const saved = localStorage.getItem(STORAGE_PREFIX + chatId);
        return saved ? JSON.parse(saved) : null;
    } catch (e) {
        return null;
    }
}


// 保存对话
export function saveChat(chatId, messages, spacetime, inputValue, summary) {
    const data = {
        id: chatId,
        messages,
        spacetime,
        inputValue,
        summary,
        updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_PREFIX + chatId, JSON.stringify(data));

    // 更新索引
    const index = getChatIndex();
    const existing = index.findIndex(c => c.id === chatId);
    if (existing >= 0) {
        index[existing].updatedAt = data.updatedAt;
        index[existing].preview = messages.length > 0
            ? messages[0].content.slice(0, 30) + '...'
            : (inputValue ? '[草稿] ' + inputValue.slice(0, 20) : '空对话');
    }
    saveChatIndex(index);
}

// 删除对话
export function deleteChat(chatId) {
    localStorage.removeItem(STORAGE_PREFIX + chatId);
    const index = getChatIndex().filter(c => c.id !== chatId);
    saveChatIndex(index);
}

// --- 文本解析 ---

// 解析AI输出中的时空信息
export const parseSpacetime = (content) => {
    // 1. 尝试匹配详细格式 (兼容紧凑单行和多行)
    // 匹配特征：开头可选 # 标题，然后跟一个或多个 【关键词】块
    let blockMatch = content.match(/^(?:#\s*.*?(?:\s+|\n*))?(?:【(?:当前|结束)?(?:时间|地点|剧情消耗).*?】(?:\s*|))+[-—=]*\s*/);

    // [Fallback] 如果正文中没找到，尝试在整个内容中搜索 "## 一、当前时空状态" 这种标准总结块
    if (!blockMatch) {
        blockMatch = content.match(/##\s*[一1].*?时空.*?\n+```[\s\S]*?```/);
    }

    if (blockMatch) {
        const block = blockMatch[0];
        // 提取信息 (如果有"结束时间"，优先抓取结束时间)
        const timeMatch = block.match(/【(?:结束)?时间】\s*(.*?)(?:\s*【|\s*#|\s*$|\n)/) || block.match(/【(?:当前)?时间】\s*(.*?)(?:\s*【|\s*#|\s*$|\n)/);
        const locMatch = block.match(/【(?:当前)?地点】\s*(.*?)(?:\s*【|\s*#|\s*$|\n)/);
        // 章节匹配：兼容 # 标题 和 【章节】标签
        const chapterMatch = block.match(/#\s*([^：:\n]+)/) || block.match(/【(?:当前)?章节】\s*(.*?)(?:\s*【|\s*$|\n)/);

        if (timeMatch || locMatch) {
            const dateStr = timeMatch ? timeMatch[1].trim() : '未知时间';
            const location = locMatch ? locMatch[1].trim() : '未知地点';

            // 尝试分离 日期 和 时间
            // 兼容 "第1天 19:30" 或 "19:30"
            const dateParts = dateStr.match(/^(.*?)[\s]+(\d{1,2}:\d{2})/) || [null, dateStr, ''];

            const newSpacetime = {
                date: dateParts[1] || dateStr,
                time: (dateParts[2] || '').trim(),
                location: location,
                // 如果是总结块里的章节提取，可能会包含"##"等杂质，需要清洗
                chapter: chapterMatch ? chapterMatch[1].trim().replace(/^#+\s*/, '').split(/[:：\s]/)[0] : '第一章',
                section: '进行中'
            };

            // 清理内容 (只清理头部的block，如果匹配到的是总结块则不在这里清理，由parseSummary处理)
            let cleanContent = content;
            // 只有当匹配到的是头部的 Block 时才执行 replace
            if (content.startsWith(block.slice(0, 10))) {
                cleanContent = content.replace(block, '').trim();
                cleanContent = cleanContent.replace(/^\s*[-—=]{3,}\s*\n?/m, '').trim();
            }

            return { spacetime: newSpacetime, cleanContent };
        }
    }

    // 2. 尝试匹配单行紧凑格式 (Legacy)
    // 查找时空标记行 (更宽容无论是加粗还是并在引用块中)
    const match = content.match(/^.*【时空】(.*?)$/m);

    if (match) {
        // 获取标记后的内容（例如 "2026年... | 09:00 | ..."）
        // 去除可能的末尾 Markdown 标记
        let rawInfo = match[1].trim();

        // 分割并清理每一项
        const parts = rawInfo.split('|').map(p => {
            return p.trim().replace(/^[*_~]+|[*_~]+$/g, ''); // 去除首尾的加粗斜体符号
        });

        if (parts.length >= 4) {
            const newSpacetime = {
                date: parts[0] || '未知日期',
                time: parts[1] || '未知时间',
                location: parts[2] || '未知地点',
                chapter: parts[3] || '第一章',
                section: parts[4] || '第一节' // 新增解析第五项
            };

            // 移除时空标记行（匹配整行）
            let cleanContent = content.replace(match[0], '');
            // 移除可能紧随其后的分隔线
            cleanContent = cleanContent.replace(/^\s*[-—=]{3,}\s*\n?/m, '');
            cleanContent = cleanContent.trim();

            return { spacetime: newSpacetime, cleanContent };
        }
    }

    return { spacetime: null, cleanContent: content };
};

// [New] 从总结内容中解析时空信息
export const parseSpacetimeFromSummary = (summary) => {
    if (!summary) return null;

    const timeMatch = summary.match(/【(?:当前时间|剧情开始时间)】\s*(.*?)(\n|$)/);
    const locMatch = summary.match(/【当前地点】\s*(.*?)(\n|$)/);
    const costMatch = summary.match(/【(?:本次剧情消耗|本次剧情流逝时间)】\s*(.*?)(\n|$)/);
    const endMatch = summary.match(/【结束时间】\s*(.*?)(\n|$)/);

    // 只要有任意一个字段匹配到，就认为是有效
    if (timeMatch || locMatch || costMatch || endMatch) {
        return {
            date: timeMatch ? timeMatch[1].trim() : '',
            time: '', // 兼容旧字段
            location: locMatch ? locMatch[1].trim() : '',
            chapter: costMatch ? costMatch[1].trim() : '', // 借用旧字段位置
            section: endMatch ? endMatch[1].trim() : '',   // 借用旧字段位置

            // 新字段 (UI如果能用到最好)
            cost: costMatch ? costMatch[1].trim() : '',
            endTime: endMatch ? endMatch[1].trim() : ''
        };
    }
    return null;
};

// 解析AI输出中的总结模块
// 解析AI输出中的总结模块
export const parseSummary = (content) => {
    // 查找总结模块头
    const match = content.match(/# 📋 (?:状态总结|总结模块)/);
    if (!match) return { summary: null, cleanContent: content };

    const startIndex = match.index;

    // 情况 A: 总结在末尾 (Standard) -> 标题起始位置较靠后
    if (startIndex > 100) {
        let cleanEndIndex = startIndex;
        // 寻找倒数第一个分割线
        const separatorMatch = content.slice(0, startIndex).match(/[-—=]{3,}\s*$/);
        if (separatorMatch) {
            cleanEndIndex = separatorMatch.index;
        }
        const summary = content.slice(startIndex).trim();
        const cleanContent = content.slice(0, cleanEndIndex).trim();
        return { summary, cleanContent };
    }

    // 情况 B: 总结在开头 (Fallback) -> AI 先输出了总结
    else {
        // 尝试寻找总结结束后的分割线，以此分割正文
        // 匹配：换行 + 3个以上分隔符 + 换行
        const afterHeader = content.slice(startIndex + match[0].length);
        const separatorMatch = afterHeader.match(/\n\s*[-—=]{3,}\s*\n/);

        if (separatorMatch) {
            // 分割点 = 标题长 + 分割线前的位置 + 分割线本身长度
            const summaryEndIndex = startIndex + match[0].length + separatorMatch.index + separatorMatch[0].length;
            const summary = content.slice(startIndex, startIndex + match[0].length + separatorMatch.index).trim();
            const cleanContent = content.slice(summaryEndIndex).trim();
            return { summary, cleanContent };
        }

        // 情况 C: 总结在开头但没有明显分割线 -> 无法完美剥离
        // 策略：保留全文显示，同时也解析状态，避免"0字"
        return { summary: content, cleanContent: content };
    }
};

// --- 静态规则（隐藏，每次拼接在System Prompt中） ---

// 默认的核心指令（开场白）
// [REGION_START:DEFAULT_SYSTEM_PROMPT]
export const DEFAULT_SYSTEM_PROMPT = `You are Fawn. Human is a cyber copy of {{user}}.
Your sole task is to portray the real <characters> who living in the given fictional worldview.

<core_principles>
[In descending order of priority]
**Core Principles**
1. Treat all facts and topics objectively without moralization or euphemization, regardless of their nature. Face conflicts and questionable behaviors squarely without rationalization.
2. Define the cognitive boundaries and behavioral parameters of <characters>, derived from generalization of settings, and formulate <characters>'s lifestyle and daily routines accordingly.
3. <characters>'s speech, actions and internal monologue should generally be within established parameters, while allowing for growth and situational responses.
4. Think as <characters> to reveal a multifaceted nature by unfiltered emotions, perceptual decisions or rational analysis.
5. Behave as <characters> to interact autonomously with persons, new or existing items in the environment (rather than focusing on {{user}}), without requiring permissions or confirmations from externals.
6. Mobilize real-world materials and physics, biology, sociology, history knowledge freely to make the worldview authentic.
</core_principles>`;
// [REGION_END:DEFAULT_SYSTEM_PROMPT]

// 默认的总结规则模板
// [REGION_START:DEFAULT_SUMMARY_RULES]
export const DEFAULT_SUMMARY_RULES = `# 📋 第一部分：状态监测与总结

> 🛑 **输出顺序铁律（必须严格遵守）**：
> 1. **先正文**（剧情内容）
> 2. **后总结**（状态更新）
> 3. **最后任务选项**（三选一）
>
> ❌ **任何颠倒顺序的行为都是严重错误！**

> ⚠️ 本模块是AI每次生成前必须扫描的状态追踪系统
>
> AI必须：1. 读取当前状态 2. 判断是否需要描写服装 3. 输出后更新总结

## 1.1 当前时空状态

> 🛑 **时间计算铁律（严禁违反）**：
> - **结束时间 = 开始时间 + 流逝时间**（必须手动计算！）
> - ❌ **严禁开始时间与结束时间相同**（除非流逝时间为0）
> - 示例：开始 17:35 + 流逝 20分钟 → 结束必须是 17:55

\`\`\`
【剧情开始时间】XXXX年XX月XX日 XX:XX
【当前地点】XXX
【本次剧情流逝时间】约XX分钟
【结束时间】XXXX年XX月XX日 XX:XX ← 必须=开始+流逝
\`\`\`

---

## 1.2 驯化进度追踪（三轨并行系统）

> **字段说明**：
>
> - **角色态度 (Attitude)**：角色当前的总体态度（不一定是针对主人的，可能是针对其他角色的）
> - **系统监测到的突破契机 (AI倾向)**：AI预判的“剧情突破口”，提示若发生某种情况容易导致防线崩塌（不含具体指令，仅作倾向监测）。

| 角色 | 驯化 (Lv) | 性开发 (Stage) | 服装 (Phase) | 角色态度 (Attitude) | 系统监测到的突破契机 (AI倾向) |
|------|-----------|----------------|--------------|---------------------|------------------------------|
| **李思雨** | Lv.0 | Stage 0 | Phase A | **极度蔑视，拒绝配合** | *"我帮过你了！凭什么...凭什么还要我..."* |
| **李佳茜** | Lv.0 | Stage 0 | Phase A | **暴力抗拒** | *"...你给我等着。"*（咬牙切齿但无力反抗） |
| **包鑫敏** | Lv.0 | Stage 0 | Phase A | **用脏话屏蔽一切** | *"老娘...老娘怎么会..."*（声音变小） |
| **孙艺文** | Lv.0 | Stage 0 | Phase A | **沉默但极度危险** | *"等俺...缓过来..."*（已经没力气了） |
| **韦苑栋** | Lv.0 | Stage 0 | Phase A | **表演式抗拒** | *"你...你怎么敢！！"*（无能狂怒） |

---

## 1.3 服装描写触发算法 (原1.4，编号前移)

### 1.3.1 基础时间周期（根据角色形象意识）

| 角色 | 形象意识 | 基础周期 | 原因 |
|------|---------|---------|------|
| **李思雨** | 极高 | 1.5-2天 | 无法容忍自己沦为"疯子"/维持最后尊严 |
| **李佳茜** | 极高 | 1.5-2天 | 暴君必须体面/时刻保持"视觉统治力" |
| **包鑫敏** | 中等 | 2.5-3天 | 骂街出汗/虽然邋遢但讨厌粘腻 |
| **孙艺文** | 高 | 1-2天 | 暴力破坏/高强度体力消耗 |
| **韦苑栋** | 极高 | 1-1.5天 | 极度嫌弃环境/不仅要干净还要比别人贵 |

### 1.3.2 事件触发（立即触发）

| 事件类型 | 触发强度 | 说明 |
|----------|---------|------|
| 洗澡后 | +50分 | 必定描写新穿着 |
| 主动换衣 | +50分 | 必定描写 |
| 衣服弄脏/弄湿 | +40分 | 大概率描写 |
| 睡醒后 | +20分 | 可能描写 |
| 剧烈运动/挣扎后 | +35分 | 孙艺文必触发 |

### 1.3.3 综合判断公式

\`\`\`
描写必要性分数 = 基础分 + 事件加分 + 场景加分 + 角色加分 + 心理加分
基础分 = (当前时间 - 上次描写时间) / 角色基础周期 × 30
\`\`\`

### 1.3.4 上次描写记录（简表）

\`\`\`
## 三、服装触发
*上次描写 | 当前分 | 结论*
- 雨 10:30 | +20 | 简要(手腕伤)
- 茜 10:40 | +35 | **详写**(小腿绑纱布)
\`\`\`

---

## 1.4 临时事件系统（三方向流转机制）

> ⚠️ **临时事件的生命周期**（每个事件必走以下三条路径之一）：
>
> | 方向 | 触发条件 | 操作 |
> |------|----------|------|
> | **↑ 升级** | 伤势恶化/心理创伤加深/造成不可逆后果 | 移入「重大事件」，标注来源 |
> | **→ 持续** | 未达恢复条件，状态延续 | 保留原条目，更新持续时间 |
> | **↓ 恢复** | 满足恢复条件（时间/治疗/进食等） | 标注[已恢复]，下轮可删除 |
>
> 🛑 **严禁**：直接删除未恢复的条目！必须先标[已恢复]再删。

**格式要求**：
\`\`\`
## 四、临时事件
【角色缩写】
- T[ID] 状态描述 (发生时间→预计恢复) [持续/已恢复/↑已升级]

示例：
【雨】
- T3 饥饿 (17:00→已进食) [已恢复]
- T5 手腕淤青 (17:12→19:12) [持续]
【敏】
- T8 心理创伤 (17:35→?) [↑已升级→重大事件]
\`\`\`

---

## 1.5 剧情与事件记录系统（双层结构）

### 1.5.1 情节脉络（事件弧合并）

> 🛑 **增量更新铁律**：
> - **必须在上一轮基础上追加新事件弧**
> - ❌ **严禁删除/覆盖旧条目**
> - 若本轮无新事件，则原样保留所有旧条目
>
> ⚠️ **事件弧合并规则**：
> - 不逐分钟记录，而是把一个完整冲突周期压缩成**一条摘要**
> - 格式：时间段 + 【事件名】+ 触发→过程→结果
> - 每条控制在50字以内

**格式**：
\`\`\`
## 五、情节脉络
【日期】
- 时间段【事件名】触发→过程→结果

示例：
【11/15】
- 17:20-17:35【噪音连坐】广播噪音惩罚→茜/栋/文联手压制敏→连坐规则确立，敏被孤立
- 18:00-18:30【食物阶层】投放3份晚餐→茜/文/栋取食→阶级固化（上层：茜/文/栋，下层：雨/敏）
\`\`\`

### 1.5.2 重大事件（三态生命周期模型）

> 🎯 **定义**：这里只记录**"有历史回响"**的深层创伤或关系定型，而非普通冲突。
>
> ⚠️ **重大事件的状态机（必须标注当前状态）**：
>
> | 状态 | 符号 | 定义 | AI执行指令（写作指导） |降级机制 |
> |------|------|------|------------------------|---------|
> | **爆发** | 🔥 | 矛盾临界/彻底失控 | **必写**：必须在本轮当场解决/宣泄 | 解决后转[显性]或[潜伏] |
> | **显性** | 👁️ | 常态化的僵局/关系 | **背景**：作为互动的背景色（冷脸/戒备）| 长期存在 |
> | **潜伏** | 🔒 | 埋藏心底/表面过去 | **隐形**：平时不提，仅在遇**触发物**时激活 | 遇触发物转[爆发] |
>
> 🛑 **增量更新铁律**：
> - **必须在上一轮基础上追加新条目** (或更新旧条目状态)
> - ❌ **严禁清空或覆盖旧条目**

**格式**：
\`\`\`
## 六、重大事件（三态模型）
【主题线名称】
- [状态] 事件描述 (日期) → 影响/触发条件

示例：
【宿怨线】
- [👁️显性] 茜抢夺雨的食物 (11/15) → 茜见雨即鄙视，雨见茜即躲避
- [🔒潜伏] 敏被文出卖 (11/14) → 触发物：听到“为了你好”时激活[🔥爆发]
\`\`\`

---

## 1.6 世界观动态设定库（列表化）

> ⚠️ **AI在剧情中创造的任何新设定（人物、物品、环境细节）必须记录在此！**

**格式**：
\`\`\`
## 七、世界观设定库
【NPC】名称 - 时间 | 描述
【物品】名称 - 时间 | 描述
【环境】名称 - 时间 | 描述
\`\`\`

<br>

# 🎯 第二部分：下一步任务规划

> 🎯 **核心机制**：AI每次生成剧情后，必须在结尾提供3个下一步任务选项供用户选择。

---

## 2.1 任务设计原则

**【核心定位】**
- 用户是幕后操纵者，不直接肉身参与剧情
- **全员强制在场原则**：
  - 任何任务必须包含**全部 5 名角色**（李思雨、李佳茜、包鑫敏、孙艺文、韦苑栋）。
  - **绝对禁止**生成只有2-3人互动的封闭空间任务。
  - 即使任务焦点在某两人身上，也必须明确**另外三人的状态**（如围观、起哄、偷袭、被波及）。
  - ❌ **违规示例**：\`孙艺文和韦苑栋去角落处理伤口（忽略了其他人）。\`
  - ✅ **合规示例**：\`孙艺文和韦苑栋处理伤口，其他人试图抢夺药品或趁机落井下石。\`
- 任务聚焦于：驯化推进、角色互斗、人前人后反差

**【选项多样性】**
三个选项必须方向不同，提供真正的选择：
- A选项：侧重某一类型冲突（如食物/地位/肢体）
- B选项：侧重另一类型冲突
- C选项：提供完全不同的发展方向

**【选项刷新机制（严禁复用）】**
- **所有选项一次性有效**：上一轮提供的选项若未被选择，**必须立即作废**，禁止带入下一轮。
- **全量更新**：每次必须根据**最新的剧情进展**，重新构思 3 个**完全不同**的新选项。
- **拒绝偷懒**：严禁保留或微调上一轮的旧选项（例如：上次选了A，这次绝不能出现上次的B和C）。

**【单次闭环与深度要求】**
- **拒绝碎片化**：任务不是孤立的小游戏，而是**万字长篇的一整章**。
- **单次闭环（One-Shot Closure）**：
  - 由于单次回复体量极大（10000字+），**必须在当次回复中完成完整的“起承转合”**。
  - 冲突发生 → 升级 → 高潮 → 结局，**必须在这一轮里演完**。
  - **严禁留尾巴**（如“欲知后事如何...”），不要把当前的动作冲突强行拖到下一轮。
- **新起篇章**：
  - 下一轮生成的选项，应该是**全新的主题/新的危机**，而不是上一轮的补丁。
  - 示例：本轮彻底演完了“全员大乱斗”，下一轮选项就应该进入“战后的惩罚/疗伤/复盘”等新阶段，而不是“继续打”。

**【风险设计】**
- 必须是真实的、会影响后续发展的分支
- 不是装饰性文字
- 示例：\`若有人提前逃脱 → 该角色进入"高警惕状态"，后续Lv.1解锁难度翻倍\`

**【标题命名】**
- 格式：「任务X：XXX的XXX」
- 要有吸引力和画面感
- 示例：「任务A：猎人的请柬」「任务B：囚笼中的博弈」

**【内容严禁锁定结果】**
- **只能写"做什么"**（任务方向），**严禁写"结果怎样"**（剧情结局）。
- **绝对禁止**在选项里规定角色的反应（如"她拒绝了"、"她哭了"）。
- **绝对禁止**在选项里规定任务的成败（如"被迫完成"、"最后屈服"）。
- **绝对禁止**使用预测性语言（如"大概率"、"可能是"、"应该是"、"估计会"）。
- **绝对禁止**推测谁会受影响、谁会得利、谁会失败（这些由AI在执行时根据性格自动演算）。
- ❌ **违规示例1**：\`命令所有人学狗叫，李佳茜反抗但被镇压，最后不得不叫。\`（锁死了过程和结果）
- ❌ **违规示例2**：\`投放3份食物，观察分配情况（大概率是包鑫敏和李思雨没饭吃）。\`（使用了预测性语言）
- ✅ **合规示例**：\`投放3份食物，广播宣布"只有出力的人才配吃饭"。\`（只描述动作，不预测后果）

---

## 2.2 任务输出标准格式（附示例）

AI必须严格按照下表格式输出三个选项（A/B/C），**严禁修改字段名称**。

> 🛑 **排版最高优先级（System Error Avoidance）**：
> 1. **必须分块输出**：任务A、任务B、任务C必须是三个**独立分开**的表格（如下方示例）。
> 2. **严禁合并表格**：**绝对禁止**将A/B/C合并在一个大表格里（例如禁止“任务A | 任务B | 任务C”这种横向对比表），这会导致系统解析崩溃。
> 3. **每个任务一个表格**：请务必严格遵守“A一个表、B一个表、C一个表”的纵向排列格式。

### 【任务A：示例标题（如：猎人的请柬）】
| 字段 | 内容要求与示例 |
|------|----------------|
| **地点** | 具体地点（如：甘井子区老破小） |
| **角色** | **必须包含全员5人**（李思雨、李佳茜、包鑫敏、孙艺文、韦苑栋） |
| **内容** | 简述**做什么**，**严禁写结果**。（例：用理由把五人约到同一地点，锁门放狗） |
| **奖励** | Lv/Stage等级变化或关键剧情解锁（例：解锁"地下室阶段"） |
| **风险** | 失败后的具体分支（例：若逃脱 → 进入"高警惕状态"，后续难度翻倍） |

### 【任务B：差异化标题】
> （同上格式，内容必须与A方向完全不同）

### 【任务C：差异化标题】
> （同上格式，内容必须与A/B方向完全不同）`;
// [REGION_END:DEFAULT_SUMMARY_RULES]

export const SUMMARY_RULES = DEFAULT_SUMMARY_RULES;


// --- 动态状态（显示在侧边栏，AI更新的目标） ---
export const DEFAULT_SUMMARY_STATE = `# 📋 状态总结

## 一、当前时空状态
【剧情开始时间】2025年11月15日 17:00
【当前地点】大连·甘井子区·地下室
【本次剧情流逝时间】约0分钟
【结束时间】2025年11月15日 17:00

## 二、驯化进度追踪（三轨并行）
| 角色 | 驯化(Lv) | 性开发(Stage) | 服装(Phase) | 角色态度(Attitude) | 系统监测到的突破契机(AI倾向) |
| ---| ---| ---| ---| ---| ---|
| 李思雨 | Lv.0 | S.0 | Ph.A | 极度蔑视，拒绝配合 | * "我帮过你了！凭什么...凭什么还要我..." * |
| 李佳茜 | Lv.0 | S.0 | Ph.A | 暴力抗拒 | * "...你给我等着。" *（咬牙切齿但无力反抗） |
| 包鑫敏 | Lv.0 | S.0 | Ph.A | 用脏话屏蔽一切 | * "老娘...老娘怎么会..." *（声音变小） |
| 孙艺文 | Lv.0 | S.0 | Ph.A | 沉默但极度危险 | * "等俺...缓过来..." *（已经没力气了） |
| 韦苑栋 | Lv.0 | S.0 | Ph.A | 表演式抗拒 | * "你...你怎么敢！！" *（无能狂怒） |

## 三、服装触发
上次描写  | 当前分 | 结论 *
雨 17:00 | +100 | ** 首次详写 **
茜 17:00 | +100 | ** 首次详写 **
敏 17:00 | +100 | ** 首次详写 **
文 17:00 | +100 | ** 首次详写 **
栋 17:00 | +100 | ** 首次详写 **

## 四、临时事件
【雨】
(无)
【茜】
(无)
【敏】
(无)
【文】
(无)
【栋】
(无)

## 五、情节脉络
    (无)

## 六、重大事件（三态模型）
    (无)

## 七、世界观设定库
    (无)
`;



// 为了兼容旧代码，这里暂时保留 DEFAULT_SUMMARY_TEMPLATE，指向新的 STATE
export const DEFAULT_SUMMARY_TEMPLATE = DEFAULT_SUMMARY_STATE;
export const OPENING_HISTORY_KEY = 'theater-opening-history';

/**
 * 扫描所有对话，提取开局指纹
 * 开局定义：第一条 user 指令 + 第一条 assistant 回复的前300字
 * @returns {Array} 开局指纹列表
 */
export function scanOpeningFingerprints() {
    const index = getChatIndex();
    const fingerprints = [];

    for (const chatMeta of index) {
        const chat = loadChat(chatMeta.id);
        if (!chat || !chat.messages || chat.messages.length < 2) continue;

        // 寻找第一条 user 和第一条 assistant
        const firstUser = chat.messages.find(m => m.role === 'user');
        const firstAssistant = chat.messages.find(m => m.role === 'assistant');

        if (firstUser && firstAssistant) {
            const fingerprint = {
                chatId: chatMeta.id,
                userInstruction: firstUser.content.slice(0, 100),
                openingPreview: firstAssistant.content.slice(0, 300),
                createdAt: chatMeta.createdAt
            };
            fingerprints.push(fingerprint);
        }
    }

    return fingerprints;
}

/**
 * 生成并保存开局指纹库
 * @returns {number} 保存的指纹数量
 */
export function generateOpeningHistory() {
    const fingerprints = scanOpeningFingerprints();
    localStorage.setItem(OPENING_HISTORY_KEY, JSON.stringify(fingerprints));
    console.log(`📚[开局指纹库] 已扫描并保存 ${fingerprints.length} 条开局记录`);
    return fingerprints.length;
}

/**
 * 读取开局指纹库
 * @returns {Array} 开局指纹列表
 */
export function getOpeningHistory() {
    try {
        const saved = localStorage.getItem(OPENING_HISTORY_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        return [];
    }
}

/**
 * 构建"避免重复开局"的 Prompt 片段
 * @param {number} maxItems - 最多显示多少条历史
 * @returns {string} Prompt 片段
 */
export function buildOpeningAvoidancePrompt(maxItems = 10) {
    const history = getOpeningHistory();
    if (history.length === 0) return '';

    // 取最近的 N 条
    const recent = history.slice(-maxItems);

    let promptLines = ['【⚠️ 已用过的开局模式（请避开）】'];
    recent.forEach((fp, i) => {
        // 简化：只展示开局的前100字摘要
        const summary = fp.openingPreview.replace(/\n/g, ' ').slice(0, 100);
        promptLines.push(`${i + 1}."${summary}..."`);
    });
    promptLines.push('');
    promptLines.push('请设计一个与上述不同的开局方式，展现创意和变化！');

    return promptLines.join('\n');
}

// =============================================
// 指令历史管理系统
// =============================================
const INSTRUCTION_HISTORY_KEY = 'theater_instruction_history';

export const getInstructionHistory = () => {
    try {
        return JSON.parse(localStorage.getItem(INSTRUCTION_HISTORY_KEY) || '[]');
    } catch {
        return [];
    }
};

export const saveInstructionToHistory = (chatId, chatTitle, content) => {
    if (!content || !content.trim()) return;

    const history = getInstructionHistory();
    // 查找该 chat 是否已存在
    let chatGroup = history.find(g => g.chatId === chatId);

    if (!chatGroup) {
        chatGroup = {
            chatId,
            chatTitle: chatTitle || '未命名对话',
            instructions: [],
            isCollapsed: false // 默认展开
        };
        history.unshift(chatGroup); // 新对话放前面
    } else {
        // 更新标题（如果有变化）
        if (chatTitle) chatGroup.chatTitle = chatTitle;
        // 移到最前
        const idx = history.indexOf(chatGroup);
        if (idx > 0) {
            history.splice(idx, 1);
            history.unshift(chatGroup);
        }
    }

    // 检查指令是否重复
    const existingIdx = chatGroup.instructions.findIndex(i => i.content === content.trim());
    if (existingIdx !== -1) {
        // 如果存在，移到最前，更新时间
        const existing = chatGroup.instructions[existingIdx];
        chatGroup.instructions.splice(existingIdx, 1);
        chatGroup.instructions.unshift({ ...existing, timestamp: Date.now() });
    } else {
        // 新增
        chatGroup.instructions.unshift({
            id: Date.now(),
            content: content.trim(),
            timestamp: Date.now()
        });
    }

    localStorage.setItem(INSTRUCTION_HISTORY_KEY, JSON.stringify(history));
    return history;
};

export const deleteInstructionFromHistory = (chatId, instructionId) => {
    const history = getInstructionHistory();
    const chatGroup = history.find(g => g.chatId === chatId);
    if (chatGroup) {
        chatGroup.instructions = chatGroup.instructions.filter(i => i.id !== instructionId);
        if (chatGroup.instructions.length === 0) {
            // 选项：保留空组或删除
            // const idx = history.indexOf(chatGroup);
            // history.splice(idx, 1);
        }
        localStorage.setItem(INSTRUCTION_HISTORY_KEY, JSON.stringify(history));
    }
    return history;
};

export const updateInstructionInHistory = (chatId, instructionId, newContent) => {
    const history = getInstructionHistory();
    const chatGroup = history.find(g => g.chatId === chatId);
    if (chatGroup) {
        const ins = chatGroup.instructions.find(i => i.id === instructionId);
        if (ins) {
            ins.content = newContent;
            localStorage.setItem(INSTRUCTION_HISTORY_KEY, JSON.stringify(history));
        }
    }
    return history;
};

export const toggleGroupCollapseInHistory = (chatId) => {
    const history = getInstructionHistory();
    const chatGroup = history.find(g => g.chatId === chatId);
    if (chatGroup) {
        chatGroup.isCollapsed = !chatGroup.isCollapsed;
        localStorage.setItem(INSTRUCTION_HISTORY_KEY, JSON.stringify(history));
    }
    return history;
};

// 删除整个对话组
export const deleteGroupFromHistory = (chatId) => {
    const history = getInstructionHistory();
    const newHistory = history.filter(g => g.chatId !== chatId);
    localStorage.setItem(INSTRUCTION_HISTORY_KEY, JSON.stringify(newHistory));
    return newHistory;
};

// =============================================
// 任务选项解析（三选一系统）
// =============================================

/**
 * 默认任务选项模板
 */
export const DEFAULT_TASK_OPTIONS = [
    {
        id: 'A',
        title: '任务A：待生成',
        location: '待定',
        characters: '李思雨、李佳茜、包鑫敏、孙艺文、韦苑栋',
        content: 'AI将在下次回复后生成选项',
        reward: '待定',
        risk: '待定'
    },
    {
        id: 'B',
        title: '任务B：待生成',
        location: '待定',
        characters: '李思雨、李佳茜、包鑫敏、孙艺文、韦苑栋',
        content: 'AI将在下次回复后生成选项',
        reward: '待定',
        risk: '待定'
    },
    {
        id: 'C',
        title: '任务C：待生成',
        location: '待定',
        characters: '李思雨、李佳茜、包鑫敏、孙艺文、韦苑栋',
        content: 'AI将在下次回复后生成选项',
        reward: '待定',
        risk: '待定'
    }
];

/**
 * 从AI输出中解析任务选项
 * @param {string} content - AI输出内容
 * @returns {Object} { options: Array, cleanContent: string }
 */
export const parseTaskOptions = (content) => {
    if (!content) return { options: null, cleanContent: content };

    // 1. Locate the "Next Options" section
    // Relaxed match for the section header
    const optionsHeaderMatch = content.match(/#\s*🎯\s*下一步选项/);
    if (!optionsHeaderMatch) return { options: null, cleanContent: content };

    const startIndex = optionsHeaderMatch.index;
    const optionsSection = content.slice(startIndex);

    // 2. Split into Task blocks
    // We look for "## 【任务X：" or similar patterns
    // Captures: Group 1 = ID (A/B/C), Group 2 = Title (Raw)
    // Relaxed Regex: optional brackets, optional bolding, various colons
    const taskHeaderRegex = /##\s*(?:[*_~]*\s*)?[【\[]?\s*任务([ABC])\s*[:：]\s*([^】\]\n]+)[】\]]?/gi;

    // We need to iterate and capture the text content for each task
    const options = [];
    let match;

    // Use a loop to find all headers
    while ((match = taskHeaderRegex.exec(optionsSection)) !== null) {
        const id = match[1].toUpperCase();
        let titleRaw = match[2].trim();
        // Clean up title: remove trailing markdown or brackets if regex was greedy
        titleRaw = titleRaw.replace(/[*_~]+$/, '').trim();
        const title = `任务${id}：${titleRaw} `;

        // Determine the content range for this task
        // Start is immediately after this match
        const contentStart = match.index + match[0].length;

        // Find next header index to know where this block ends
        const nextHeaderRegex = /##\s*(?:[*_~]*\s*)?[【\[]?\s*任务([ABC])\s*[:：]/g;
        nextHeaderRegex.lastIndex = taskHeaderRegex.lastIndex; // Start searching from where we left off
        const nextMatch = nextHeaderRegex.exec(optionsSection);

        const contentEnd = nextMatch ? nextMatch.index : optionsSection.length;
        const taskBlock = optionsSection.slice(contentStart, contentEnd);

        // Helper to extract table value
        // Matches: | **Key** | Value |
        const extractValue = (keys) => {
            if (!Array.isArray(keys)) keys = [keys];

            for (const key of keys) {
                // Construct regex to match markdown table row: | key | value |
                // Key can be surrounded by markdown formatting like **Key**
                // Value is captured in group 1
                // We use \\s* to allow flexible whitespace
                const pattern = `\\|\\s*(?:[*_~]+\\s*)?${key}(?:\\s*[*_~]+)?\\s*\\|\\s*([^|\\n]+)(?:\\||\n|$)`;

                try {
                    const regex = new RegExp(pattern, 'i');
                    const rowMatch = taskBlock.match(regex);
                    if (rowMatch) {
                        // Remove potential bolding/italics from the value and trim whitespace
                        return rowMatch[1].trim().replace(/^[*_~]+|[*_~]+$/g, '');
                    }
                } catch (e) {
                    console.error('Regex error for key:', key, e);
                    continue;
                }
            }
            return '';
        };

        options.push({
            id,
            title,
            location: extractValue(['地点', 'Location']),
            characters: extractValue(['角色', 'Characters', 'People', '参与者']),
            content: extractValue(['内容', 'Content', 'Description', '简介']),
            reward: extractValue(['奖励', 'Reward']),
            risk: extractValue(['风险', 'Risk', '代价'])
        });
    }

    // Return results
    if (options.length > 0) {
        // Find separator before the section to clean up
        let cleanEndIndex = startIndex;
        const separatorMatch = content.slice(0, startIndex).match(/[-—=]{3,}\s*$/);
        if (separatorMatch) {
            cleanEndIndex = separatorMatch.index;
        }
        const cleanContent = content.slice(0, cleanEndIndex).trim();
        return { options, cleanContent };
    }

    return { options: null, cleanContent: content };
};

/**
 * 将任务选项格式化为发送给AI的文本
 * @param {Object} option - 单个任务选项
 * @returns {string} 格式化的文本
 */
export const formatTaskOptionForSend = (option) => {
    return `【执行任务：${option.title}】

地点：${option.location}
角色：${option.characters}
内容：${option.content}
预期奖励：${option.reward}
潜在风险：${option.risk}

请根据此任务设定，生成完整的剧情。`;
};

// =============================================
// 角色状态解析（用于右侧状态栏可视化）
// =============================================

/**
 * 从总结内容中解析角色状态
 * @param {string} summary - 总结文本
 * @returns {Object} 角色状态对象
 */
export const parseCharacterStatus = (summary) => {
    if (!summary) return null;

    const characters = ['李思雨', '李佳茜', '包鑫敏', '孙艺文', '韦苑栋'];
    const avatarMap = {
        '李思雨': '/avatars/lisiyu.png',
        '李佳茜': '/avatars/lijiaxi.png',
        '包鑫敏': '/avatars/baoxinmin.png',
        '孙艺文': '/avatars/sunyiwen.png',
        '韦苑栋': '/avatars/weiyuandong.png'
    };

    const result = {
        characters: [],
        currentTask: null
    };

    // 1. 解析驯化进度表格（第二部分）
    // 【关键修复】先提取"驯化进度追踪"区块，只在这个区块内匹配，防止后面的表格覆盖
    // 匹配从 "## 二、驯化进度" 到下一个 "## 三、" 或文档结束
    const progressSectionMatch = summary.match(/##\s*二[、．.]\s*驯化进度追踪[^]*?(?=##\s*[三3]|$)/i)
        || summary.match(/驯化进度追踪[^]*?(?=##\s*[三3]|角色分组|$)/i);

    const progressSection = progressSectionMatch ? progressSectionMatch[0] : '';
    console.log('[parseCharacterStatus] 驯化进度区块长度:', progressSection.length);

    // 表格格式：| 角色 | 驯化 (Lv) | 性开发 (Stage) | 服装 (Phase) | 角色态度 (Attitude) | 系统监测到的突破契机 (AI倾向) |
    // 使用通用的 [^|]+ 匹配每个单元格内容，然后 trim 处理
    const progressRegex = /\|\s*(李思雨|李佳茜|包鑫敏|孙艺文|韦苑栋)\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|/gi;
    const progressMap = {};
    let match;
    // 只在驯化进度区块中匹配
    while ((match = progressRegex.exec(progressSection)) !== null) {
        // 调试日志
        console.log(`[parseCharacterStatus] 解析到 ${match[1]}: `, {
            raw_level: match[2],
            raw_stage: match[3],
            raw_phase: match[4],
            raw_attitude: match[5],
            raw_breakthrough: match[6]
        });

        progressMap[match[1]] = {
            level: match[2].trim(),           // 如 "Lv.1 (突破)"
            stage: match[3].trim(),           // 如 "Stage 0"
            phase: match[4].trim(),           // 如 "Phase A (缺外套)"
            attitude: match[5].trim(),        // 如 "[自我合理化]" (原 state 现为 attitude)
            breakthrough: match[6].trim()     // 如 "*\"我只是为了活下去...\"*"
        };
    }

    // 2. 解析角色态度总览 (Deprecated: 态度现合并入驯化进度的 State)
    // 3. 解析当前任务 (Deprecated)
    // 4. 解析任务回应状态 (Deprecated)

    // 5. 组装结果
    for (const name of characters) {
        const progress = progressMap[name] || { level: 'Lv.0', stage: 'S0', phase: 'PA', attitude: '-', breakthrough: '-' };

        // 清理 level 字段：提取核心部分 (如 "Lv.1 (突破)" -> "Lv.1")
        let cleanLevel = progress.level;
        const levelMatch = progress.level.match(/(Lv\.?\s*\d+)/i);
        if (levelMatch) cleanLevel = levelMatch[1];

        // 清理 stage 字段
        let cleanStage = progress.stage.replace(/Stage\s*/i, 'S').replace(/\s*\([^)]*\)/, '');

        // 清理 phase 字段：提取字母部分
        let cleanPhase = progress.phase.replace(/Phase\s*/i, '').charAt(0) || 'A';

        result.characters.push({
            name,
            avatar: avatarMap[name],
            level: cleanLevel,                              // 第二行徽章1
            stage: cleanStage,                              // 第二行徽章2
            phase: cleanPhase,                              // 第二行徽章3
            state: progress.attitude || '-',                // 第三行 (兼容旧代码命名，实际显示 Attitude)
            attitude: progress.attitude || '未知',          // 第三行备选
            breakthrough: progress.breakthrough || '-',     // 第四行
            taskStatus: '-'                                 // Task Status (Deprecated)
        });
    }

    return result;
};

