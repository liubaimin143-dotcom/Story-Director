# My Story (我的故事) 🧞‍♂️

## 📚 项目简介 (Introduction)
My Story 是一个现代化、智能化的 **小说创作与世界观管理系统**。它不仅仅是一个文本编辑器，更是一个集成了 AI 辅助、角色管理、剧情推演的综合创作平台。通过 "剧场"、"军师"、"编剧"、"导演" 四大核心模式，为创作者提供从灵感爆发到细致打磨的全流程支持。

前端采用 React + Vite 构建，拥有流畅的动画与现代化的 UI 设计；后端基于 Node.js Express 与 SQLite，提供稳健的数据存储与状态管理。

## 🌟 核心功能 (Core Features)

### 1. 🎬 导演模式 (Director Mode) —— AI 大脑控制台
*这是系统的核心配置中心，用于精细控制 AI 的写作风格与逻辑。*
- **多维预设管理**：支持小说、聊天、缝合 (Stitch) 三种模式独立配置。
- **模块化拼接 (Stitch System)**：支持“反重力后缀”、“百民融合”等 20+ 功能模块的自由组合。
- **多 AI 协作**：分别配置主脑、文豪、审核三个角色的模型与权重。

### 2. 🎭 剧场模式 (Theater Mode) —— 沉浸式阅览
- 提供沉浸式阅读体验，支持现代、玄幻、轻小说等多种视觉主题。

### 3. 🧠 军师模式 (Advisor Mode) —— 灵感与设定
- 您的 AI 写作顾问。负责世界观构建、剧情逻辑梳理、人物关系推演。

### 4. ✍️ 编剧模式 (Screenwriter Mode) —— 专注写作
- 纯净的 Markdown 写作环境，支持章节管理与版本快照。

## 🧠 未来智能：深度学习与 PyTorch 集成 (AI Extensions)

本项目计划深度集成 **PyTorch** 等深度学习框架，将系统从单纯的“接口调用工具”升级为真正的“本地化创作引擎”：

### 1. 本地化多模态生成 (Local Multimodal)
- **Stable Diffusion 角色生图**：通过 PyTorch 驱动的 Diffusers 库，实现在角色卡片中一键生成本地化的人物绘图与场景图。
- **情感语音合成 (TTS)**：集成 GPT-SoVITS 或 Bark 模型。根据剧情的情感起伏，在“剧场模式”中为角色提供极具表现力的本地语音点读。

### 2. 创作助手深度演化 (Localized SLM)
- **私有化文风微调 (Fine-tuning)**：支持用户上传自己的历史作品，利用 PyTorch 对 Llama/Mistral 等小模型进行微调，训练出专属的“文笔分身”。
- **深度语义 RAG 系统**：利用向量数据库 (FAISS+PyTorch) 实现对数百万字原著文档的精准伏笔检索，避免设定冲突。

### 3. 导演模式的智能自动化
- **实时文风/节奏监控**：利用本地 NLP 模型监控当前章节的文风偏移与情感曲线，在剧情“注水”或“崩坏”时即时预警。
- **自动化剧本提取**：自动识别小说中的对话与动作描述，并转化为剧场模式可用的结构化脚本。

## 🧩 特色组件：动态网格角色卡片 (Dynamic Mesh Card)
位于 `src/components/CharacterCard` 的核心组件系统。
- **高度灵活**：支持 3/4/6 列布局，自动适配现代都市、修仙玄幻等不同题材。
- **原子组件化**：将角色属性拆分为可复用的原子组件，支持无限扩展。

## 🛠️ 技术架构 (Tech Stack)

### 前端与核心后端
- **前端**: React 19, Vite 6, Zustand, Framer Motion
- **后端**: Node.js, Express, SQLite (better-sqlite3)

### 计划引入的 AI 架构
- **AI 推理引擎**: Python FastAPI (Sidecar模式) + PyTorch
- **前端推理**: Transformers.js (用于浏览器侧轻量级 NLP 任务)
- **存储**: 引入本地向量索引 (Vector Database)

## 📂 目录结构 (Directory Structure)

```
my-story/
├── src/
│   ├── components/
│   │   ├── CharacterCard/   # 🌟 动态网格卡片系统
│   │   ├── director/        # 导演模式 UI 组件
│   │   └── Layout/          # 全局布局
│   ├── pages/               # 四大模式主路由
│   ├── data/                # 预设数据 (Presets)
│   └── ...
├── server/
│   ├── db/                  # 数据库逻辑
│   ├── routes/              # API 路由
│   └── index.js             # 主入口
├── scripts/                 # (Planned) PyTorch 脚本目录
└── ...
```

## 🚀 快速开始 (Getting Started)

### 运行环境
- Node.js v18+
- Python 3.10+ (用于运行未来计划中的深度学习服务)

### 启动命令
```bash
npm install
npm run dev:all
```

## 🗓️ 开发路线 (Roadmap)
- [x] **基础骨架**: React + Vite 搭建，四大模式路由跑通。
- [x] **角色卡片**: 动态网格布局与组件化实现。
- [x] **导演模式**: 核心 AI 预设管理与缝合系统。
- [ ] **深度学习集成 (PyTorch)**: 引入本地化 NLP、情感分析与多模态生成能力。
- [ ] **专用小模型微调**: 支持用户投喂作品库训练专属文风模型。
- [ ] **剧情引擎 (v2)**: 基于节点与向量数据库的自动化剧情推演系统。

---
*文档更新时间: 2026-02-01*
