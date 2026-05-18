# 🛠️ SHESH9094 API Blueprint

This document specifies the communication protocol and logic flows for the SHESH9094 backend. The system exposes **200+ RESTful endpoints** via FastAPI, optimized for high-depth intelligence retrieval and workspace synchronization.

---

## 🔑 Authentication Handshake

The platform utilizes **OAuth 2.0 with JWT RS256** signatures.

1. **Identity Request**: User provides credentials or OAuth token (Google/GitHub).
2. **Verification**: `SRV-AUTH` validates against the PostgreSQL ledger.
3. **Issue**: Two tokens are issued — an **Access Token** (short-lived, 15m) and a **Refresh Token** (long-lived, 7d).
4. **Security**: All protected routes require the `Authorization: Bearer <token>` header.

---

## 🛰️ Major Endpoint Categories

### 1. News Intelligence (Public & Private)
- `GET /api/news/feed`: Personalized, role-aware news stream.
- `GET /api/news/discovery/trends`: Real-time analytical discovery nodes.
- `POST /api/news/analyze/credibility`: Multi-dimensional score calculation.
- `GET /api/news/source/{id}`: Detailed reputation and ownership audit.

### 2. Intelligent Workspace (Secured)
- `GET /api/workspaces/notes`: Retrieves hierarchical notes with TipTap context.
- `PATCH /api/workspaces/notes/{id}`: Differential synchronization for auto-save logic.
- `POST /api/workspaces/flashcards/generate`: AI-driven study node extraction.
- `POST /api/workspaces/collections/build`: Curates multiple artifacts into a dossier.

### 3. Exam & Syllabus (Aspirant-Specific)
- `GET /api/exam/upsc/syllabus`: Returns the mapped GS Paper hierarchy.
- `GET /api/exam/upsc/practice/{subject}`: Retrieves AI-generated MCQs from today's news.
- `POST /api/exam/mock/evaluate`: Real-time grading of answer artifacts.

---

## 🤖 AI Pipeline Logic Flow

When an article is ingested, it undergoes an asynchronous intelligence transformation.

```mermaid
sequenceDiagram
    participant S as Scraper
    participant A as API
    participant C as Celery
    participant M as ML-Models
    participant E as ES-Index

    S->>A: POST /articles/raw
    A->>C: trigger_intelligence_pipe()
    C->>M: Entity Extraction (spaCy)
    M->>C: People, Orgs, Locations
    C->>M: Summarization (BART)
    M->>C: Multi-level Summary
    C->>E: Vectorize & Index (HNSW)
    E->>A: Update Status: COMPLETED
    A->>User: Webhook: Feed Refreshed
```

---

## 📊 Scale Performance Metrics

- **Max Latency (P95)**: < 450ms for authenticated feed retrieval.
- **Concurrent Ingestion**: 10,000 articles/minute spike capacity.
- **Search Latency**: < 150ms for kNN semantic queries.

---

## 🛡️ Response Standards

All endpoints follow the **Diamond Intelligence Format**:

```json
{
  "status": "success",
  "artifact_id": "9094-X",
  "metadata": {
    "latency": 0.042,
    "version": "v1.0.0"
  },
  "data": { ... }
}
```

> [!TIP]
> Each endpoint is documented with **Swagger/OpenAPI** specs accessible at `/api/docs` on a running server, providing a live sandbox for evaluator testing.
