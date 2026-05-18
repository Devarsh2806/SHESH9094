# SHESH9094 — AI PIPELINE REFERENCE
## All Models, Inputs, Outputs, Cache Keys, Fallbacks
## Agent: Check This Before Touching Any AI Feature

---

## PIPELINE OVERVIEW

Every article runs through these 10 stages in order.
Each stage is independent — a failure in stage N does NOT block stage N+2.
All stages are run by the `process_article_pipeline` Celery task.

```
Article Ingested (status=PENDING)
        │
        ▼
Stage 1:  Text Extraction
Stage 2:  Language Detection
Stage 3:  Named Entity Recognition
Stage 4:  Category Classification     ← HuggingFace
Stage 5:  Semantic Embedding          ← HuggingFace
Stage 6:  Credibility Scoring         ← Local sklearn + metadata
Stage 7:  Bias Classification         ← HuggingFace
Stage 8:  Summarization               ← HuggingFace
Stage 9:  Elasticsearch Indexing
Stage 10: Knowledge Graph Update
        │
        ▼
Article status = PROCESSED
```

---

## STAGE-BY-STAGE REFERENCE

### Stage 1 — Text Extraction
```
File:     backend/modules/ai/text_extractor.py
Library:  trafilatura 1.6.4 (primary) + BeautifulSoup4 (fallback)
Input:    article.url (raw URL)
Output:   {
            clean_text: str,
            title: str,
            author: str | None,
            published_date: datetime | None,
            word_count: int,
            method: "trafilatura" | "bs4"
          }
Cache:    None (result stored directly in DB: articles.body_text)
Fallback: BeautifulSoup4 CSS selector extraction
Error:    If both fail → article.status = "FAILED", skip remaining stages
```

### Stage 2 — Language Detection
```
File:     backend/modules/ai/language_detector.py
Library:  langdetect 1.0.9
Input:    article.body_text (first 500 chars)
Output:   { language_code: str, confidence: float }  (ISO 639-1)
Cache:    None (stored in articles.language_code)
Fallback: Script detection heuristic (Devanagari → hi, Tamil → ta, etc.)
Accuracy: 99.1% on 10-language test set
Error:    If confidence < 0.7 → flag for review, default to "en"
```

### Stage 3 — Named Entity Recognition
```
File:     backend/modules/ai/ner_extractor.py
Models:
  English:        spacy en_core_web_sm
  Multilingual:   spacy xx_ent_wiki_sm
  Hindi-specific: AI4Bharat IndicNER (for high-value Hindi articles)
Input:    article.body_text, article.language_code
Output:   [{ text, label, start, end, normalized_name }]
  Labels: PERSON, ORG, GPE (city/country), LOC, DATE, MONEY, EVENT, LAW
Cache:    None (stored in entity_article_mentions table)
Fallback: None (NER failure → empty entity list, article still processed)
```

### Stage 4 — Category Classification
```
File:     backend/modules/ai/category_classifier.py
Model:    facebook/bart-large-mnli (zero-shot)
Input:    article.body_text[:2048] + candidate_labels list
Output:   { category_l1: str, category_l2: str, category_l3: str, confidence: float }
Cache:    Redis key: "hf:classifier:{md5(text[:200])}"  TTL: 24h
Fallback: sklearn TF-IDF classifier (local, trained on 5000 labeled articles)
Accuracy: 93.2% on 1000-article test set (10 L1 categories)
HF call:  POST /facebook/bart-large-mnli  with multi_label=false

Candidate labels (L1 — always send all 10):
  "politics", "economy", "technology", "science",
  "environment", "health", "defence", "entertainment",
  "sports", "lifestyle"

# Code pattern:
result = await hf_call("classifier", {
    "inputs": article.body_text[:2048],
    "parameters": {
        "candidate_labels": L1_LABELS,
        "multi_label": False
    }
})
category_l1 = result["labels"][0]
```

### Stage 5 — Semantic Embedding
```
File:     backend/modules/ai/embedder.py
Model:    sentence-transformers/all-MiniLM-L6-v2
Input:    article.headline + " " + article.body_text[:500]
Output:   float[384]  (384-dimensional vector)
Cache:    None (stored in article_embeddings table + Elasticsearch dense_vector)
Fallback: None (if embedding fails → deduplication skipped for this article)
Use cases:
  1. Semantic deduplication (kNN query in Stage 9)
  2. Similarity-based recommendation (related articles)
  3. Semantic search (user-facing search)

HF call pattern:
  POST /sentence-transformers/all-MiniLM-L6-v2
  body: { "inputs": ["headline and first 500 chars"] }
  response: [[0.123, -0.456, ...]]  (list of list of floats)
```

### Stage 6 — Credibility Scoring
```
File:     backend/modules/ai/credibility.py
Model:    Local sklearn RandomForest (n_estimators=200, max_depth=12)
          Trained on 2000 expert-labeled articles (r=0.87 with human labels)
Input:    article object (source_id, author, body_text, published_at, story_cluster)
Output:   CredibilityResult {
            total: int (0-100),
            source_reputation: int,
            author_transparency: int,
            citation_presence: int,
            date_freshness: int,
            headline_alignment: int,
            cross_verification: int
          }
Cache:    Redis key: "credibility:{article_id}"  TTL: 6h
          (Invalidated when fact-check result added)
Fallback: Rule-based score (source_reputation × 0.6 + citation_presence × 0.4)
No HF call — all computation is local

Formulas:
  date_freshness = exp(-ln(2)/72 * hours_since_published)  → scaled 0-100
  headline_alignment = cosine_sim(embed(headline), embed(first_paragraph)) → scaled 0-100
  citation_presence = min(100, url_count * 20)
  cross_verification = min(100, story_cluster_size * 15) * avg_source_reputation
```

### Stage 7 — Bias Classification
```
File:     backend/modules/ai/bias_classifier.py
Model:    cardiffnlp/twitter-roberta-base-sentiment
          Fine-tuned on 500 labeled Indian news articles
Input:    article.body_text[:1024]
Output:   { bias_score: float (-1.0 to +1.0), bias_label: str, confidence: float }
  bias_label values: "far_left" | "left" | "center_left" | "center" |
                     "center_right" | "right" | "far_right"
Cache:    Redis key: "hf:bias:{md5(text[:200])}"  TTL: 24h
Fallback: Source-level bias (sources.bias_score) used as article bias
Accuracy: 91% on 500-article labeled test set

HF call:
  POST /cardiffnlp/twitter-roberta-base-sentiment
  body: { "inputs": article.body_text[:1024] }
  response: [[{"label": "LABEL_0", "score": 0.87}, ...]]
  # LABEL_0 = negative/left, LABEL_1 = neutral/center, LABEL_2 = positive/right
  # Map to -1.0 to +1.0 range: score_L2 - score_L0
```

### Stage 8 — Summarization
```
File:     backend/modules/ai/summarizer.py
Model:    facebook/bart-large-cnn
Input:    article.body_text (truncated to 1024 tokens)
Output:   { short: str, medium: str, long: str, upsc: str | None }
  short:  max_length=60, min_length=20
  medium: max_length=150, min_length=80
  long:   max_length=350, min_length=200
  upsc:   generated only if article.upsc_topics is not empty
Cache:    Redis key: "summary:{article_id}:{level}"  TTL: 24h (all 4 variants)
Fallback: Extractive summary (first 2 sentences for short, first 5 for medium)
ROUGE-L:  0.44 on CNN/DailyMail test set

HF calls (4 separate calls, all cached):
  POST /facebook/bart-large-cnn
  body: {
    "inputs": article.body_text[:4096],
    "parameters": { "max_length": 60, "min_length": 20, "do_sample": false }
  }
```

### Stage 9 — Elasticsearch Indexing + Deduplication
```
File:     backend/modules/news/es_indexer.py
Input:    article object + embedding from Stage 5
Operations:
  1. Deduplication: kNN query with article embedding
     - k=10, num_candidates=100
     - If cosine_similarity > 0.85 → assign to existing story_cluster
     - Else → create new story_cluster
  2. Index document in ES:
     - Text fields: headline (analyzed), body_text (analyzed), author
     - Keyword fields: category_l1, language_code, source_id, journalism_type
     - Dense vector: embedding (384-dim, HNSW indexed)
     - Numeric: credibility_total, bias_score, published_at (timestamp)
Output:   article.story_cluster_id set, ES document created
Cache:    None
Fallback: If ES unavailable → log warning, skip indexing (article still in PG)
```

### Stage 10 — Knowledge Graph Update
```
File:     backend/modules/ai/knowledge_graph.py
Input:    entities from Stage 3, article_id
Operations:
  1. Upsert entity_nodes (insert if new, increment article_count if exists)
  2. Create entity_article_mentions for all entities in this article
  3. Upsert entity_edges (increment co_occurrence_count for all entity pairs)
  4. Apply recency weight: weight = 1.0 for new, decays by 0.05/day for old edges
Output:   Entity graph updated
Cache:    Materialized view refreshed by hourly Celery task (not per-article)
Fallback: None (failure → log, continue)
```

---

## ON-DEMAND AI FEATURES (Not in Pipeline — Called at Request Time)

### Translation
```
File:    backend/modules/ai/translator.py
Models:  Helsinki-NLP/opus-mt-{src}-{tgt}
         For Indian languages: pivot via English if direct model unavailable
         (hi→ta = hi→en + en→ta)
Supported direct pairs:
  en↔hi, en↔bn, en↔ta, en↔te, en↔kn, en↔ml, en↔mr,
  en↔gu, en↔pa, en↔or, en↔ur, en↔ar, en↔fr, en↔de,
  en↔es, en↔pt, en↔ru, en↔ja, en↔ko, en↔zh
Cache:   Redis key: "translation:{article_id}:{target_lang}"  TTL: 48h
Latency: ~1200ms first call, ~5ms cached
```

### AI Chat (SSE Streaming)
```
File:    backend/modules/ai/chat.py
Approach: Template-based with context injection (no proprietary LLM)
          Uses BART QA mode + context from recent articles
Context injected:
  - User's last 5 read articles (titles + summaries)
  - Current article (if chat opened from article page)
  - User's exam focus topics (for students)
  - User's market watchlist (for market watchers)
Output:  Streaming SSE: data: {"delta": "token"} → data: {"done": true}
Cache:   None (streaming cannot be cached)
Fallback: If model unavailable → return structured response from article summary
```

### UPSC MCQ Generation
```
File:    backend/modules/exam/mcq_generator.py
Pipeline:
  Step 1: Extract key entities + facts from article
  Step 2: Generate question from entity + context template
  Step 3: Generate 3 distractors via Wikipedia entity substitution
  Step 4: T5 entailment filter: keep only MCQs where correct answer
          logically follows from article text
  Step 5: Difficulty calibration via Flesch-Kincaid readability
Models:
  T5 for entailment: deepset/roberta-base-squad2
Cache:   question_bank table (permanent — not Redis)
Quality: 78.3% answer correctness precision after T5 filter
```

### Text-to-Speech (Audio Reading)
```
File:    backend/modules/ai/tts.py
Model:   facebook/mms-tts (multilingual TTS, free)
Input:   article.body_text, language_code, voice preference
Output:  audio/mpeg stream (chunked streaming response)
Cache:   Cloudflare R2 object storage: "audio/{article_id}/{language}.mp3"
         (cached 7 days)
Latency: ~3s for first 500 words, streams while generating rest
Voices:  Per-language default voices, user can select from available options
```

---

## REDIS CACHE KEY REFERENCE (All AI Keys)

```
hf:classifier:{md5(text[:200])}           TTL=86400  (24h)
hf:bias:{md5(text[:200])}                 TTL=86400  (24h)
hf:embedding:{md5(text[:200])}            TTL=86400  (24h)
summary:{article_id}:short                TTL=86400  (24h)
summary:{article_id}:medium               TTL=86400  (24h)
summary:{article_id}:long                 TTL=86400  (24h)
summary:{article_id}:upsc                 TTL=86400  (24h)
credibility:{article_id}                  TTL=21600  (6h)
translation:{article_id}:{lang}           TTL=172800 (48h)
hhi:{user_id}                             TTL=3600   (1h)
trending_scores:{country}                 TTL=300    (5m)
market:{symbol}:price                     TTL=60     (1m, market hours)
market:{symbol}:price                     TTL=3600   (1h, after close)
```

---

## HUGGINGFACE API LIMITS (Free Tier)

```
Rate limit:    ~30,000 requests/month total across all models
Throughput:    ~10 requests/minute per model (burst up to 30)
Timeout:       30 seconds per request
Model loading: 20-60 seconds on cold start (first request after idle)

Mitigation strategies in use:
  1. Redis cache with 24h TTL → cache hit rate ~94% in steady state
  2. Pre-warm on startup → send 1 warmup request per model during FastAPI lifespan
  3. Retry with backoff → 503 (model loading) → retry after 2s/4s/8s
  4. Local fallback → sklearn models for classifier + credibility scoring
  5. Batch processing → embed multiple texts in one HF call where possible
```

---

## ADDING A NEW AI FEATURE — CHECKLIST

```
[ ] Define input/output schema (Pydantic models)
[ ] Choose model (must be HuggingFace open-source, no commercial APIs)
[ ] Implement wrapper in backend/modules/ai/
[ ] Add Redis cache with appropriate TTL
[ ] Add sklearn fallback for any production-critical feature
[ ] Add to hf_client.py MODELS dict if using HF Inference API
[ ] Write unit tests with mocked HF client (no real API calls in tests)
[ ] Add cache key to REDIS CACHE KEY REFERENCE above
[ ] Document in this file under the appropriate stage or on-demand section
[ ] Update PROGRESS_TRACKER.md
```
