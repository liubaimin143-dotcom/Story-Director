# 模块分组系统设计文档

## 更新时间
2026-01-02

## 概述
为了简化导演模式的UI，将所有预设模块按照使用方式分为三大类：
1. **必选其一**（单选）- 下拉选择器/单选按钮
2. **可选单体**（多选）- 灯泡开关
3. **可选集合**（组开关）- 折叠组，一个开关控制整组

---

## 模块类型定义

### 1. moduleType: 'selectable-one'
**必选其一的单选模块**

- **特点**：同一个互斥组内只能选中一个
- **必需字段**：`mutuallyExclusive` - 互斥组名称
- **UI形式**：单选按钮/下拉选择器
- **示例**：
  ```javascript
  {
      id: 'deer-style-core',
      name: 'mr 鹿鹿 文风',
      moduleType: 'selectable-one',
      mutuallyExclusive: 'writing-style', // 互斥组
  }
  ```

**当前应用：**
- 文风选择组 (`writing-style`)：
  - mr 鹿鹿 文风
  - 第三份文风（群像/电波/幽默）
- 底部选择组 (`jailbreak-bottom`)：
  - 纯4底部
  - 4 think底部
  - 4 Thought for底部

---

### 2. moduleType: 'optional-single'
**可选的独立模块**

- **特点**：可独立开关，互不影响
- **必需字段**：无特殊字段
- **UI形式**：灯泡开关（💡 亮 / ⚫ 暗）
- **示例**：
  ```javascript
  {
      id: 'deer-jb-positive',
      name: '正越狱',
      moduleType: 'optional-single',
  }
  ```

**当前应用：**
- 正越狱
- 负越狱
- 适配API/Cookie

---

### 3. moduleType: 'optional-group'
**可选的集合模块**

- **特点**：多个模块作为一个整体，一个开关控制整组的启用/禁用
- **必需字段**：
  - `groupId` - 集合组ID
  - `groupName` - 集合组显示名称
- **UI形式**：折叠组，显示总token，可展开查看明细
- **示例**：
  ```javascript
  {
      id: 'deer-style-universal',
      name: '通用文风规则',
      moduleType: 'optional-group',
      groupId: 'style-assist-suite',
      groupName: '文风辅助套件',
      tokens: 200,
  }
  ```

**当前应用：**

#### 文风辅助套件 (`style-assist-suite`)
总计 ~3050 tokens
- 通用文风规则 ~200
- 女性词汇 ~500
- 男性词汇 ~150
- 禁词表 ~300
- 字数要求 ~100
- 知识库唤醒 ~600
- 文本指南 ~1200

#### 行为控制套件 (`behavior-suite`)
总计 ~520 tokens
- 防抢话 ~100
- 第三人称 ~200
- 防意外 ~100
- 语言 ~20
- 无缝链接 ~20
- 角色沙盘 ~80

#### 推理增强套件 (`reasoning-suite`)
总计 ~300 tokens
- COT开始 ~80
- COT结束 ~20
- 深度推理 ~100
- 深度叙事 ~80
- 回复框架 ~20

---

## 文件修改清单

### ✅ 已完成

1. **src/data/presets/modules/style.js**
   - 添加 moduleType 字段
   - 通用文风规则 → optional-group
   - mr 鹿鹿 文风 → selectable-one
   - 第三份文风 → selectable-one
   - 其他辅助模块 → optional-group

2. **src/data/presets/modules/jailbreak.js**
   - 底部三选一 → selectable-one
   - 正负越狱 → optional-single

3. **src/data/presets/modules/behavior.js**
   - 所有6个模块 → optional-group

4. **src/data/presets/modules/reasoning.js**
   - 所有5个模块 → optional-group

5. **src/utils/moduleGrouping.js**
   - 新建工具函数文件
   - 提供分组、互斥、token计算等功能

---

## 工具函数API

### groupModulesByType(modules)
按模块类型分组
```javascript
const grouped = groupModulesByType(allModules);
// 返回：
// {
//     selectableOne: {
//         'writing-style': [module1, module2],
//         'jailbreak-bottom': [module3, module4, module5]
//     },
//     optionalSingle: [module6, module7],
//     optionalGroup: {
//         'style-assist-suite': {
//             groupId: 'style-assist-suite',
//             groupName: '文风辅助套件',
//             modules: [...],
//             totalTokens: 3050
//         }
//     }
// }
```

### selectOneModule(modules, moduleId)
选中必选其一模块（自动处理互斥）
```javascript
const updated = selectOneModule(modules, 'deer-style-ensemble');
// 自动关闭同组其他模块，只启用选中的模块
```

### toggleGroupEnabled(modules, groupId, enabled)
切换集合组的启用状态
```javascript
const updated = toggleGroupEnabled(modules, 'style-assist-suite', true);
// 启用/禁用整个文风辅助套件
```

### isGroupEnabled(modules, groupId)
检查集合组是否全部启用
```javascript
const enabled = isGroupEnabled(modules, 'behavior-suite');
// 返回 true/false
```

### calculateGroupTokens(modules, groupId)
计算集合组的总token数
```javascript
const tokens = calculateGroupTokens(modules, 'style-assist-suite');
// 返回 3050
```

### formatTokens(tokens)
格式化token显示
```javascript
formatTokens(3050);  // "~3.1k"
formatTokens(200);   // "~200"
```

---

## UI设计方案

### 简化后的UI结构

```
鹿鹿预设配置
├─ 📝 文风选择 (必选)
│   ◉ mr 鹿鹿 文风 ~300 tokens
│   ○ 第三份文风 ~800 tokens
│
├─ 🔓 破限底部 (必选)
│   ◉ 纯4底部 ~350
│   ○ 4 think底部 ~400
│   ○ 4 Thought for底部 ~400
│
├─ ⚡ 越狱增强 (可选)
│   💡 正越狱 ~200
│   💡 负越狱 ~150
│   ⚫ API适配 ~800
│
├─ 🎨 文风辅助套件 (可选集合)
│   💡 ~3050 tokens ▼
│      ├─ 通用文风规则 ~200
│      ├─ 女性词汇 ~500
│      ├─ 男性词汇 ~150
│      ├─ 禁词表 ~300
│      ├─ 字数要求 ~100
│      ├─ 知识库唤醒 ~600
│      └─ 文本指南 ~1200
│
├─ 🎭 行为控制套件 (可选集合)
│   💡 ~520 tokens ▼
│      ├─ 防抢话 ~100
│      ├─ 第三人称 ~200
│      ├─ 防意外 ~100
│      ├─ 语言 ~20
│      ├─ 无缝链接 ~20
│      └─ 角色沙盘 ~80
│
└─ 🧠 推理增强套件 (可选集合)
    💡 ~300 tokens ▼
       ├─ COT开始 ~80
       ├─ COT结束 ~20
       ├─ 深度推理 ~100
       ├─ 深度叙事 ~80
       └─ 回复框架 ~20
```

---

## 待实现的UI组件

### 1. SelectableOneGroup 组件
单选组件，支持互斥逻辑
```jsx
<SelectableOneGroup
    title="文风选择"
    icon="📝"
    options={writingStyleModules}
    selectedId={selectedWritingStyle}
    onChange={handleSelectStyle}
/>
```

### 2. OptionalSingleGroup 组件
独立开关组件
```jsx
<OptionalSingleGroup
    title="越狱增强"
    icon="⚡"
    modules={jailbreakModules}
    onToggle={handleToggleSingle}
/>
```

### 3. OptionalGroupCollapse 组件
折叠集合组件
```jsx
<OptionalGroupCollapse
    groupId="style-assist-suite"
    groupName="文风辅助套件"
    icon="🎨"
    modules={styleAssistModules}
    totalTokens={3050}
    enabled={isStyleSuiteEnabled}
    onToggleGroup={handleToggleGroup}
/>
```

---

## ModuleCard 改动

### 移除的元素
- ❌ "来源"字段显示
- ❌ "三选一"标签

### 新增的元素
- ✅ 在来源位置显示token数量
- ✅ 支持集合组展示样式

---

## 使用示例

### 初始化模块
```javascript
import { groupModulesByType } from '@/utils/moduleGrouping';
import STYLE_MODULES from '@/data/presets/modules/style';
import JAILBREAK_MODULES from '@/data/presets/modules/jailbreak';
// ... 其他模块

const allModules = [
    ...STYLE_MODULES,
    ...JAILBREAK_MODULES,
    ...BEHAVIOR_MODULES,
    ...REASONING_MODULES,
];

const grouped = groupModulesByType(allModules);
```

### 处理文风选择
```javascript
import { selectOneModule } from '@/utils/moduleGrouping';

function handleSelectWritingStyle(styleId) {
    const updated = selectOneModule(modules, styleId);
    setModules(updated);
}
```

### 处理集合组开关
```javascript
import { toggleGroupEnabled, isGroupEnabled } from '@/utils/moduleGrouping';

function handleToggleSuite(groupId) {
    const currentState = isGroupEnabled(modules, groupId);
    const updated = toggleGroupEnabled(modules, groupId, !currentState);
    setModules(updated);
}
```

---

## 验证工具

使用 `validateModuleConfig` 验证配置完整性：
```javascript
import { validateModuleConfig } from '@/utils/moduleGrouping';

const result = validateModuleConfig(allModules);
if (!result.valid) {
    console.error('模块配置错误：', result.errors);
}
```

---

## 总结

这套分组系统实现了：
1. ✅ 清晰的模块分类标记（供AI理解）
2. ✅ 完整的工具函数支持
3. ✅ 简化的UI结构设计
4. ✅ 互斥逻辑自动处理
5. ✅ 集合组统一管理

用户只需要：
- 2个单选（文风、底部）
- 3个独立开关（越狱）
- 3个集合开关（辅助套件）

相比原来几十个独立模块，UI变得非常简洁！
