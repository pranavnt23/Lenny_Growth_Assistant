# Getting Started

Welcome to the Lenny Growth Assistant documentation. This workspace contains the foundation for a conversational AI application grounded on Lenny's Podcast transcripts.

## Directory Navigation

- [PRD](../PRD.md): Product Requirements and roadmap.
- [ARCHITECTURE](../ARCHITECTURE.md): Backend and frontend design principles.
- [DESIGN](../design.md): UI theme variables and style rules.

## Local Development Quickstart

1. Set up the PostgreSQL database and update `.env`.
2. Install dependencies:
   - Backend: `pip install -r backend/requirements.txt`
   - Frontend: `npm install` inside the `frontend` folder.
3. Start the dev servers:
   - Backend: `python backend/run.py`
   - Frontend: `npm run dev` inside `frontend/`.
