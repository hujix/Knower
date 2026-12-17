<div align="center">

# 知客 · Knower

**Know more, be more.**  
*AI-Powered Search & Conversational Q&A Engine · 基于 AI 的智能搜索与多轮问答引擎*

<br />

![Nuxt 3](https://img.shields.io/badge/Nuxt_3-00DC82?style=for-the-badge&logo=nuxt&logoColor=white)
![Vue 3](https://img.shields.io/badge/Vue_3-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0EA5E9?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-412991?style=for-the-badge&logo=openai&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-334155?style=for-the-badge&logo=ollama&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-6366F1?style=for-the-badge)

</div>

---

## ✨ Overview · 项目简介

**Knower (知客)** is a full-stack AI search and conversational Q&A web application built with **Nuxt 3 (SSR)**, **Vue 3**, **Supabase**, and a unified multi-provider **LLM layer (OpenAI & Ollama)**. Given a user's question, Knower analyzes search intent, rewrites queries (with optional time-range filtering and URL summarization), retrieves real-time web & image sources, and streams grounded answers with rich Markdown, LaTeX math, syntax-highlighted code, and interactive source citations over Server-Sent Events (SSE).

**知客 (Knower)** 是一款基于 **Nuxt 3 (SSR)**、**Vue 3**、**Supabase** 与多模型 **LLM 抽象层（支持 OpenAI 兼容接口 & 本地 Ollama）** 构建的全栈 AI 智能搜索与多轮问答应用。它能自动分析用户意图、改写搜索词（支持时间范围限定与网页 URL 总结）、调用检索服务获取实时网页与图片信息，并通过 SSE 流式输出带来源卡片、Markdown、LaTeX 数学公式与代码高亮的结构化回答。

---

## 🚀 Key Features · 核心特性

- **🧠 AI Intent Analysis & Web RAG · 智能意图识别与检索增强**
  - Analyzes user queries with an LLM step before retrieval to extract URLs, rewrite search queries, and infer time-range constraints (`timeLimit`), then synthesizes grounded answers from retrieved web and image results.
  - 检索前先通过大模型进行意图理解、URL 提取、查询改写与时效判断，再结合实时网页与图片检索结果生成有据可依的回答。
- **⚡ Real-Time SSE Streaming & Abort Control · 实时 SSE 流式响应与中断控制**
  - Streams incremental search progress (`SearchSteps`), source cards (`SearchResultCard`), and token-by-token responses (`CONNECT` / `CHUNK` / `DONE` / `ERROR`) with instant client-side stop/abort support.
  - 全链路 SSE 流式推送搜索步骤、参考来源与回答正文，支持前端随时中断生成并联动后端释放模型推理。
- **🔌 Unified Multi-Provider LLM Layer · 统一多模型适配层**
  - Pluggable `LLMProvider` abstraction supporting **OpenAI-compatible APIs** (with comma-separated multi-key support) and local **Ollama** models, allowing separate model configurations for intent analysis vs. answer synthesis.
  - 内置可扩展的 `LLMProvider` 接口，同时支持 **OpenAI 兼容接口**（支持多 Key 配置）与本地 **Ollama**，支持为意图分析与对话生成分别指定模型。
- **📝 Rich Content Rendering · 富文本与公式渲染**
  - Powered by `markdown-it`, KaTeX (`@iktakahiro/markdown-it-katex`), and `highlight.js` (`atom-one-dark`) for crisp Markdown, mathematical equations, code blocks, and one-click copy.
  - 内置 Markdown、KaTeX 数学公式与代码语法高亮，提供清晰的代码块与答案复制交互。
- **💬 Multi-Turn Threads & Supabase Auth · 多轮会话与鉴权持久化**
  - Supports guest first-turn search and authenticated multi-turn conversations backed by **Supabase Auth + PostgreSQL** (with Row-Level Security policies) and automatic AI conversation title generation.
  - 支持访客首轮体验与登录后的多轮连续追问，基于 **Supabase Auth + PostgreSQL（含 RLS 行级安全策略）** 持久化会话历史，并自动生成会话标题。
- **🌍 Global-Ready UI & Security · 多语言、主题切换与安全防护**
  - Ships with **11 locales** (`zh-CN`, `zh-TW`, `en-US`, `ja-JP`, `ko-KR`, `es-ES`, `ar-EG`, `sw-KE`, `hi-IN`, `th-TH`, `vi-VN`), dark/light mode, 17 `shadcn-vue` UI primitives, `nuxt-security` CSRF & security headers, and Vercel serverless deployment support.
  - 内置 **11 种语言国际化**、暗黑/浅色主题切换、17 个 `shadcn-vue` 组件、`nuxt-security` CSRF 与安全响应头防护，开箱适配 Vercel 部署。

---

## 🏗️ Architecture · 架构流程

```mermaid
flowchart LR
    U["User Query / URL"] --> FE["Nuxt 3 Frontend (useChat / Pinia)"]
    FE -->|"POST /api/v1/search/completions (SSE)"| API["Nitro Server API"]
    API -->|"1. Intent & Query Rewrite"| LLM1["LLMProvider (OpenAI / Ollama)"]
    LLM1 -->|"2. Web / URL Retrieval"| SEARCH["Search Backend (/api/v1/search)"]
    SEARCH -->|"3. Grounded Context"| LLM2["LLMProvider (Streaming Chat)"]
    LLM2 -->|"4. Cited SSE Chunks"| FE
    API -->|"5. Auth & History (RLS)"| DB["Supabase (Auth + PostgreSQL)"]
```

---

## 🛠️ Tech Stack · 技术栈

| Category · 分类 | Technologies · 技术选型 |
| :--- | :--- |
| **Framework** | Nuxt `3.16` (SSR), Vue `3.5`, TypeScript, Nitro (Vercel Serverless) |
| **UI & Styling** | Tailwind CSS, `@tailwindcss/typography`, `shadcn-nuxt` (`radix-vue`), `lucide-vue-next`, `@nuxtjs/color-mode`, `vue-sonner` |
| **AI & LLM** | `openai` SDK, `ollama` SDK, Custom Prompt & SSE Streaming Pipeline |
| **Content Rendering** | `markdown-it`, `@iktakahiro/markdown-it-katex`, `highlight.js` |
| **State & Database** | Pinia (`pinia-plugin-persistedstate`), Supabase (`@nuxtjs/supabase` Auth + PostgreSQL + RLS) |
| **Security & i18n** | `nuxt-security` (CSRF & Headers), `@nuxtjs/i18n` (11 Locales), `@vercel/analytics`, `@vercel/speed-insights` |

---

## 📁 Project Structure · 项目结构

```text
Knower/
├── components/
│   ├── ui/                  # 17 shadcn-vue UI primitives
│   ├── InputBar.vue         # Search / follow-up input with abort control
│   ├── SearchSteps.vue      # Intent analysis & query step visualization
│   ├── SearchResultCard.vue # Retrieved web sources & images display
│   └── AnswerCard.vue       # Streamed Markdown / KaTeX / code renderer
├── composables/
│   ├── useChat.ts           # CSRF-protected SSE stream client & abort handling
│   └── markdown.ts          # markdown-it + KaTeX + highlight.js pipeline
├── database/
│   └── schema.sql           # Supabase PostgreSQL schema, triggers & RLS policies
├── layouts/                 # Responsive application shell & sidebar navigation
├── locales/                 # 11-language i18n message bundles
├── pages/                   # Home, search/[id], login, profile & about routes
├── server/
│   ├── api/v1/
│   │   ├── auth/            # Supabase login endpoint
│   │   └── search/          # SSE completions & conversation CRUD endpoints
│   ├── llm/                 # Unified LLMProvider (OpenAI & Ollama implementations)
│   └── prompts/             # System, intent-check, grounded-chat & title prompts
├── stores/                  # Persisted Pinia store for chat & streaming state
├── nuxt.config.ts           # Nuxt modules, security, i18n & runtimeConfig
└── .env.example             # Environment variable template
```

---

## ⚡ Quick Start · 快速开始

### Prerequisites · 环境要求

- **Node.js** `>= 18` & **pnpm** `9+`
- A **Supabase** project (Auth + PostgreSQL)
- An **LLM provider**: local **Ollama** instance or an **OpenAI-compatible API** key
- A **Search API service** exposing `POST /api/v1/search`

### 1. Clone & Install · 克隆并安装依赖

```bash
git clone https://github.com/hujix/Knower.git
cd Knower
pnpm install
```

### 2. Initialize Database · 初始化数据库

Run the SQL script in [`database/schema.sql`](./database/schema.sql) inside your Supabase SQL Editor to create the `conversations` and `messages` tables, `updated_at` trigger, and Row-Level Security (RLS) policies.

在 Supabase 的 SQL Editor 中执行 [`database/schema.sql`](./database/schema.sql)，创建 `conversations`、`messages` 表结构、更新时间触发器及 RLS 安全策略。

### 3. Configure Environment Variables · 配置环境变量

```bash
cp .env.example .env
```

Update `.env` with your actual credentials (see `.env.example` & `nuxt.config.ts` for all runtime options):

| Variable | Description · 说明 | Example |
| :--- | :--- | :--- |
| `SUPABASE_URL` | Supabase project URL · Supabase 项目地址 | `https://xxxx.supabase.co` |
| `SUPABASE_KEY` | Supabase anon/public key · Supabase 公钥 | `eyJhbGci...` |
| `NUXT_PRIVATE_API_BASE_URL` | Search backend base URL · 搜索后端服务地址 | `http://localhost:8000` |
| `NUXT_PRIVATE_API_TOKEN` | Search backend auth token · 搜索服务鉴权 Token | `your-search-token` |
| `NUXT_PRIVATE_LLM_PROVIDER` | LLM provider (`ollama` or `openai`) · 模型提供方 | `ollama` |
| `NUXT_PRIVATE_LLM_BASE_URL` | LLM API base URL · 大模型接口地址 | `http://localhost:11434` |
| `NUXT_PRIVATE_LLM_MODEL` | Default LLM model name · 默认模型名称 | `llama3.2-vision` |
| `NUXT_PRIVATE_OPENAI_API_KEY` | OpenAI-compatible API key(s) · OpenAI 兼容密钥 | `sk-...` |

### 4. Run Locally · 启动开发服务

```bash
# Start development server (http://localhost:3000)
pnpm dev

# Type-check & lint
pnpm typecheck
pnpm lint

# Production build & preview
pnpm build
pnpm preview
```

---

## 📄 License · 开源协议

This project is licensed under the [MIT License](./LICENSE).
