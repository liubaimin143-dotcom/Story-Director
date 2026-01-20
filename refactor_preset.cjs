const fs = require('fs');

const path = 'e:\\APP\\Novel\\my-story\\src\\data\\luluPreset.js';
let content = fs.readFileSync(path, 'utf8');

// 1. Define the helper function content
const helperFunc = `
// 自动生成百民长文预设的辅助函数
const getBaimin = (target, tolerance, segments) => \`{{setvar::target_words::\${target}}}{{setvar::tolerance::\${tolerance}}}{{setvar::segment_count::\${segments}}}{{setvar::l2_event_max::2}}{{trim}}

<Anchor_Writer_Engine>

# 锚点长文系统 v1.0

## 核心参数
- 目标字数：{{getvar::target_words}}字
- 容差范围：±{{getvar::tolerance}}字
- 分段数量：{{getvar::segment_count}}段
- 单段字数：约 {{getvar::target_words}} ÷ {{getvar::segment_count}} 字

## 剧情层级定义（关键规则）

【L1 用户指令】必须执行
- 用户明确给出的行动/对话/目标
- 100%执行，不可删改、不可跳过、不可扩展
- 例：用户说"去采购" = 只执行采购这一件事

【L2 过程丰富】允许添加
- 执行L1过程中自然发生的小插曲/调味料
- 不改变L1的方向和结果
- 单个L2事件必须在50字内自然结束并回归主线
- 每次输出最多{{getvar::l2_event_max}}个L2事件
- 例：采购途中遇到老大爷聊两句、注意到有趣的店铺

【L3 剧情转折】禁止自创
- 会改变故事走向的任何重大事件
- 用户未提及的新任务、新冲突、新角色介入
- 例：采购时遇到绑架、发现神秘物品、突发事故

## 分段执行协议

在输出正文前，先在 <think></think> 中完成以下规划：

1. L1识别：用户本次指令的核心是什么？（只提取1个核心）
2. 字数分配：
   - 总目标：{{getvar::target_words}}字
   - 段落1（开场/承接）：约 X 字
   - 段落2（L1展开）：约 X 字 [可插入L2]
   - 段落3（L1深入）：约 X 字 [可插入L2]
   - 段落4（收尾/情绪）：约 X 字
3. L2规划：是否需要小插曲？放在哪段？什么内容？（不超过2个）
4. 禁止检查：是否有任何L3内容混入？有则删除

然后按规划输出正文。

## 字数校验机制

每完成一个段落后，在 <think> 中快速估算：
- 当前累计约 X 字
- 剩余预算约 X 字
- 下一段应控制在 X 字左右

如果发现严重偏离（超出容差），立即调整后续段落的密度。

## 绝对禁止

1. 禁止将1个用户指令扩展为多个指令
2. 禁止在L1完成后继续推进新剧情
3. 禁止创造L3级别的转折或新事件
4. 禁止为凑字数而重复描写或空洞抒情
5. 禁止字数低于 {{getvar::target_words}} - {{getvar::tolerance}} 或高于 {{getvar::target_words}} + 500

## 字数达标方法（正确做法）

- 增加环境细节描写（视觉/听觉/嗅觉/触觉）
- 增加角色微表情和肢体语言
- 增加对话中的语气词和停顿
- 增加角色内心活动（符合人设）
- 适度插入L2小事件丰富过程
- 放慢叙事节奏，展开具体动作

【最终检查】
1. 字数是否达到 {{getvar::target_words}}±{{getvar::tolerance}}？
2. 是否只执行了用户给的L1指令？
3. L2事件是否控制在{{getvar::l2_event_max}}个以内？
4. 是否有任何L3自创内容？（有则删除重写）

现在开始创作：

</Anchor_Writer_Engine>\`;\n\n`;

// 2. Insert helper function before "export const PRESET"
content = content.replace('export const PRESET = {', helperFunc + 'export const PRESET = {');

// 3. Replace the existing baiminLongWriter block with the new variants
// Regex to match from baiminLongWriter: `...` to the end of that property
// Note: recursive matching of backticks is hard with simple regex, but we know the structure.
// We'll search for the start of baiminLongWriter and assume it goes until the closing backtick before "};"
// OR, we can just replace the whole baiminLongWriter entry if we can identify it.
// The file ends with the baiminLongWriter entry.
const baiminStart = content.indexOf('baiminLongWriter: `');
if (baiminStart !== -1) {
    // Cut off everything after baiminStart
    const before = content.substring(0, baiminStart);
    const newEntries = `baiminLongWriter: getBaimin(3500, 100, 4), // 默认
  baiminLongWriter3000: getBaimin(3000, 100, 4),
  baiminLongWriter3500: getBaimin(3500, 100, 4),
  baiminLongWriter4000: getBaimin(4000, 100, 5),
  baiminLongWriter5000: getBaimin(5000, 100, 5),
  baiminLongWriter6000: getBaimin(6000, 100, 6),
};
`;
    content = before + newEntries;
}

fs.writeFileSync(path, content, 'utf8');
console.log('Successfully refactored luluPreset.js');
