# System Architecture - Lenny Growth Assistant

This document outlines the architectural blueprint, structural guidelines, and tech stack configurations for the **Lenny Growth Assistant**.

---

## 1. System Overview

Lenny Growth Assistant is split into two primary applications running asynchronously:
- **Backend (FastAPI)**: Implements Clean Architecture principles to handle prompt engineering, document indexing (RAG), session persistence, and LLM orchestration.
- **Frontend (Next.js 15)**: A modern web interface styled with Tailwind CSS, utilizing a dual-panel layout (Chat + Artifacts), global state stores, and modular feature setups.

```mermaid
graph TD
    User[Web Client] -->|HTTP / SSE| FE[Next.js App Router]
    FE -->|API Calls| BE[FastAPI Gateway]
    BE -->|SQLAlchemy| DB[(PostgreSQL)]
    BE -->|HTTP Clients| Providers[LLM Providers: Gemini & Ollama]
    BE -->|Semantic Search| Chroma[(ChromaDB)]
```

---

## 2. Backend Design: Clean Architecture

To ensure strict separation of concerns, the backend is organized into layers. Business logic does not leak into API route controllers.

1. **API Layer (`app/api/`)**: Defines HTTP controllers, routes, dependencies, and payload handlers.
2. **Schema Layer (`app/schemas/`)**: Pydantic v2 schemas for request validation, validation errors, and response serialization.
3. **Service Layer (`app/services/`)**: Orchestrates core business workflows (e.g. LLM routing, transcription indexing, session building).
4. **Repository Layer (`app/repositories/`)**: Encapsulates all SQLAlchemy queries. Directly interfaces with the database.
5. **Model Layer (`app/models/`)**: Defines database table structures using SQLAlchemy Declarative Mapping.
6. **Core Layer (`app/core/`)**: Cross-cutting configurations, including database setup, vector client setups, prompt templates, and LLM Provider implementations.

---

## 3. Database Schema

The database runs on PostgreSQL. Below is the Entity-Relationship structure:

```mermaid
erDiagram
    users ||--o{ chat_sessions : "has"
    users ||--o{ llm_settings : "configures"
    chat_sessions ||--o{ messages : "contains"
    documents ||--o{ document_chunks : "chunked into"
    messages ||--o{ artifacts : "generates"

    users {
        uuid id PK
        string email
        string name
        datetime created_at
        datetime updated_at
    }
    chat_sessions {
        uuid id PK
        string title
        uuid user_id FK
        datetime created_at
        datetime updated_at
    }
    messages {
        uuid id PK
        uuid session_id FK
        string role
        string content
        integer token_count
        datetime created_at
        datetime updated_at
    }
    documents {
        uuid id PK
        string filename
        string title
        string file_path
        json metadata
        datetime created_at
        datetime updated_at
    }
    document_chunks {
        uuid id PK
        uuid document_id FK
        string content
        integer chunk_index
        json metadata
        datetime created_at
        datetime updated_at
    }
    artifacts {
        uuid id PK
        uuid message_id FK
        string title
        string content
        string type
        integer version
        datetime created_at
        datetime updated_at
    }
    llm_settings {
        uuid id PK
        uuid user_id FK
        string provider
        string model_name
        string api_key
        float temperature
        string system_prompt
        datetime created_at
        datetime updated_at
    }
```

---

## 4. LLM Provider Abstraction

An abstract layer guarantees seamless switching between **Ollama** and **Gemini** without modification to the upstream chat engines.

```python
# app/core/llm/base.py
from abc import ABC, abstractmethod
from typing import AsyncGenerator

class BaseLLMProvider(ABC):
    @abstractmethod
    async def generate_response(self, prompt: str, system_prompt: str = None) -> str:
        """Synchronously fetch complete answer"""
        pass

    @abstractmethod
    async def generate_response_stream(self, prompt: str, system_prompt: str = None) -> AsyncGenerator[str, None]:
        """Asynchronously stream chunk answers (Server-Sent Events compatible)"""
        pass
```

- **Ollama Provider**: Sends chat completion requests to a locally hosted Ollama server (e.g. `http://localhost:11434`).
- **Gemini Provider**: Executes completions using Google's generative AI client sdk.
- **Factory Provider**: Retrieves settings from database/configuration and instantiates the selected provider dynamically.

---

## 5. Frontend Architecture

The frontend uses Next.js 15 App Router. The directory layout ensures scalable growth:

- **`src/app/`**: Root layouts, pages, and routes (Chat, Settings, Docs, About).
- **`src/components/`**: Reusable atomic UI elements (buttons, inputs) and structural modules (sidebar, layout frames).
- **`src/features/`**: Feature-specific UI code and logic (e.g., chat workspace components, settings toggles).
- **`src/stores/`**: Global state management with Zustand. Holds active sessions, messages list, and current provider settings.
- **`src/services/`**: API integration layer using TanStack Query.
- **`src/hooks/`**: Custom hooks for managing settings states, keyboard shortcuts, and view states.
