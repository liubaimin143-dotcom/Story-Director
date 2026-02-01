# My Story 🧞‍♂️

## 📚 Introduction
My Story is a modern, intelligent **Novel Creation and Worldview Management System**. It is not merely a text editor, but a comprehensive creation platform integrated with AI assistance, character management, and plot simulation. Through four core modes—**"Theater"**, **"Advisor"**, **"Screenwriter"**, and **"Director"**—it provides full-process support for creators from the initial burst of inspiration to the final detailed polishing.

The frontend is built with React + Vite, featuring smooth animations and a modern UI design; the backend is based on Node.js Express and SQLite, providing robust data storage and state management.

## 🌟 Core Features

### 1. 🎬 Director Mode — AI Brain Console
*The core configuration center of the system, used for fine-grained control over AI writing style and logic.*
- **Multi-dimensional Preset Management**: Supports independent configuration for Novel, Chat, and Stitch modes.
- **Modular Stitch System**: Supports the free combination of 20+ functional modules like "Anti-gravity Suffix", "Baimin Fusion", etc.
- **Multi-AI Collaboration**: Configures models and weights for Mastermind, Writer, and Reviewer roles respectively.

### 2. 🎭 Theater Mode — Immersive Reading
- Provides an immersive reading experience, supporting various visual themes like Modern, Fantasy, Light Novel, etc.

### 3. 🧠 Advisor Mode — Inspiration & Settings
- Your AI writing consultant. Responsible for worldview building, plot logic organization, and character relationship deduction.

### 4. ✍️ Screenwriter Mode — Focused Writing
- A pure Markdown writing environment supporting chapter management and version snapshots.

## 🧠 Future Intelligence: Deep Learning & PyTorch Integration (AI Extensions)

This project plans to deeply integrate deep learning frameworks like **PyTorch**, upgrading the system from a simple "API call tool" to a true "Local Creation Engine":

### 1. Local Multimodal Generation
- **Stable Diffusion Character Generation**: One-click generation of localized character portraits and scene images in character cards using the PyTorch-driven Diffusers library.
- **Emotional TTS**: Integrate GPT-SoVITS or Bark models. Provide expressive local voice acting for characters in "Theater Mode" based on plot emotional ups and downs.

### 2. Creative Assistant Deep Evolution (Localized SLM)
- **Private Style Fine-tuning**: Supports users uploading their own historical works to fine-tune small models like Llama/Mistral using PyTorch, training an exclusive "Writing Doppelganger".
- **Deep Semantic RAG System**: Uses vector databases (FAISS+PyTorch) to implement precise foreshadowing retrieval from millions of words of original documents, avoiding setting conflicts.

### 3. Intelligent Automation in Director Mode
- **Real-time Style/Pacing Monitoring**: Uses local NLP models to monitor style deviation and emotional curves of the current chapter, providing instant warnings when the plot becomes "watered down" or "collapsed".
- **Automated Script Extraction**: Automatically identifies dialogue and action descriptions in the novel and converts them into structured scripts usable in Theater Mode.

## 🧩 Featured Component: Dynamic Mesh Card
The core component system located in `src/components/CharacterCard`.
- **Highly Flexible**: Supports 3/4/6 column layouts, automatically adapting to different genres like Modern Urban, Cultivation Fantasy, etc.
- **Atomic Componentization**: Splits character attributes into reusable atomic components, supporting infinite expansion.

## 🛠️ Tech Stack

### Frontend & Core Backend
- **Frontend**: React 19, Vite 6, Zustand, Framer Motion
- **Backend**: Node.js, Express, SQLite (better-sqlite3)

### Planned AI Architecture
- **AI Inference Engine**: Python FastAPI (Sidecar Mode) + PyTorch
- **Frontend Inference**: Transformers.js (for browser-side lightweight NLP tasks)
- **Storage**: Introduce Local Vector Database

## 📂 Directory Structure

```
my-story/
├── src/
│   ├── components/
│   │   ├── CharacterCard/   # 🌟 Dynamic Mesh Card System
│   │   ├── director/        # Director Mode UI Components
│   │   └── Layout/          # Global Layout
│   ├── pages/               # Main Routes for Four Modes
│   ├── data/                # Presets
│   └── ...
├── server/
│   ├── db/                  # Database Logic
│   ├── routes/              # API Routes
│   └── index.js             # Main Entry Point
├── scripts/                 # (Planned) PyTorch Scripts Directory
└── ...
```

## 🚀 Getting Started

### Runtime Environment
- Node.js v18+
- Python 3.10+ (for running currently planned deep learning services)

### Startup Command
```bash
npm install
npm run dev:all
```

## 🗓️ Roadmap
- [x] **Basic Skeleton**: React + Vite setup, four core mode routes functional.
- [x] **Character Cards**: Dynamic mesh layout and componentization implemented.
- [x] **Director Mode**: Core AI preset management and Stitch system.
- [ ] **Deep Learning Integration (PyTorch)**: Introduce local NLP, sentiment analysis, and multimodal generation capabilities.
- [ ] **Dedicated Small Model Fine-tuning**: Support user uploading work libraries to train exclusive style models.
- [ ] **Plot Engine (v2)**: Automated plot deduction system based on nodes and vector databases.

---
*Documentation updated: 2026-02-01*
