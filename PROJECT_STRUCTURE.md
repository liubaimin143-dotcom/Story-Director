# My Story 项目结构

## 📁 完整目录树

```
my-story/
├── src/
│   ├── types/                          # 类型定义
│   │   └── cardLayout.js              # 角色卡片布局类型定义
│   │
│   ├── config/                         # 配置文件
│   │   └── layouts/                   # 卡片布局配置
│   │       ├── sixColumnLayout.js     # 六列布局（现代都市）
│   │       ├── fourColumnLayout.js    # 四列布局（修仙玄幻）
│   │       ├── threeColumnLayout.js   # 三列布局（轻小说）
│   │       └── index.js               # 布局注册表
│   │
│   ├── components/                     # React组件
│   │   ├── Layout/                    # 全局布局组件
│   │   │   └── ...
│   │   │
│   │   └── CharacterCard/             # 🆕 角色卡片组件（动态网格系统）
│   │       ├── DynamicCard.jsx        # 动态网格卡片主组件
│   │       ├── DynamicCard.css        # 卡片样式
│   │       ├── FieldComponents.jsx    # 字段组件库（9种原子组件）
│   │       ├── FieldComponents.css    # 字段组件样式
│   │       ├── Example.jsx            # 使用示例组件
│   │       ├── Example.css            # 示例样式
│   │       ├── index.js               # 导出文件
│   │       └── README.md              # 组件文档
│   │
│   ├── data/                          # 数据文件
│   │   └── mockCharacters.js          # 🆕 Mock角色数据
│   │
│   ├── pages/                         # 页面组件
│   │   ├── TheaterMode.jsx            # 剧场模式
│   │   ├── TheaterMode.css
│   │   ├── ScreenwriterMode.jsx       # 编剧模式
│   │   ├── DirectorMode.jsx           # 导演模式
│   │   └── index.js
│   │
│   ├── styles/                        # 全局样式
│   │   └── ...
│   │
│   ├── App.jsx                        # 应用主入口
│   └── main.jsx                       # React挂载入口
│
├── 设计/
│   └── UI需求文档.md                   # ✅ 已更新（添加动态网格说明）
│
├── 动态网格卡片系统说明.md              # 🆕 技术方案总结文档
│
├── package.json
├── vite.config.js
└── index.html
```

## 🎯 核心模块说明

### 1️⃣ 动态网格卡片系统 (NEW!)

**位置**: `src/components/CharacterCard/`

**功能**: 灵活可配置的角色卡片布局系统

**核心文件**:
- `DynamicCard.jsx` - 主组件，根据配置动态渲染
- `FieldComponents.jsx` - 9种可复用原子组件
- `Example.jsx` - 完整使用示例

**特点**:
- ✅ 列数可变（3/4/6列或任意）
- ✅ 字段完全可定制
- ✅ 支持左右镜像
- ✅ 组件化设计

### 2️⃣ 布局配置系统

**位置**: `src/config/layouts/`

**功能**: 预设和自定义布局模板

**预设布局**:
- `sixColumnLayout.js` - 现代都市小说（信息丰富）
- `fourColumnLayout.js` - 修仙玄幻（战力导向）
- `threeColumnLayout.js` - 轻小说（极简风格）

**扩展**: 可随时添加新布局模板

### 3️⃣ 类型系统

**位置**: `src/types/cardLayout.js`

**功能**: JSDoc类型定义

**包含**:
- `CardLayoutConfig` - 布局配置类型
- `CharacterData` - 角色数据类型
- `ComponentConfig` - 组件配置类型

### 4️⃣ 测试数据

**位置**: `src/data/mockCharacters.js`

**功能**: 不同布局的测试数据

**包含**:
- 现代小说角色数据
- 修仙小说角色数据
- 轻小说角色数据

## 🔄 开发进度

### ✅ 第一批：基础骨架
- [x] React + Vite 项目搭建
- [x] 路由系统
- [x] 全局布局
- [x] 三大模式骨架

### ✅ 第二批：角色卡片系统
- [x] 动态网格布局框架
- [x] 可复用字段组件库
- [x] 数据模型设计
- [x] 三种预设布局
- [x] Mock测试数据

### 🚧 第三批：动态交互 (待开发)
- [ ] 渐进式舞台逻辑
- [ ] 冲突场景布局
- [ ] 过渡动画
- [ ] 状态管理

### 🚧 第四批：API集成 (待开发)
- [ ] 生图API
- [ ] 语音API
- [ ] 剧情引擎

## 📚 相关文档

- [UI需求文档](../设计/UI需求文档.md) - 完整UI设计规范
- [动态网格系统说明](../动态网格卡片系统说明.md) - 技术方案总结
- [组件使用指南](./src/components/CharacterCard/README.md) - 卡片组件文档

## 🔑 关键设计决策

1. **为什么选择动态网格而非固定布局？**
   - 不同小说类型字段需求差异大
   - 未来可能需要更多或更少的列
   - 配置优于硬编码

2. **为什么用组件化而非整体渲染？**
   - 组件可复用，减少重复代码
   - 灵活组合，适应不同布局
   - 易于扩展新组件类型

3. **为什么数据分层（core + extensions）？**
   - core保证最小通用字段
   - extensions完全灵活，适配任何小说
   - 避免数据结构冲突

4. **为什么使用JSDoc而非TypeScript？**
   - 项目已用JSX，保持一致性
   - JSDoc提供足够的类型提示
   - 无需额外编译步骤
