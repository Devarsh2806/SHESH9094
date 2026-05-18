# 📡 SHESH9094 Microservice Registry

SHESH9094 follows a **Service-Oriented Architecture (SOA)**, where critical intelligence pipelines are decoupled from the core API to ensure parallel processing and fault tolerance.

---

## 🛠️ Core Service Nodes

| Service ID | Name | Role | Technology |
| --- | --- | --- | --- |
| **SRV-AUTH** | Identity Manager | Handles OAuth2, JWT, and RBAC logic. | FastAPI |
| **SRV-NEWS** | Intelligence Ingestor | Aggregates 500+ news sources and RSS feeds. | Celery + BS4 |
| **SRV-AI-SUM** | Summarization Cluster | Multi-level BART-based text compression. | HuggingFace |
| **SRV-AI-CRED** | Credibility Node | Dimension-based scoring and bias analysis. | Scikit-Learn |
| **SRV-SEARCH** | Semantic Indexer | Manages dense vector indices for kNN search. | Elasticsearch |
| **SRV-WORK** | Workspace Controller | Synchronization logic for notes and annotations. | FastAPI |
| **SRV-EXAM** | Exam Engine | Syllabus mapping and MCQ generation. | NLP-Pipeline |

---

## ⚙️ Background Worker Inventory (Celery)

Background tasks are managed via **RabbitMQ/Redis** and executed by specialized worker pools.

### 1. Ingestion Workers
- **`tasks.news.scrape_rss`**: Hourly scrape of regional Indian sources.
- **`tasks.news.fetch_api`**: Real-time integration with NewsAPI/GNews.
- **`tasks.news.deduplicate`**: Semantic comparison of new arrivals to existing artifacts.

### 2. Intelligence Workers
- **`tasks.ai.summarize_article`**: Triggered upon ingestion for all premium sources.
- **`tasks.ai.detect_bias`**: Classifies articles on the political spectrum.
- **`tasks.ai.extract_entities`**: populates the Knowledge Graph with NER artifacts.

### 3. Media Workers
- **`tasks.media.generate_briefing`**: Synthesizes audio briefings using `facebook/mms-tts`.
- **`tasks.media.ocr_ingest`**: Processes physical newspaper shots into digital text.

---

## 🛰️ External Service Dependencies

| Service | Purpose | Protocol |
| --- | --- | --- |
| **Supabase DB** | Primary Relational Store | PostgreSQL / TCP |
| **Upstash Redis** | Cache & Job Queue | Redis / RESP |
| **Bonsai Search** | Semantic Indexing | Elasticsearch / HTTPS |
| **Web3.Storage** | Blockchain Audit Trail | IPFS / JSON-RPC |
| **Firebase** | Push Notification Delivery | FCM / HTTPS |

---

## 📈 Service Orchestration Logic

The system utilizes a **State-Aware Retry Policy**. If an AI worker fails (e.g., HuggingFace rate limit), the task is moved back to the queue with exponential backoff. This ensures that the user's intelligence feed is eventually populated even during external service outages.

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Queue
    participant Worker
    participant DB

    User->>API: Save Article
    API->>DB: Store Raw Metadata
    API->>Queue: Dispatch Summary & Flashcard Tasks
    API-->>User: Ack (Success)
    
    Queue->>Worker: Pick Task
    Worker->>Worker: Run BART Inference
    Worker->>DB: Update Article with AI Artifacts
    Worker->>User: Push Notification (Briefing Ready)
```

> [!NOTE]
> All microservices are designed as **Stateless Components**, allowing for seamless container restart and horizontal scaling during high-traffic news events.
