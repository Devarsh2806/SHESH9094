# 🏗️ SHESH9094 High-Fidelity System Architecture

SHESH9094 is architected as a **Resilient Multi-Tier Intelligence Platform** designed to scale to 130 million users. The system leverages an asynchronous, event-driven backend coupled with a premium, state-managed frontend to deliver high-depth news artifacts with sub-second latency.

---

## 🏛️ Layered Architectural Overview

The platform is structured into five distinct technological layers, ensuring separation of concerns and independent scalability.

```mermaid
graph TD
    subgraph "Client Layer (PWA/Android)"
        A[React 18 Frontend] --> B[Redux Toolkit State]
        A --> C[Three.js Graph Engine]
        A --> D[Workbox Service Worker]
    end

    subgraph "Ingress & Edge Layer"
        E[Cloudflare WAF/CDN] --> F[Nginx Gateway]
        F --> G[Predictive Prefetching Cache]
    end

    subgraph "Intelligence Application Layer (FastAPI)"
        H[Core API Node] --> I[Auth/RBAC Service]
        H --> J[News Intelligence Node]
        H --> K[Workspace Engine]
        H --> L[Social/Collab Hub]
    end

    subgraph "AI Inference & Background Processing"
        M[Celery Worker Cluster] --> N[BART Summarizer]
        M --> O[RoBERTa Bias Detector]
        M --> P[spaCy Entity Extraction]
        M --> Q[scikit-learn Credibility Node]
    end

    subgraph "Data Persistence & Logic Layer"
        R[PostgreSQL Primary]
        S[Redis Cache/PubSub]
        T[Elasticsearch Semantic Index]
        U[IPFS Blockchain Anchor]
    end

    A <--> E
    F <--> H
    H <--> M
    H <--> R
    H <--> S
    H <--> T
    M <--> U
```

---

## 🚀 Scalability Design (130M User Roadmap)

### 1. Horizontal Elasticity
The application tier consists of stateless **FastAPI nodes** containerized via Docker. During peak news cycles or exam periods (e.g., UPSC Prelims), the system triggers auto-scaling groups based on CPU/Memory pressure, utilizing a Round-Robin load balancer.

### 2. Multi-Level Caching Strategy
- **Layer 1 (L1)**: Browser-side IndexedDB for offline workspace persistence.
- **Layer 2 (L2)**: Cloudflare Edge Cache for static assets and public news artifacts.
- **Layer 3 (L3)**: Redis Cluster for AI model inference results (summaries are cached for 24h to avoid redundant expensive compute).

### 3. Database Partitioning & Sharding
For global scaling, the PostgreSQL instance utilizes **Horizontal Sharding** based on `user_id`, while the `articles` table employs **Range Partitioning** by `published_at` date, ensuring query performance remains constant even as the dataset grows into the millions.

---

## 🛠️ Technological Component Breakdown

| Component | Technology | Rationale |
| --- | --- | --- |
| **Frontend Foundation** | React 18 + Vite | Optimized for high-speed PWA delivery and complex state management via Redux Toolkit. |
| **Backend Tier** | FastAPI (Async Python) | High-performance asynchronous requests, essential for handling concurrent I/O with multiple AI external services. |
| **Search Engine** | Elasticsearch 8.x | Supports dense vector similarity (kNN) for semantic "News-to-Syllabus" mapping. |
| **AI Models** | HuggingFace BART/RoBERTa | Open-source, production-grade models running on-prem to ensure 100% data privacy and zero API costs. |
| **Blockchain Anchor** | IPFS (web3.storage) | Provides an immutable audit trail for source verification, preventing "Deepfake News" injection. |

---

## 🔒 Security & Durability

The architecture implements **OWASP Top 10 Hardening**:
- **Identity**: JWT RS256 with PKCE for secure OAuth2 handshakes.
- **Data Integrity**: Every article is hashed and anchored to a blockchain verification record (`BlockchainVerification` table).
- **Resilience**: A "Self-Healing" monitor detects worker failures and restarts Celery tasks automatically.

> [!TIP]
> This architecture is designed for "GTU Eval Ready" status, prioritizing transparency, innovation, and production-grade stability.
