# Product Requirement Document (PRD) - Lenny Growth Assistant

## 1. Executive Summary

**Lenny Growth Assistant** is a production-grade conversational workspace designed to unlock insights from Lenny's Podcast transcripts. Built for product managers, growth marketers, founders, and engineers, this platform serves as an interactive expert assistant. It provides grounded answers, generates essays in the Ship30for30 style, and renders interactive documents/UIs in real-time through an inline Artifact Engine.

---

## 2. Objectives & Value Proposition

- **Domain-Specific Conversational AI**: Ground AI responses on curated podcast transcripts containing product, growth, and engineering wisdom.
- **Dynamic Content Generation**: Empower users to transform insights from conversations into structured Ship30for30-style essays or interactive web interfaces (HTML, CSS, Markdown).
- **Workspace Flexibility**: Allow fluid toggling between local LLMs (Ollama) and cloud services (Google Gemini API).

---

## 3. Scope & Target Audience

- **Target Audience**: Product managers, growth hackers, developers, and students of tech startups.
- **Key Use Cases**:
  - Researching product development methodologies.
  - Generating crisp atomic essays for sharing on social media or internal documentation.
  - Creating mockups, interactive HTML code templates, and dashboards inline during conversations.

---

## 4. Key Functional Features

### 4.1. Conversational AI over Transcripts
- Multi-turn conversation with grounding capabilities over Lenny's Podcast episodes.
- Persistent session creation, listing, renaming, and deletion.
- Streaming AI completions.

### 4.2. Dual LLM Provider Architecture
- **Local Model**: Ollama (defaulting to `llama3.2:3b`).
- **Cloud Model**: Google Gemini API.
- Switchable seamlessly in the Settings pane.

### 4.3. Interactive Artifact Engine
- Identification of special content blocks (`markdown`, `html`, `css`).
- Inline rendering in a dedicated side-panel (Artifact Viewer).
- Version controls for generated artifacts.

### 4.4. Ship30for30 Essay Generator
- Tailored prompting mechanism to turn conversational takeaways into 250-300 word structured "atomic essays" featuring hooks, single-concept structures, and bulleted takeaways.

---

## 5. Non-Functional & Technical Requirements

- **Modern UI**: Clean, premium dark/light interfaces using Tailwind CSS and shadcn/ui.
- **API Performance**: Async endpoints with FastAPI, streaming chunked payloads, and clean separation of repositories, models, and routes.
- **Database Durability**: Relational PostgreSQL database for persisting users, messages, sessions, settings, and documents.
- **Scalability**: Decoupled clean architecture separating endpoints from core services.
- **Security**: Sanitized markdown rendering, secure environment configuration, and parameter input validations.

---

## 6. Release Milestones

### Phase 1: Foundation (Current Phase)
- Set up directory trees for Next.js 15 and FastAPI.
- Configure PostgreSQL database schemas via SQLAlchemy.
- Define abstract LLM Provider interface.
- Implement UI skeletons, routing, navigation, and settings switches.

### Phase 2: Knowledge Ingestion & RAG
- Implement transcript chunking and vector storage (ChromaDB).
- Build semantic query pipelines.

### Phase 3: Conversational Stubs & Artifacts
- Add Ollama and Gemini connector implementations.
- Establish streaming connections.
- Embed the React markdown and code rendering side-panel.
