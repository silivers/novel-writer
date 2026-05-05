# 📖 AI 小说创作工坊

> 一款纯前端、零后端的智能小说创作辅助工具，集成多 AI 模型，支持章节生成、角色管理、世界观构建、伏笔追踪与逻辑关系图谱分析。

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Vue](https://img.shields.io/badge/vue-3.4-green.svg)](https://vuejs.org/)
[![Vite](https://img.shields.io/badge/vite-5.0-purple.svg)](https://vitejs.dev/)

## ✨ 核心功能

| 功能模块 | 说明 |
|---------|------|
| 🤖 多 AI 模型 | 支持 OpenAI GPT-3.5/4、Google Gemini Pro |
| 📝 智能向导 | AI 自动生成大纲、角色设定和世界观 |
| 👥 角色管理 | 角色属性、关系网络管理 |
| 📖 章节编辑 | 创建、编辑、AI 润色、重新生成 |
| 🌍 世界观设定 | 完整的故事背景、等级体系构建 |
| 🎭 伏笔管理 | 智能追踪伏笔，提醒未回收线索 |
| 🕸️ 关系图谱 | 可视化章节逻辑关系（因果/伏笔/呼应） |
| 🔄 一键重写 | 根据 AI 分析建议自动重写问题章节 |
| 📦 数据导入导出 | 项目完整备份与恢复 |
| 🎨 自定义风格 | 可配置写作风格（语气/视角/关键词） |
| 📏 字数限制 | 用户可设置 AI 生成字数上限 |

## 🎯 适用场景

- **网文作者**：快速生成章节、管理复杂伏笔
- **奇幻/科幻作家**：构建完整的等级体系和世界观
- **编剧**：可视化剧本情节逻辑关系
- **创作爱好者**：零门槛开始写作，AI 辅助灵感

## 🏗️ 技术架构
┌─────────────────────────────────────────┐
│ 浏览器 (IndexedDB) │
│ - 所有数据本地存储 │
│ - 无需后端，零部署成本 │
└─────────────────┬───────────────────────┘
│
┌─────────────────▼───────────────────────┐
│ Vue 3 + Pinia + Dexie │
│ - 响应式状态管理 │
│ - 生产级本地数据库 │
└─────────────────┬───────────────────────┘
│
┌─────────────────▼───────────────────────┐
│ AI API 直接调用 (用户自备 Key) │
│ - OpenAI / Gemini │
│ - 前端调用，密钥不上传 │
└──────────────────────────────────────────┘

**核心技术栈**：

- **前端框架**：Vue 3 (Composition API)
- **状态管理**：Pinia
- **本地数据库**：Dexie.js (IndexedDB 封装)
- **富文本编辑**：TipTap (基于 ProseMirror)
- **关系图谱**：ECharts
- **构建工具**：Vite
- **AI 接口**：OpenAI API / Google Gemini API

## 🚀 快速开始

### 环境要求

- Node.js 18+ 
- npm 或 yarn 或 pnpm

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/yourusername/novel-writer.git
cd novel-writer

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev

# 4. 打开浏览器访问
# http://localhost:3000

# 生产构建


# 构建静态文件
npm run build

# 预览构建结果
npm run preview
```
#项目结构
| 文件/目录路径 | 类型 | 说明 |
|--------------|------|------|
| novel-ai-studio/ | 目录 | 项目根目录 |
| ├── index.html | 文件 | 应用入口 HTML 文件 |
| ├── package.json | 文件 | npm 依赖和脚本配置 |
| ├── vite.config.js | 文件 | Vite 构建工具配置 |
| ├── public/ | 目录 | 静态资源目录 |
| │   └── vite.svg | 文件 | Vite 图标文件 |
| └── src/ | 目录 | 源代码目录 |
|     ├── main.js | 文件 | 应用入口文件 |
|     ├── style.css | 文件 | 全局样式文件 |
|     ├── App.vue | 文件 | 根 Vue 组件 |
|     ├── components/ | 目录 | Vue 组件目录 |
|     │   ├── ChapterEditor.vue | 文件 | 章节编辑器组件 |
|     │   ├── ChapterGraph.vue | 文件 | 关系图谱组件 |
|     │   ├── CharacterManager.vue | 文件 | 角色管理组件 |
|     │   ├── ForeshadowingManager.vue | 文件 | 伏笔管理组件 |
|     │   ├── RewriteSuggestion.vue | 文件 | 重写建议组件 |
|     │   ├── TipTapEditor.vue | 文件 | 富文本编辑器组件 |
|     │   └── WorldBuilder.vue | 文件 | 世界观构建组件 |
|     ├── stores/ | 目录 | Pinia 状态管理目录 |
|     │   ├── project.js | 文件 | 项目数据状态管理 |
|     │   └── chapterGraph.js | 文件 | 图谱数据状态管理 |
|     └── utils/ | 目录 | 工具函数目录 |
|         ├── ai.js | 文件 | AI API 调用封装 |
|         ├── db.js | 文件 | IndexedDB 数据库配置 |
|         └── graphAnalyzer.js | 文件 | 图谱分析算法 |

# 使用指南

## 1. 首次配置

点击侧边栏的「AI 模型设置」

输入你的 OpenAI API Key 或 Gemini API Key

选择默认使用的模型（GPT-3.5 Turbo 推荐用于日常生成）

设置默认生成字数

注意： API Key 仅存储在浏览器本地，不会上传到任何服务器

## 2. 创建项目

点击侧边栏的「+」按钮

输入项目名称

点击「创建」

## 3. 生成章节

在「章节」标签页中

在底部输入框输入章节大纲或灵感

点击「AI 生成」

等待 AI 完成创作

## 4. 管理角色

切换到「角色」标签页

点击「+ 添加角色」

填写角色名称、描述和属性

可在角色之间建立关系网络

## 5. 构建世界观

切换到「世界观」标签页

设置世界名称、描述、时间线

配置等级体系（支持修仙、魔法、科技等）

## 6. 伏笔管理

切换到「伏笔」标签页

点击「+ 添加伏笔」

选择埋设的章节和重要程度

在后续章节中标记回收

## 7. 关系图谱分析

切换到「关系图谱」标签页

点击「AI 智能分析关系」

系统自动分析章节之间的逻辑关系

查看分析报告，根据建议一键重写问题章节

## 8. 数据备份与恢复

导出： 点击侧边栏「导出项目」，下载 JSON 备份文件

导入： 点击侧边栏「导入项目」，选择之前导出的 JSON 文件

## 🔧 AI 模型配置说明

### OpenAI API Key 获取

访问 OpenAI Platform

注册/登录账号

进入 API Keys 页面

点击「Create new secret key」

复制生成的密钥（格式：sk-...）

### Gemini API Key 获取

访问 Google AI Studio

登录 Google 账号

点击「Create API Key」

复制生成的密钥（格式：AIza...）

### 模型对比

| 模型 | 优点 | 适合场景 |
|------|------|----------|
| GPT-3.5 Turbo | 速度快、成本低 | 日常章节生成、大纲创作 |
| GPT-4 | 质量高、逻辑强 | 关键章节、重写优化 |
| Gemini Pro | 免费额度大 | 入门尝鲜、大量生成 |

## 📊 数据存储说明

存储方式： IndexedDB（浏览器内置数据库）

数据位置： 完全存储在用户本地

数据安全： 未加密（建议定期导出备份）

存储限制： 取决于浏览器，通常 > 50MB

跨设备同步： 需要手动导出/导入