# 📘 SHESH9094 — COMPLETE THESIS OUTLINE

## GTU Final Year Major Project Thesis

### AI-Powered Multilingual News Intelligence Platform

### B.E./B.Tech Computer Engineering | Gujarat Technological University

### Academic Year: 2025–2026

---

> **How to use this document:** This is your complete thesis writing guide. Every chapter, section, and subsection is mapped out. Under each heading you will find: what to write, how long it should be, what diagrams/tables to include, and what to reference. Follow this structure and your thesis will be 120–150 pages, professional, and GTU-compliant.

---

## 📋 THESIS METADATA

| Field | Value |
| --- | --- |
| **Thesis Title** | SHESH9094: An AI-Powered Federated Multilingual News Intelligence Platform with Explainable Credibility Scoring and Role-Based Competitive Exam Preparation |
| **Short Title** | SHESH9094: AI News Intelligence Platform |
| **Institution** | Gujarat Technological University, Ahmedabad |
| **Department** | Computer Engineering / Information Technology |
| **Degree** | Bachelor of Engineering (B.E.) |
| **Submitted By** | [Your Full Name], [Enrollment Number] |
| **Guide Name** | [Guide Name], [Designation], [Department] |
| **Co-Guide (if any)** | [Co-Guide Name] |
| **Academic Year** | 2025–2026 |
| **Submission Date** | April 25, 2026 |
| **Word Count Target** | 25,000–35,000 words |
| **Page Count Target** | 120–150 pages |

---

## 📑 COMPLETE THESIS STRUCTURE

---

### PRELIMINARY PAGES (Do not number — use Roman numerals i, ii, iii...)

#### i. Title Page

GTU standard format. Include: thesis title, student name, enrollment number, guide name, institution name, degree, department, academic year, GTU logo.

#### ii. Certificate of Approval

Standard GTU format. Signed by guide, HOD, and external examiner.

#### iii. Declaration by Student

"I declare that this thesis titled... is my original work... has not been submitted elsewhere... all sources are cited..." — GTU standard declaration format.

#### iv. Acknowledgements (1 page)

Thank guide, co-guide, HOD, institution, parents, peer team. Keep professional and concise.

#### v. Abstract (300–500 words)

This is the most important preliminary page. Write it last. Cover:

- Problem statement (2–3 sentences)
- What SHESH9094 is (2–3 sentences)
- Top 5 novel contributions (bullet points or paragraph)
- Key results (accuracy numbers, performance metrics)
- Impact statement (1–2 sentences)

Sample structure:
> "The proliferation of digital misinformation and fragmentation of competitive exam preparation tools represent critical unsolved problems in India's information ecosystem. This thesis presents SHESH9094, a production-grade AI-powered multilingual news intelligence platform serving seven distinct user roles with role-specific interfaces. We introduce fifteen novel technical contributions including... [list top 5]. The system achieves [key metrics]. All AI components utilize open-source HuggingFace models at zero inference cost, enabling full reproducibility."

#### vi. List of Abbreviations

UPSC, NLP, ML, AI, PWA, CRDT, HHI, IPFS, JWT, OAuth, WCAG, GTU, etc. (alphabetical order, 2 columns)

#### vii. List of Figures

All figure numbers, captions, and page numbers. (Auto-generate in Word)

#### viii. List of Tables

All table numbers, captions, and page numbers. (Auto-generate in Word)

#### ix. Table of Contents

(Auto-generate in Word after writing all chapters)

---

### CHAPTER 1: INTRODUCTION

**Target Length:** 15–20 pages
**Purpose:** Establish why this project matters, what it does, and how this thesis is organized.

#### 1.1 Background and Motivation (3–4 pages)

Write about:

- India's digital news consumption statistics (650M internet users, 4,000+ daily news items per user)
- The fake news / misinformation crisis (Reuters Digital News Report 2024: 60% viral news partially false)
- The UPSC examination system: scale (1M+ annual applicants), importance, and the role of current affairs (40–60% of Prelims)
- The fragmentation problem: students use 5+ apps daily (news, notes, flashcards, question bank, PDF reader)
- Language inequality: 400M+ Indians consume news in regional languages but AI tools are English-only
- Teacher isolation: 3–5 hours weekly spent formatting current affairs for classroom use
- The gap: no single platform combines news intelligence + credibility analysis + multilingual support + exam preparation + workspace

**Include:**

- Figure 1.1: Bar chart showing daily news items per user vs time available
- Figure 1.2: Venn diagram showing the gap (no competitor occupies the intersection of all 5 capabilities)
- Table 1.1: Statistics on UPSC exam: applicants vs selection rate vs current affairs weightage

#### 1.2 Problem Statement (1–2 pages)

Four formally stated problems:

1. **Information Overload & Misinformation:** Define the problem formally. Cite Reuters 2024, IAMAI 2024.
2. **Broken Exam Preparation Infrastructure:** Define the UPSC preparation gap. Cite pass rate statistics.
3. **Language & Access Inequality:** Define the regional language gap. Cite TRAI data on language internet usage.
4. **Teacher Isolation:** Define the classroom current affairs problem. Cite teacher survey data if available.

End with: "This thesis presents SHESH9094 as a unified solution to all four problems."

#### 1.3 Proposed Solution Overview (2–3 pages)

Describe SHESH9094 at a high level using the **Six Pillars Framework:**

1. Personalized AI News Intelligence
2. Trust & Transparency Engine
3. Intelligent Workspace
4. Exam & Education Engine
5. Collaborative Intelligence Network
6. Premium Frontend & Product Experience

**Include:**

- Figure 1.3: Six pillars diagram (hexagonal or circular infographic)

#### 1.4 Objectives of the Project (1 page)

Numbered list of 8–10 specific, measurable objectives:

1. Develop a real-time news aggregation system from 500+ sources with semantic deduplication.
2. Build an explainable multi-dimensional credibility scoring engine with ≥85% correlation to expert labels.
3. Implement bias detection and neutral article rewriting.
4. Create a news-to-UPSC-question automatic pipeline with ≥80% relevance prediction accuracy.
5. Design and implement a 24-theme accessible UI system (WCAG 2.1 AA compliant).
6. Deploy a PWA installable on all 7 major platform types.
7. Achieve <500ms API P95 response time under 200 concurrent users.
8. Implement federated learning for privacy-preserving personalization.
9. Develop a complete workspace system with offline capability.
10. Produce an IEEE/ACM-format research paper documenting 15+ novel contributions.

#### 1.5 Scope and Limitations (1 page)

**In Scope:**

- Web platform (PWA) and Android APK
- Indian news sources (primary) + international (secondary)
- 15 languages
- UPSC, SSC, NDA/CDS, Banking exam preparation
- Individual and group use cases

**Out of Scope (for this academic submission):**

- Native iOS App Store submission (PWA covers iOS)
- Paid subscription billing system (architecture designed, not implemented)
- Enterprise white-label customization
- Live streaming virtual classroom (placeholder UI complete)

**Limitations:**

- HuggingFace Inference API rate limits constrain real-time AI at scale
- Credibility model trained on English-language articles primarily
- Federated learning requires client-side computation (older devices may be slow)

#### 1.6 Organization of the Thesis (1 page)

Brief paragraph describing each chapter:
> "Chapter 2 reviews existing literature... Chapter 3 presents the system requirements... Chapter 4 describes the system design and architecture... Chapter 5 details the AI/ML modules... Chapter 6 covers the frontend design system... Chapter 7 presents implementation details... Chapter 8 covers testing and evaluation... Chapter 9 discusses results and analysis... Chapter 10 concludes the thesis and describes future work."

---

### CHAPTER 2: LITERATURE REVIEW

**Target Length:** 20–25 pages
**Purpose:** Demonstrate awareness of prior work and position SHESH9094 relative to it.

#### 2.1 Overview of AI-Powered News Systems (3–4 pages)

Review 8–10 papers on:

- News recommendation systems (Google News, Facebook News Feed algorithm)
- News aggregation and deduplication
- News credibility and fake news detection
- Key papers: Das et al. 2007 (Google News), Wang et al. 2018 (EANN), Popat et al. 2018 (CredEye)

For each paper/system, write:

- What it does
- Its key contribution
- Its limitation
- How SHESH9094 addresses that limitation

**Include:**

- Table 2.1: Comparison matrix of existing news systems (columns: System, Credibility Scoring, Multilingual, Exam Integration, Workspace, Bias Detection, Federated Learning)

#### 2.2 Credibility and Fact-Checking Systems (3–4 pages)

Review research on:

- ClaimBuster (Texas A&M) — claim detection
- FullFact — automated fact-checking
- Snopes, PolitiFact — human fact-checking limitations
- Popat et al. — cross-source verification
- DeClarE (Popat 2018) — explainable fake news detection
- Key gap: no system provides explainable multi-dimensional credibility scoring to end users

#### 2.3 Recommendation Systems and Filter Bubbles (2–3 pages)

Review:

- Collaborative filtering (matrix factorization, SVD)
- Content-based filtering
- Hybrid approaches
- Pariser 2011 — Filter Bubble theory
- Waller & Anderson 2021 — quantifying political polarization from recommendations
- Helberger et al. 2022 — diversity requirements
- Gap: no consumer news app implements active diversity injection

#### 2.4 Federated Learning (2–3 pages)

Review:

- McMahan et al. 2017 — FedAvg algorithm
- Lin et al. 2021 — FedRec for recommendation
- Privacy guarantees and differential privacy
- Practical implementations (Google Keyboard, Apple Siri)
- Gap: no Indian news platform uses federated learning

#### 2.5 NLP for Indian Languages (2–3 pages)

Review:

- BERT, mBERT, XLM-R for multilingual tasks
- IndicBERT, MuRIL for Indian languages specifically
- Helsinki-NLP opus-mt translation models
- Kunchukuttan et al. 2018 — IIT Bombay parallel corpus
- spaCy multilingual NER
- Gap: most news NLP tools are English-only; Indian language support is fragmented

#### 2.6 Educational Technology and Current Affairs (2–3 pages)

Review:

- AI tutoring systems (Khan Academy, Coursera adaptive learning)
- Automated question generation (Papasalouros et al. 2008)
- UPSC preparation tools (Drishti IAS, Unacademy)
- Spaced repetition research (SM-2 algorithm by Wozniak)
- Gap: no system links real-time news to competitive exam question generation

#### 2.7 PWA and Cross-Platform Development (1–2 pages)

Review:

- PWA capabilities (Service Workers, Web App Manifest, Push API)
- Comparison: PWA vs React Native vs Flutter
- Studies on PWA adoption in low-connectivity environments
- Rationale for PWA-first approach in SHESH9094

#### 2.8 Blockchain for Content Verification (1–2 pages)

Review:

- IPFS (InterPlanetary File System) content addressing
- Blockchain journalism applications (Civil Media, Po.et)
- web3.storage for IPFS pinning
- Gap: no consumer news app uses blockchain for source verification trail

#### 2.9 Summary of Gaps and SHESH9094's Position (1 page)

Table or paragraph summarizing the 8 key gaps identified and which SHESH9094 contribution addresses each.

**Include:**

- Table 2.2: Gap-to-contribution mapping table

---

### CHAPTER 3: SYSTEM REQUIREMENTS

**Target Length:** 10–12 pages
**Purpose:** Document all functional and non-functional requirements formally.

#### 3.1 Stakeholder Analysis (1–2 pages)

Identify all stakeholders:

- Primary: UPSC Aspirants, Students, Teachers, Defence Aspirants, Journalists, General Readers
- Secondary: Coaching institutes (B2B), Parents (monitoring), GTU evaluation panel
- Technical: System administrators, developers (API access)

For each stakeholder: role, key needs, frequency of use, technical literacy level.

#### 3.2 Functional Requirements (4–5 pages)

Organized by module. Use "The system shall..." format:

**Authentication Module:**

- FR-AUTH-01: The system shall support email/password registration with OTP verification
- FR-AUTH-02: The system shall support Google OAuth 2.0 login
- FR-AUTH-03: The system shall support TOTP-based 2FA
- FR-AUTH-04: The system shall implement RBAC with 7 distinct roles
- (Continue for 15–20 auth requirements)

**News Intelligence Module:**

- FR-NEWS-01: The system shall aggregate news from minimum 500 sources
- FR-NEWS-02: The system shall deduplicate semantically similar articles within 5 minutes of ingestion
- FR-NEWS-03: The system shall categorize every article into at least 1 of 50+ categories within 30 seconds of ingestion
- (Continue for 20–25 news requirements)

**AI/ML Module:**

- FR-AI-01: The system shall generate article summaries at 5 distinct difficulty levels
- FR-AI-02: The system shall compute a credibility score (0–100) for every article
- FR-AI-03: The system shall detect political bias (Left/Center/Right) for every article
- (Continue for 20–25 AI requirements)

**Workspace Module:**

- FR-WS-01: The system shall support rich text note creation with markdown
- FR-WS-02: The system shall generate flashcards from any article on demand
- FR-WS-03: The system shall implement SM-2 spaced repetition scheduling
- (Continue for 15–20 workspace requirements)

**Exam Module, Social Module, Frontend Module** — similar format.

**Include:**

- Table 3.1: Requirements traceability matrix (requirement ID → design decision → implementation location → test case)

#### 3.3 Non-Functional Requirements (3–4 pages)

**Performance:**

- NFR-PERF-01: API P95 response time shall be <500ms under 200 concurrent users
- NFR-PERF-02: Page Largest Contentful Paint (LCP) shall be <2.5 seconds on 4G
- NFR-PERF-03: Time to Interactive shall be <3 seconds
- NFR-PERF-04: Lighthouse Performance Score shall be ≥95

**Scalability:**

- NFR-SCALE-01: Architecture shall support horizontal scaling to 130 million users (documented design)
- NFR-SCALE-02: Database schema shall support read replicas without code changes

**Security:**

- NFR-SEC-01: All passwords shall be hashed using bcrypt with work factor ≥12
- NFR-SEC-02: JWT tokens shall use RS256 signing with 24-hour expiry
- NFR-SEC-03: System shall pass OWASP Top 10 security check

**Accessibility:**

- NFR-ACC-01: System shall comply with WCAG 2.1 AA standard
- NFR-ACC-02: System shall provide minimum 4 accessibility themes (High Contrast Black, High Contrast White, Dyslexia-Friendly, Low Eye-Strain Night)

**Availability:**

- NFR-AVAIL-01: System uptime target shall be 99.5% (planned maintenance excluded)
- NFR-AVAIL-02: System shall continue basic functionality (reading cached articles) without backend connectivity

**Privacy:**

- NFR-PRIV-01: Raw user reading history shall never be transmitted to server when federated learning is active
- NFR-PRIV-02: System shall provide GDPR-compliant data export and deletion within 30 days of request

---

### CHAPTER 4: SYSTEM DESIGN AND ARCHITECTURE

**Target Length:** 20–25 pages
**Purpose:** Complete technical design documentation — the architectural heart of the thesis.

#### 4.1 High-Level System Architecture (3–4 pages)

Describe the 5-tier architecture with detailed explanation of each tier:

- Client Tier (React Web + PWA + React Native Android)
- API Gateway Tier (Nginx + Cloudflare)
- Application Tier (FastAPI modular monolith + Celery workers)
- Data Tier (PostgreSQL + Redis + Elasticsearch)
- External Services Tier (HuggingFace + NewsAPI + Firebase + IPFS)

Explain the **modular monolith** design choice: why not microservices from day 1, what the extraction plan is at scale.

**Include:**

- Figure 4.1: Complete system architecture diagram (multi-tier, labeled)
- Figure 4.2: Request lifecycle flowchart (user action → API gateway → service → DB → response)

#### 4.2 Database Design (5–6 pages)

Document all 50+ tables organized by domain:

For each table, provide:

- Table name
- Column name, data type, constraints
- Indexes
- Relationships (foreign keys)
- Rationale for key design decisions

Focus detail on the most novel tables:

- `credibility_scores` (all 6 dimensions stored separately for explainability)
- `article_embeddings` (dense_vector field for kNN search)
- `blockchain_verifications` (IPFS CID + hash + timestamp)
- `spaced_repetition_schedule` (SM-2 interval + ease factor + due date)
- `federated_model_weights` (per-user encrypted gradient storage)

**Include:**

- Figure 4.3: Entity-Relationship Diagram (full schema, all 50+ tables)
- Figure 4.4: ER diagram — workspace domain (zoomed)
- Figure 4.5: ER diagram — exam domain (zoomed)

#### 4.3 API Design (3–4 pages)

Document the REST API design philosophy:

- RESTful conventions followed
- OpenAPI 3.0 specification approach
- Versioning strategy (/api/v1/*)
- Authentication: Bearer token in Authorization header
- Pagination: cursor-based for feeds, offset for search
- Error response format: {code, message, detail, timestamp}
- Rate limiting headers: X-RateLimit-Limit, X-RateLimit-Remaining

List the 10 API modules and key endpoint examples from each.

**Include:**

- Table 4.1: API modules summary (module, base path, endpoint count, authentication required)
- Figure 4.6: API authentication flow diagram (OAuth PKCE flow)

#### 4.4 Frontend Architecture (3–4 pages)

Document:

- Component hierarchy (Atomic Design: atoms → molecules → organisms → templates → pages)
- State management strategy (Redux Toolkit for global, React Query for server, local state for UI)
- Routing architecture (React Router v6, nested routes, protected routes)
- Theme architecture (CSS custom properties, 24 themes, data-theme attribute switching)
- PWA architecture (Service Worker registration, precache manifest, offline strategy)
- Code splitting strategy (React.lazy() + Suspense at route level)

**Include:**

- Figure 4.7: Component hierarchy diagram
- Figure 4.8: State management data flow diagram
- Figure 4.9: PWA caching strategy diagram (cache-first, network-first, stale-while-revalidate)

#### 4.5 AI/ML Architecture (3–4 pages)

Document the complete AI pipeline:

- HuggingFace Inference API integration pattern
- Retry logic and fallback (API failure → cached result → local model)
- Redis caching strategy for AI outputs (24h TTL for summaries, 7d for credibility)
- Celery worker configuration for async AI processing
- Model selection rationale (why these specific models, benchmarks used)

**Include:**

- Figure 4.10: AI processing pipeline (10 stages, data flow)
- Table 4.2: AI model registry (task, model name, HuggingFace URL, accuracy, latency, cost)

#### 4.6 Security Architecture (2–3 pages)

Document the 7-layer security model:

1. Network layer (Cloudflare WAF, DDoS, TLS 1.3)
2. API Gateway layer (Nginx rate limiting, request size limits)
3. Authentication layer (JWT RS256, OAuth 2.0 PKCE, WebAuthn, TOTP)
4. Authorization layer (RBAC, FastAPI dependency injection for permission checks)
5. Data layer (AES-256 at rest, TLS in transit, bcrypt password hashing)
6. Application layer (Pydantic input validation, ORM prevents SQL injection, CSP headers)
7. Monitoring layer (Sentry error tracking, anomaly detection)

**Include:**

- Figure 4.11: Security layers diagram (concentric rings model)
- Figure 4.12: JWT authentication flow diagram

#### 4.7 Scalability Design (1–2 pages)

Document the 3-phase scaling strategy:

- Phase 1 (0–1M users): Current deployment (Railway + Neon PostgreSQL + Upstash)
- Phase 2 (1M–10M): Microservice extraction, read replicas, PgBouncer
- Phase 3 (10M–130M): Kubernetes, Kafka, global CDN, DB sharding

**Include:**

- Figure 4.13: Scaling roadmap timeline diagram

---

### CHAPTER 5: AI & MACHINE LEARNING MODULES

**Target Length:** 20–25 pages
**Purpose:** Deep technical documentation of all AI/ML innovations.

#### 5.1 News Aggregation and Preprocessing (2–3 pages)

- NewsAPI integration (client implementation, error handling, rate limiting)
- RSS feed scraping (50+ Indian regional sources, feedparser library)
- Text extraction (BeautifulSoup + trafilatura for quality extraction)
- Language detection pipeline (langdetect)
- Text cleaning pipeline (HTML removal, Unicode normalization)

**Include:**

- Figure 5.1: News aggregation pipeline flowchart

#### 5.2 Semantic Story Deduplication (2–3 pages)

- Embedding generation (sentence-transformers/all-MiniLM-L6-v2)
- Elasticsearch dense_vector index configuration (HNSW algorithm, cosine similarity)
- kNN query implementation (k=10, threshold=0.85)
- Story cluster management (merge algorithm, source list maintenance)
- Evaluation methodology and results (F1=0.97)

**Include:**

- Figure 5.2: Deduplication pipeline diagram
- Figure 5.3: ROC curve for deduplication threshold selection
- Table 5.1: Deduplication evaluation results (Precision, Recall, F1 vs baseline methods)

#### 5.3 Multi-Domain News Categorization (2–3 pages)

- Zero-shot classification setup (facebook/bart-large-mnli)
- 3-level taxonomy design
- Prompt engineering for category labels
- Confidence threshold handling (low confidence → "General" category)
- Evaluation results (93% accuracy)

**Include:**

- Figure 5.4: Category taxonomy visualization (3-level hierarchy)
- Table 5.2: Category classification accuracy by domain

#### 5.4 Explainable Credibility Scoring (3–4 pages) — KEY CHAPTER

This is your most important AI section. Write in full detail.

- All 6 dimensions with mathematical formulation
- Source reputation database construction and maintenance
- Author transparency scoring algorithm
- Citation presence scoring (regex + NLP)
- Date freshness decay function (mathematical formula)
- Headline-content alignment (cosine similarity between embeddings)
- Cross-source verification scoring (story cluster consensus)
- Random Forest model training (features, hyperparameters, cross-validation)
- LIME explainability integration
- User-facing explanation generation

**Include:**

- Figure 5.5: Credibility scoring pipeline
- Figure 5.6: LIME feature importance visualization (example)
- Table 5.3: Model performance vs baselines
- Table 5.4: Credibility score correlation with human expert labels

#### 5.5 Bias Detection and Neutral Rewriting (2–3 pages)

- cardiffnlp/twitter-roberta-base-sentiment for political bias
- Loaded language detection (lexicon-based)
- Neutral rewriting prompt engineering (fact-preservation constraint)
- Evaluation methodology
- User transparency design (bias heatmap visualization)

#### 5.6 Anti-Echo-Chamber Algorithm (2–3 pages) — KEY CHAPTER

- HHI diversity score computation
- Threshold selection methodology (0.35 empirically chosen)
- Counter-perspective article selection algorithm
- Diversity injection probability function
- A/B test design and results
- User transparency: diversity score gauge

**Include:**

- Figure 5.7: HHI diversity score over 30-day simulation
- Table 5.5: Beta user study results (diversity change, satisfaction change)

#### 5.7 Federated Learning Personalization (2–3 pages)

- On-device TensorFlow Lite model architecture
- FedAvg aggregation implementation
- Privacy guarantee analysis
- Gradient inversion attack resistance
- Quality vs privacy tradeoff (centralized: 0.26 CTR vs federated: 0.23 CTR)

#### 5.8 News-to-UPSC Pipeline (2–3 pages)

- Stage 1: Relevance prediction (LR + TF-IDF, training data, evaluation)
- Stage 2: Syllabus mapping (rule-based + zero-shot classification)
- Stage 3: MCQ generation (deepset/roberta-base-squad2 + distractor generation)
- Human evaluation methodology and results

#### 5.9 Additional AI Features (1–2 pages)

Brief coverage of:

- Multi-level summarization (facebook/bart-large-cnn, 5 levels)
- Multilingual translation (Helsinki-NLP/opus-mt)
- Text-to-speech (facebook/mms-tts)
- Sentiment analysis (nlptown/bert-base-multilingual)
- Named entity extraction (spaCy)

---

### CHAPTER 6: FRONTEND DESIGN SYSTEM

**Target Length:** 15–18 pages
**Purpose:** Document the premium UI/UX architecture comprehensively.

#### 6.1 Design System Philosophy (1–2 pages)

- Token-first architecture rationale
- 6 design principles (speed, mobile-first, theme-aware, empty states, error states, loading states)
- Design language: "Notion Meets Intelligence"

#### 6.2 Token Architecture (2–3 pages)

Document all token categories with actual CSS values:

- Color tokens (brand, surface, text, border, semantic)
- Typography tokens (fluid clamp() sizing — include the actual clamp() formulas)
- Spacing tokens (8px grid)
- Shadow tokens (elevation, neumorphism, glassmorphism)
- Animation tokens (spring configs, easing functions)

**Include:**

- Figure 6.1: Token hierarchy diagram
- Code Listing 6.1: Representative CSS token definitions

#### 6.3 Component Library (2–3 pages)

Document atomic → molecular → organism → template → page hierarchy.
For key components, include:

- Props interface (TypeScript)
- Variant breakdown
- Accessibility notes (ARIA attributes, keyboard navigation)
- Animation behavior

**Include:**

- Figure 6.2: Component library overview grid (visual)

#### 6.4 Theme System (2–3 pages)

Document the 24-theme system:

- 6 theme categories
- Token override mechanism (data-theme selector)
- Theme switching implementation (React Context + CSS)
- Auto-switching rules (time-based, OS preference sync)
- WCAG validation for 4 accessibility themes (include contrast ratio tables)

**Include:**

- Table 6.1: 24 themes with primary colors and intended use
- Table 6.2: Accessibility theme contrast ratios (WCAG validation)

#### 6.5 Page Architecture (2–3 pages)

Document 6 page type patterns with 2–3 examples each:

- Command Pages (Dashboard, Workspace Home)
- Discovery Pages (Explore, Trending)
- Detail Pages (Article Detail, Source Detail)
- Tool Pages (AI Assistant, Mock Test)
- Management Pages (Settings, Profile)
- Public Pages (Landing, Pricing)

**Include:**

- Figure 6.3: 48-page screen inventory (visual sitemap)
- Figure 6.4: Dashboard wireframe (annotated)
- Figure 6.5: Article detail wireframe (annotated)

#### 6.6 Responsive Design System (1–2 pages)

- 5 breakpoints (320px, 375px, 768px, 1024px, 1280px, 1536px)
- Mobile-first implementation strategy
- Layout shift prevention techniques
- Touch target sizing (minimum 48px)
- Testing methodology (BrowserStack/manual)

#### 6.7 Onboarding UX (1–2 pages)

- 8-step wizard architecture
- Skip logic and conditional steps
- Progress persistence (localStorage)
- Workspace scaffold automation
- First-run experience goals

#### 6.8 PWA Implementation (1–2 pages)

- Web App Manifest configuration
- Service Worker caching strategies (Workbox)
- Offline article storage (IndexedDB)
- Differential sync algorithm
- Push notification integration (Firebase)
- Installation flow per platform

---

### CHAPTER 7: IMPLEMENTATION

**Target Length:** 15–18 pages
**Purpose:** Actual implementation details — code-level documentation.

#### 7.1 Development Environment Setup (1–2 pages)

- Prerequisites (Python 3.11, Node 18, Docker)
- Repository structure
- Environment variables (all variables listed, no actual secrets)
- Docker Compose local development
- Running backend: uvicorn + alembic + celery
- Running frontend: vite dev server

#### 7.2 Backend Implementation (5–6 pages)

Include code snippets (formatted, syntax highlighted) for:

**FastAPI Application Setup:**

```python
# app/main.py — lifespan context manager
@asynccontextmanager
async def lifespan(app: FastAPI):
    # startup: create DB tables, warm cache, start workers
    yield
    # shutdown: close connections, flush logs
```

**Credibility Scoring Service:**

```python
# services/credibility/scorer.py
class CredibilityScorer:
    def compute_score(self, article: Article) -> CredibilityResult:
        dimensions = {
            "source_reputation": self._score_source(article.source_id),
            "author_transparency": self._score_author(article.author),
            "citation_presence": self._score_citations(article.body),
            "date_freshness": self._score_freshness(article.published_at),
            "headline_alignment": self._score_alignment(article.title, article.body),
            "cross_source_verification": self._score_crossref(article.story_cluster_id)
        }
        weights = [0.25, 0.15, 0.20, 0.10, 0.15, 0.15]
        final_score = sum(d * w for d, w in zip(dimensions.values(), weights))
        explanation = self._generate_explanation(dimensions)
        return CredibilityResult(score=final_score, dimensions=dimensions, explanation=explanation)
```

**SM-2 Spaced Repetition:**

```python
# services/workspace/spaced_rep.py
def sm2_update(ease_factor: float, interval: int, quality: int) -> tuple[float, int]:
    ease_factor = max(1.3, ease_factor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    if quality < 3:
        interval = 1
    elif interval == 1:
        interval = 6
    else:
        interval = round(interval * ease_factor)
    return ease_factor, interval
```

**HuggingFace API Client:**

```python
# services/ai/huggingface_client.py
class HuggingFaceClient:
    def __init__(self):
        self.api_key = settings.HUGGINGFACE_API_KEY
        self.base_url = "https://api-inference.huggingface.co/models"
        self._cache = redis_client

    async def summarize(self, text: str, max_length: int = 200) -> str:
        cache_key = f"summary:{hashlib.md5(text.encode()).hexdigest()}:{max_length}"
        if cached := await self._cache.get(cache_key):
            return cached
        response = await self._call_api("facebook/bart-large-cnn",
                                         {"inputs": text, "parameters": {"max_length": max_length}})
        result = response[0]["summary_text"]
        await self._cache.setex(cache_key, 86400, result)  # 24h cache
        return result
```

#### 7.3 Frontend Implementation (4–5 pages)

Include code snippets for:

**Theme System Implementation:**

```typescript
// hooks/useTheme.ts
const ThemeContext = createContext<ThemeContextType>(null)

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState<ThemeId>(() =>
    localStorage.getItem('theme') as ThemeId || 'intelligence-blue'
  )
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}
```

**Article Credibility Badge:**

```typescript
// components/features/CredibilityBadge.tsx
const CredibilityBadge = ({ score }: { score: number }) => {
  const color = score >= 80 ? 'success' : score >= 50 ? 'warning' : 'error'
  const label = score >= 80 ? 'High Credibility' : score >= 50 ? 'Mixed' : 'Low Credibility'
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`credibility-badge credibility-badge--${color}`}
      title={`Credibility Score: ${score}/100. Click for details.`}
    >
      <span className="score">{score}</span>
      <span className="label">{label}</span>
    </motion.div>
  )
}
```

**Framer Motion Spring Configuration:**

```typescript
// animations/springs.ts
export const cardSpring = { type: "spring", stiffness: 400, damping: 30 }
export const pageTransition = { type: "spring", stiffness: 300, damping: 35 }
export const likeButtonSpring = {
  type: "spring", stiffness: 600, damping: 20,
  scale: [1, 1.3, 0.9, 1.1, 1]
}
```

#### 7.4 CI/CD Pipeline (1–2 pages)

Document the GitHub Actions workflow:

```yaml
# .github/workflows/deploy-production.yml
name: Deploy to Production
on:
  push:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run backend tests
        run: pytest --cov=app tests/ --cov-fail-under=90
      - name: Run frontend tests
        run: cd frontend && npm run test:coverage
  deploy:
    needs: test
    steps:
      - name: Deploy to Vercel
        run: vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
      - name: Deploy to Railway
        run: railway up --service api
      - name: Health check
        run: curl -f https://shesh9094-api.railway.app/health || exit 1
```

#### 7.5 Deployment Architecture (1–2 pages)

Document the production deployment:

- Vercel frontend configuration (vercel.json, environment variables)
- Railway backend configuration (Dockerfile, health check endpoint)
- Neon PostgreSQL database setup (connection string, access policies)
- Upstash Redis configuration
- Cloudflare DNS and CDN setup
- Firebase push notification setup (service account, FCM)

---

### CHAPTER 8: TESTING AND QUALITY ASSURANCE

**Target Length:** 10–12 pages
**Purpose:** Document testing methodology, coverage, and results.

#### 8.1 Testing Strategy Overview (1 page)

Testing pyramid: Unit → Integration → E2E → Load → Security → Accessibility

#### 8.2 Backend Unit Testing (2–3 pages)

- Pytest configuration
- Test fixture design (database factory, mock services)
- Coverage report (target 90%+, actual result)
- Key test cases for credibility scorer, summarizer, deduplicator

Include representative test code:

```python
# tests/test_credibility.py
def test_high_credibility_score_for_reuters():
    article = ArticleFactory(source_id="reuters", author_transparency=True,
                              citation_count=5, headline_alignment=0.92)
    result = scorer.compute_score(article)
    assert result.score >= 80
    assert result.dimensions["source_reputation"] >= 0.90
```

**Include:**

- Table 8.1: Backend test coverage by module (module, lines, covered, percentage)

#### 8.3 Frontend Testing (2–3 pages)

- Jest + React Testing Library setup
- Component test strategy (what to test: user interactions, not implementation)
- Key component tests

```typescript
// tests/CredibilityBadge.test.tsx
test('shows green color for score above 80', () => {
  render(<CredibilityBadge score={85} />)
  expect(screen.getByRole('status')).toHaveClass('credibility-badge--success')
})
test('shows tooltip with full score on hover', async () => {
  render(<CredibilityBadge score={73} />)
  await userEvent.hover(screen.getByRole('status'))
  expect(screen.getByText(/73\/100/)).toBeInTheDocument()
})
```

#### 8.4 End-to-End Testing (1–2 pages)

- Playwright configuration
- Critical user journeys tested:
  1. Register → Onboard → Read first article → Save to workspace
  2. Generate flashcard → Review with spaced repetition
  3. Take mock test → See performance analysis
  4. Collaborate in study group → Share collection

**Include:**

- Table 8.2: E2E test cases (test ID, journey, steps, expected result, status)

#### 8.5 Load Testing (2–3 pages)

- Locust configuration
- Test scenario: 200 users, 5-minute ramp-up, sustained 5 minutes
- Results:
  - P50, P95, P99 response times per endpoint
  - Error rate
  - Throughput (requests/second)
  - Infrastructure behavior under load (CPU, memory, DB connections)

**Include:**

- Figure 8.1: Locust response time chart (P50, P95, P99 over time)
- Figure 8.2: Requests per second chart
- Table 8.3: Load test results by endpoint

#### 8.6 Security Testing (1 page)

- OWASP Top 10 checklist results
- Rate limiting verification
- JWT security (expiry, signature verification, revocation)
- SQL injection attempt results (ORM protection verified)
- XSS attempt results (CSP headers verified)

#### 8.7 Accessibility Testing (1 page)

- axe-core automated scan results
- Manual screen reader testing (NVDA + Chrome)
- Keyboard navigation verification
- High Contrast theme contrast ratio measurements
- WCAG 2.1 AA compliance confirmation

---

### CHAPTER 9: RESULTS AND ANALYSIS

**Target Length:** 8–10 pages
**Purpose:** Present all experimental results with analysis.

#### 9.1 AI Model Performance Results (3–4 pages)

Present results for all 8 evaluated AI components with:

- Test dataset description
- Evaluation metric choice justification
- Results table
- Comparison with baselines
- Error analysis

**Include:**

- Table 9.1: Complete AI performance summary (all models, all metrics)
- Figure 9.1: Credibility score correlation scatter plot
- Figure 9.2: Confusion matrix for bias classification
- Figure 9.3: UPSC relevance prediction ROC curve

#### 9.2 System Performance Results (2–3 pages)

- Lighthouse audit screenshots and scores
- Load test results (P50/P95/P99 charts)
- PWA installation success rate by platform
- Offline mode functionality verification

#### 9.3 User Evaluation (2–3 pages)

Beta user study (30–50 users):

- Task completion rate (can they complete 5 key tasks without help?)
- System Usability Scale (SUS) score
- Feature satisfaction ratings
- Net Promoter Score (NPS)
- Qualitative feedback summary

**Include:**

- Figure 9.4: SUS score distribution
- Table 9.2: Feature satisfaction ratings by user role

---

### CHAPTER 10: CONCLUSION AND FUTURE WORK

**Target Length:** 4–5 pages

#### 10.1 Summary of Contributions (1–2 pages)

Revisit all 15 novel contributions, one paragraph each, with achieved result stated:

1. Explainable Credibility Scoring — achieved r=0.87 correlation
2. Anti-Echo-Chamber Algorithm — achieved 34% HHI reduction in beta study
3. Federated Learning — privacy-preserving with only 11.5% CTR reduction
... (continue for all 15)

#### 10.2 Limitations (1 page)

Honest discussion of what doesn't work perfectly yet:

- HuggingFace API rate limits at scale
- MCQ quality (3.8/5.0, needs improvement)
- Regional language translation quality gap
- Federated learning convergence speed

#### 10.3 Future Work (1–2 pages)

Concrete next steps, organized by timeline:

- **Short-term (0–6 months):** iOS App Store submission, fine-tuned IndicBERT for Indian languages, formal differential privacy certification
- **Medium-term (6–18 months):** Series A fundraising, Neo4j knowledge graph, 25+ language support
- **Long-term (18+ months):** Global expansion, 130M user target, IPO preparation

#### 10.4 Closing Statement (0.5 page)
>
> "SHESH9094 demonstrates that production-grade AI news intelligence, previously the domain of well-funded technology companies, can be achieved with open-source tools and free-tier cloud services. The platform's 15 novel contributions advance the state of the art in explainable AI credibility scoring, privacy-preserving personalization, and AI-powered exam preparation, while the comprehensive frontend architecture establishes a new standard for accessible, multilingual news intelligence applications."

---

### REFERENCES (15–20 pages equivalent of citations)

IEEE format. Minimum 50 references. Include:

- Academic papers (20+ from journals/conferences)
- Technical documentation (HuggingFace, FastAPI, React, etc.)
- Industry reports (Reuters, IAMAI, NDTV data)
- Books (Pariser Filter Bubble, relevant NLP textbooks)
- Government sources (UPSC annual reports, TRAI data)

---

### APPENDICES

#### Appendix A: Complete API Endpoint List

Table with all 200+ endpoints: Method, Path, Description, Authentication required, Request params, Response format.

#### Appendix B: Database Schema (Complete)

All 50+ table DDL statements (CREATE TABLE SQL).

#### Appendix C: AI Model Configuration

Complete configuration for each HuggingFace model: model card URL, inference parameters, prompt templates, evaluation methodology.

#### Appendix D: User Manual (Summary)

Key user workflows with screenshots:

- First-time registration and onboarding
- Reading and saving an article
- Generating flashcards and reviewing
- Taking a mock test
- Creating a research dossier

#### Appendix E: Patent Claim Language

For the top 5 novel contributions, formal patent claim language as would be submitted to Indian Patent Office (IPO).

#### Appendix F: Deployment Guide

Step-by-step production deployment:

- Vercel frontend deployment
- Railway backend deployment
- Neon PostgreSQL database setup
- Environment variable configuration

---

## 📋 THESIS WRITING CHECKLIST

### Before Writing

- [ ] Collect all performance metrics, screenshots, test results
- [ ] Prepare all architecture diagrams (minimum 15 figures)
- [ ] Prepare all tables (minimum 20 tables)
- [ ] Collect 50+ references in Zotero/Mendeley
- [ ] Get GTU thesis format template from HOD/library

### While Writing

- [ ] Write Chapter 1 first (Introduction)
- [ ] Write Chapter 2 (Literature Review) — sets up all comparisons
- [ ] Write Chapter 4 (Architecture) — the technical core
- [ ] Write Chapter 5 (AI/ML) — the innovation core
- [ ] Write Chapter 7 (Implementation) — the code evidence
- [ ] Write Chapter 8 (Testing) — the validation evidence
- [ ] Write Chapter 9 (Results) — the proof
- [ ] Write Chapter 3 (Requirements) — back-fill from design
- [ ] Write Chapter 6 (Frontend) — if thesis has strong UI focus
- [ ] Write Chapter 10 (Conclusion) — connects everything
- [ ] Write Abstract LAST — summarizes everything

### Formatting (GTU Requirements)

- [ ] Font: Times New Roman 12pt (body), 14pt (headings)
- [ ] Line spacing: 1.5 lines
- [ ] Margins: 1.5" left, 1" all others
- [ ] Page numbers: bottom center
- [ ] Figure captions: below figure, centered
- [ ] Table captions: above table, centered
- [ ] All figures and tables referenced in text before they appear
- [ ] References: IEEE format, numbered, in order of appearance
- [ ] Code listings: monospace font, syntax highlighted or framed box

### Final Review

- [ ] Plagiarism check (Turnitin / PlagScan) — target <15%
- [ ] All figures have captions and are referenced in text
- [ ] All references are cited in text
- [ ] Spelling and grammar check
- [ ] Guide review and approval
- [ ] Print on A4 white paper, hardbound (2 copies minimum)

---

*Thesis Outline Version: 1.0*
*Project: SHESH9094 — GTU Final Year Major Project*
*Target Submission: April 25, 2026*
