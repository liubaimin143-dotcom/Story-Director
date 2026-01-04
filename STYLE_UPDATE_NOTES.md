# 鹿鹿预设文风更新说明

## 更新时间
2026-01-02

## 更新内容

### 1. 新增模块

#### ✅ 通用文风规则（必需模块）
- **模块ID**: `deer-style-universal`
- **状态**: 始终启用，不可关闭
- **Token数**: ~200
- **包含规则**:
  1. 【禁止用颜色代称人物】- 用身高/气质/行为特征代替颜色
  2. 【禁止在内心独白里用颜色描述】- 内心活动避免颜色词
  3. 【刘百民特殊处理】- 特定角色的极简描写规则
  4. 【方言/口音通过台词本身体现】- 不描述口音，直接在对话中体现

#### ✨ 第三份文风（群像/电波/幽默）
- **模块ID**: `deer-style-ensemble`
- **状态**: 可选，与"mr 鹿鹿 文风"互斥（二选一）
- **Token数**: ~800
- **风格特点**:
  - 模仿蝴蝶蓝、江南、西尾维新的叙事风格
  - 轻松幽默+快节奏
  - 短中句为主，节奏感强
  - 对话式内心独白
  - 梗文化与适当吐槽
  - 群像描写友好
  - 最小化比喻/隐喻，直接描述

### 2. 修改模块

#### 📝 mr 鹿鹿 文风（已优化）
- **模块ID**: `deer-style-core`
- **变化**:
  - 移除了4条已迁移到"通用文风规则"的内容
  - 保留核心细腻描写风格
  - Token数从400减少到300
  - 新增"旁观者简化描写"规则
- **互斥**: 与"第三份文风"互斥（二选一）

### 3. 模块关系

```
文风模块结构：
├── deer-style-universal (必需，始终启用)
│   ├── 禁止颜色代称人物
│   ├── 禁止内心独白用颜色
│   ├── 刘百民特殊处理
│   └── 方言台词化
│
└── 二选一（默认选择 mr 鹿鹿 文风）
    ├── deer-style-core (mr 鹿鹿 文风)
    │   └── 细腻描写+陈词滥调规避
    │
    └── deer-style-ensemble (第三份文风)
        └── 群像+幽默+快节奏
```

### 4. 使用方式

#### 在代码中切换文风：

**方法1：修改 deer.js 默认启用的文风**

```javascript
// 文件：src/data/presets/presets/deer.js

const DEER_MODULE_IDS = [
    // ...其他模块
    'deer-style-universal',        // 必需
    'deer-style-core',             // mr 鹿鹿 文风（默认）
    // 'deer-style-ensemble',      // 取消注释启用第三份文风
    // ...
];
```

**方法2：在UI中动态切换**（需要实现互斥逻辑）

目前UI暂时不支持自动互斥，需要手动：
1. 打开导演模式
2. 筛选"文风"类别
3. 关闭"mr 鹿鹿 文风"
4. 启用"第三份文风"

### 5. Token 影响

- **通用规则**: +200 tokens
- **mr 鹿鹿 文风**: -100 tokens (从400减至300)
- **第三份文风**: +800 tokens (新增，可选)

**总计**:
- 使用 mr 鹿鹿 文风：+100 tokens
- 使用第三份文风：+700 tokens

### 6. 待实现功能

#### 🔲 UI互斥逻辑
需要在ModuleWorkspace或相关组件中添加：
```javascript
// 检测互斥冲突
const handleModuleToggle = (module) => {
    if (module.mutuallyExclusive) {
        // 关闭同组其他模块
        const group = module.mutuallyExclusive;
        modules.forEach(m => {
            if (m.mutuallyExclusive === group && m.id !== module.id) {
                // 关闭m
            }
        });
    }
    // 切换当前模块
};
```

#### 🔲 必需模块保护
```javascript
// 防止关闭必需模块
const handleModuleToggle = (module) => {
    if (module.required) {
        alert('通用文风规则是必需模块，不能关闭');
        return;
    }
    // 正常切换
};
```

## 文件修改清单

- ✅ `src/data/presets/modules/style.js` - 添加新模块，修改现有模块
- ✅ `src/data/presets/presets/deer.js` - 更新模块ID列表
- ⏳ UI组件 - 待添加互斥逻辑

## 测试建议

1. 检查"通用文风规则"是否始终生效
2. 测试两种文风的切换
3. 验证Token统计是否正确
4. 确认生成内容符合预期风格

## 回滚方法

如需回滚到之前版本，恢复以下文件：
```bash
git checkout HEAD -- src/data/presets/modules/style.js
git checkout HEAD -- src/data/presets/presets/deer.js
```
