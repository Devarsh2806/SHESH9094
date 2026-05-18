# 🗃️ SHESH9094 Database Schema Specifications

The SHESH9094 Diamond Intelligence Platform utilizes a relational **PostgreSQL 16** ledger, optimized for high-density news intelligence, personalized workspace management, and large-scale academic tracking.

---

## 🏗️ Schema Hierarchy (50+ Tables)

The database is divided into six logical domains to ensure modularity and query performance.

### 1. Identity & Profile Domain
- **`users`**: Central auth record with `role_clearance` and `is_premium` status.
- **`user_profiles`**: Personal telemetry (bio, avatar, target exam year).
- **`user_settings`**: Theme preferences (24+), focus mode, and AI summary level.
- **`onboarding_records`**: Tracking the 8-step intelligent wizard completion.

### 2. News Intelligence Domain
- **`articles`**: Core news artifacts with AI-generated metadata.
- **`sources`**: Metadata for 500+ sources including ownership and region.
- **`categories`**: 3-level taxonomy (Domain -> Category -> Sub-category).
- **`article_embeddings`**: 384-dimensional dense vectors for semantic search.
- **`topics` / `tags`**: Dynamically generated AI labels for news momentum.

### 3. Trust & Credibility Domain
- **`credibility_scores`**: Multi-dimensional scoring (0-100) per article.
- **`bias_records`**: Left/Center/Right political spectrum classification.
- **`source_reputations`**: Historical accuracy tracking for media outlets.
- **`blockchain_verifications`**: IPFS hashes and transaction anchors for source audits.

### 4. Personal Workspace Domain
- **`workspaces`**: User-defined collections and organizational structures.
- **`notes`**: TipTap-based rich text artifacts with AI versioning.
- **`highlights`**: Persistent cross-article annotations and sticky notes.
- **`flashcards`**: SM-2 algorithm-scheduled study nodes.
- **`research_dossiers`**: Multi-source research buckets for deep-dive analysis.

### 5. Exam & Education Domain
- **`exam_types`**: Syllabus structures for UPSC, SSC, Defence, etc.
- **`syllabus_targets`**: Granular mapping of topics (e.g., GS3 Infrastructure).
- **`practice_questions`**: AI-generated MCQs derived from daily news.
- **`mock_tests` / `attempts`**: Performance tracking and exam readiness scores.

### 6. Social & Analytics Domain
- **`study_groups`**: Collaborative resource sharing and assignments.
- **`notifications`**: Role-aware, circadian-optimized alert history.
- **`gamification_stats`**: Streaks, badges, and user experience points (XP).
- **`analytics_logs`**: Differential telemetry for the RL-based UI optimizer.

---

## ⚡ Indexing & Optimization Strategy

| Index Type | Targeted Field | Rationale |
| --- | --- | --- |
| **B-Tree** | `user_id`, `article_id` | Standard primary/foreign key lookups. |
| **GIN** | `article.tags`, `article.content` | Full-text search and tag-based filtering. |
| **HNSW (pgvector)** | `article_embeddings.vec` | High-speed kNN semantic search (News-to-Syllabus). |
| **Partial Index** | `is_breaking = true` | Accelerates home dashboard rendering for "Breaking News". |
| **Clustered Index** | `published_at` | Optimizes time-series queries for the infinite scroll feed. |

---

## 🗺️ Relationship Logic (ER Summary)

```mermaid
erDiagram
    USER ||--o{ PROFILE : "has"
    USER ||--o{ NOTE : "authors"
    ARTICLE ||--o{ NOTE : "has context"
    ARTICLE ||--o{ FLASHCARD : "generates"
    SOURCE ||--o{ ARTICLE : "publishes"
    CATEGORY ||--o{ ARTICLE : "classifies"
    SYLLABUS ||--o{ ARTICLE : "maps to"
    SYLLABUS ||--o{ QUESTION : "contains"
    USER ||--o{ QUESTION_RESULT : "answers"
```

> [!IMPORTANT]
> This schema is built for **Reference Integrity**. All foreign keys carry cascaded deletion logic where appropriate, ensuring no orphaned artifacts exist in the intelligence matrix.
