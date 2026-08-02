# Lenny Growth Assistant

An AI-powered conversational workspace inspired by ChatGPT and Claude that indexes Lenny's Podcast transcripts. It provides grounded answers (RAG), essay generation in the Ship30for30 style, and real-time interactive HTML/CSS/Markdown Artifact generation.

## 🚀 Features

- **Conversational PM Expert**: Discuss product development, growth hacks, and startup tips using transcript context.
- **Dual LLM Engines**: Swap between local Ollama (Llama 3.2:3b) and Google Gemini Cloud.
- **Ship30for30 Essay Writer**: Condense transcript highlights into structured Atomic Essays.
- **Interactive Artifact Side-Panel**: View generated code templates, custom mockups, or formatted documents in real-time.
- **Persistent Chat Rooms**: Save, resume, rename, and delete conversation history.

---

## 🛠️ Repository Structure

```
backend/
  alembic/           # DB schema migration records
  app/
    api/             # Route controllers & server dependencies
    core/            # Configs, DB, Vector DB, and LLM Providers
    models/          # SQLAlchemy Table Declarations
    repositories/    # SQL query adapters
    schemas/         # Pydantic validation structures
    services/        # Business process orchestrators
  run.py             # Uvicorn entry script
  requirements.txt   # Python packages

frontend/
  src/
    app/             # Pages, layouts, routing
    components/      # UI components (Atomic + Chat layouts)
    stores/          # Zustand State stores
    services/        # API request handling
  tailwind.config.ts # Design spacing and branding variables

docs/                # Project documentation assets
data/                # Raw transcripts datasets
scripts/             # Database initialization or data ingestion utilities
```

---

## ⚙️ Environment Configuration

Create a `.env` file in the root workspace:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lenny_assistant
OLLAMA_BASE_URL=http://localhost:11434
MODEL_NAME=llama3.2:3b
GEMINI_API_KEY=your_gemini_api_key_here
```

---

## 💻 Local Development Setup

### 1. Prerequisites
- **Python 3.11+**
- **Node.js 18+ & npm/pnpm**
- **PostgreSQL Database**
- **Ollama** (optional, for running local models)

### 2. Backend Setup
Navigate to the root workspace and install Python packages:
```bash
pip install -r backend/requirements.txt
```
To run database setup or migrations:
```bash
python backend/run.py --init-db
```
Start the API server:
```bash
python backend/run.py
```

### 3. Frontend Setup
Navigate to the `frontend` folder and install dependencies:
```bash
cd frontend
npm install
```
Start the Next.js development server:
```bash
npm run dev
```

---

## 🛣️ Roadmap & Future Enhancements
- **Semantic search retrieval (RAG)**: Chunking transcripts and indexing using ChromaDB and SentenceTransformers.
- **Monaco Code Editor**: Direct inline edits to generated code within the Artifact panel.
- **Authentication**: User logins and personal workspace keys.