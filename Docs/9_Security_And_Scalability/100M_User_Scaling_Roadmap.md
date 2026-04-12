# 100M User Scaling Roadmap

Scaling from 1 to 130,000,000 users requires a rigid, stage-based infrastructure evolution.

## Stage 1: 0 to 1 Million Users (The MVP Scale)

- **Architecture:** Monolithic FastAPI backend. Hosted on a scalable PAAS (like Render or AWS App Runner).
- **Database:** Single high-tier PostgreSQL instance. Basic Redis caching for heavy endpoints.
- **Focus:** Feature velocity and UI feedback. AI inference done purely via third-party APIs (OpenAI/Anthropic).

## Stage 2: 1M to 10 Million Users (The Data Bottleneck)

- **Architecture:** Transition to Microservices. Split Authentication, Web-Scraping, and LLM orchestration into separate Kubernetes pods.
- **Database:** Implement PostgreSQL logical replication (1 Master, 3 Read-Replicas). Introduce Elasticsearch clusters for instant text search across millions of articles and user notes.
- **Focus:** Surviving high concurrent loads. Move expensive AI inferences (like translations and local summaries) to self-hosted HuggingFace models on dedicated GPU cloud instances to save costs.

## Stage 3: 10M to 130 Million Users (The Global Behemoth)

- **Architecture:** Complete multi-region geographic distribution. Asian users hit AWS ap-south-1, European users hit eu-central-1.
- **Database:** Implement Database Sharding (e.g., sharding user spaces by geographic region). Kafka clusters introduced to handle millions of streaming analytics events per second.
- **Focus:** Extreme Edge computing. Pushing complete UI shells and static summaries to the Vercel Edge network globally so 90% of requests never even touch the core Origin servers.
