# SHESH9094 — SCRIPTS REFERENCE
## Every Management Script, What It Does, When to Run It
## Location: backend/scripts/

---

> Run all scripts from the backend/ directory with venv activated.
> Never run scripts directly on production without reading the "Safe to run in prod?" column.
> Every script is idempotent unless marked otherwise.

---

## SEED SCRIPTS (Run Once on Fresh Database)

### seed_countries.py
```
Purpose:  Inserts all 195 UN-recognized countries into the countries table.
When:     Fresh database setup, never again (countries don't change).
Safe prod: YES — uses INSERT ... ON CONFLICT DO NOTHING (idempotent).
Runtime:  ~2 seconds.

python scripts/seed_countries.py

Output:
  ✅ Inserted 195 countries (0 already existed)
  OR
  ✅ 195 countries already seeded, skipped.

Data source: ISO 3166-1 alpha-2 codes hardcoded in script.
Includes: code, name, native_name, flag_emoji, continent.
```

### seed_languages.py
```
Purpose:  Inserts all supported languages (100+) into the languages reference table.
When:     Fresh database setup.
Safe prod: YES — idempotent.
Runtime:  ~1 second.

python scripts/seed_languages.py
```

### seed_sources.py
```
Purpose:  Inserts 200+ pre-configured news sources with reputation scores,
          bias labels, RSS URLs, and scrape configs.
When:     Fresh database setup. Run again to add new sources.
Safe prod: YES — uses INSERT ... ON CONFLICT(domain) DO UPDATE (upsert).
Runtime:  ~5 seconds.

python scripts/seed_sources.py

Output:
  ✅ 200 sources seeded (45 updated, 155 new)

Sources included:
  Indian: The Hindu, Times of India, Indian Express, NDTV, Hindustan Times,
          LiveMint, Economic Times, Business Standard, The Wire, Scroll.in,
          ANI, PTI, DD News, NewsLaundry, The Print, Quint, Tribune...
  Regional: Dainik Bhaskar (hi), Ananda Bazar Patrika (bn), Dinamalar (ta),
            Eenadu (te), Prabhat Khabar (hi), Lokmat (mr), Gujarat Samachar (gu)...
  International: BBC, Reuters, AP, AFP, Guardian, NYT, Washington Post,
                 Al Jazeera, DW, France24, SCMP...
  Financial: Economic Times, Moneycontrol, BloombergQuint, Business Standard...
  Sports: Cricbuzz, ESPNcricinfo, Sportskeeda...
```

### seed_upsc_topics.py
```
Purpose:  Inserts all 387 leaf-level UPSC Civil Services topic nodes into
          the upsc_topics table with full parent-child hierarchy.
When:     Fresh database setup.
Safe prod: YES — idempotent.
Runtime:  ~3 seconds.

python scripts/seed_upsc_topics.py

Hierarchy (depth 0→3):
  GS1 → History → Ancient India → Indus Valley Civilization
  GS1 → History → Medieval India → Mughal Empire
  GS2 → Polity → Constitution → Fundamental Rights
  GS2 → Governance → Schemes → PM-KISAN
  GS3 → Economy → Banking → RBI Functions
  GS3 → Environment → Climate → Paris Agreement
  GS4 → Ethics → Public Service → Probity
  (and 380 more...)

Output:
  ✅ 387 UPSC topics seeded across 6 papers and 3 depth levels.
```

### seed_feature_flags.py
```
Purpose:  Inserts all feature flags with their default values.
When:     Fresh database setup. Safe to run again (upsert, won't reset enabled flags).
Safe prod: YES — uses INSERT ... ON CONFLICT(flag_key) DO NOTHING.
Runtime:  ~1 second.

python scripts/seed_feature_flags.py

Output:
  ✅ 20 feature flags seeded (0 already existed)
```

### seed_all.py
```
Purpose:  Runs all seed scripts in the correct order.
When:     Fresh database setup — run this instead of individual scripts.
Safe prod: YES — all individual seeds are idempotent.
Runtime:  ~15 seconds.

python scripts/seed_all.py

Execution order:
  1. seed_countries.py
  2. seed_languages.py
  3. seed_sources.py
  4. seed_upsc_topics.py
  5. seed_feature_flags.py
  6. create_admin.py (prompts for password)
```

---

## ADMIN SCRIPTS

### create_admin.py
```
Purpose:  Creates the admin account for devmontu.43@gmail.com.
          Sets role=admin, plan=institution, email_verified=TRUE.
When:     Fresh database setup. Safe to run again (checks if exists first).
Safe prod: YES — idempotent, will not overwrite existing account.
Runtime:  ~2 seconds.

python scripts/create_admin.py

Interactive:
  Admin email: devmontu.43@gmail.com  (hardcoded, shown for confirmation)
  Admin password: [hidden input]
  Confirm password: [hidden input]

Output:
  ✅ Admin account created: devmontu.43@gmail.com
  OR
  ℹ️  Admin account already exists. Skipping.
```

### reset_admin_password.py
```
Purpose:  Resets the admin account password.
When:     Emergency use only — admin locked out.
Safe prod: YES — only affects devmontu.43@gmail.com.
Runtime:  ~2 seconds.

python scripts/reset_admin_password.py
```

### toggle_feature_flag.py
```
Purpose:  Enable or disable a feature flag from command line.
When:     Emergency feature disable without admin panel access.
Safe prod: YES.
Runtime:  ~1 second.

python scripts/toggle_feature_flag.py --flag markets_live --enable
python scripts/toggle_feature_flag.py --flag markets_live --disable
python scripts/toggle_feature_flag.py --flag markets_live --rollout 10

Output:
  ✅ Feature flag 'markets_live' set to: ENABLED (rollout: 100%)
```

---

## MAINTENANCE SCRIPTS

### reprocess_articles.py
```
Purpose:  Re-runs the AI pipeline on articles that failed or were not processed.
          Also used to reprocess with updated models.
When:     After fixing a pipeline bug, after model upgrade.
Safe prod: YES — only touches FAILED or specified articles.
Runtime:  Depends on count. ~5s per article.
WARNING:  Can trigger many HuggingFace API calls. Check rate limits first.

# Reprocess all FAILED articles
python scripts/reprocess_articles.py --status FAILED

# Reprocess articles from last 24h
python scripts/reprocess_articles.py --since 24h

# Reprocess specific article
python scripts/reprocess_articles.py --article-id uuid-here

# Reprocess only specific stages (e.g., after credibility model update)
python scripts/reprocess_articles.py --status ALL --stages 6 7

Output:
  Reprocessing 142 articles with status=FAILED...
  [████████████████████] 142/142 complete
  ✅ 138 succeeded, 4 failed (see logs/reprocess_errors.json)
```

### refresh_source_reputations.py
```
Purpose:  Recalculates reputation scores for all news sources based on
          credibility scores of their articles in the last 90 days.
When:     Weekly (automated via Celery Beat). Also run manually after
          manually adding/updating credibility scores.
Safe prod: YES — only updates sources.reputation_score column.
Runtime:  ~30 seconds.

python scripts/refresh_source_reputations.py

Output:
  Calculating reputation for 200 sources...
  ✅ Updated: The Hindu: 78→82, Times of India: 71→69, ...
```

### rebuild_elasticsearch_index.py
```
Purpose:  Deletes and rebuilds the Elasticsearch articles index from scratch.
          Use when index mapping needs to change (e.g., adding new field).
When:     After Elasticsearch mapping changes. DESTRUCTIVE on index only
          (PostgreSQL data preserved).
Safe prod: YES for data (PG untouched). NO for search availability
          (search broken during rebuild, ~30 min).
Runtime:  ~30 minutes for 100k articles.
WARNING:  Run during off-peak hours. Search degraded during execution.

python scripts/rebuild_elasticsearch_index.py

Steps performed:
  1. Create new index with updated mapping (new_articles_v2)
  2. Bulk index all PROCESSED articles from PostgreSQL (in batches of 500)
  3. Swap alias: articles → new_articles_v2
  4. Delete old index

Output:
  Creating new index: shesh9094_articles_v2
  Indexing articles: [████████████] 98,432/98,432
  Swapping alias...
  ✅ Elasticsearch index rebuilt. 98,432 articles indexed.
  Old index deleted.
```

### rebuild_knowledge_graph.py
```
Purpose:  Rebuilds entity_nodes and entity_edges from all processed articles.
          Use after NER model upgrade or entity normalization rule change.
When:     After major NER changes. Rarely needed.
Safe prod: YES — truncates and rebuilds graph tables only.
Runtime:  ~20 minutes for 100k articles.

python scripts/rebuild_knowledge_graph.py --confirm
```

### cleanup_old_data.py
```
Purpose:  Removes old data according to retention policies.
          Automated via Celery Beat daily, but can run manually.
When:     Anytime, daily automated.
Safe prod: YES — only deletes data past retention period.
Runtime:  ~10 seconds.

python scripts/cleanup_old_data.py

Retention policies applied:
  feature_usage_logs:    Delete > 90 days old
  search_queries:        Delete > 90 days old
  article_read_events:   Delete > 1 year old
  note_versions:         Keep last 50 per note, delete rest
  email_verifications:   Delete expired (>24h) and used tokens
  sessions:              Delete expired (>30d) and revoked
```

### export_user_data.py
```
Purpose:  GDPR data export — exports all data for a specific user.
          Generates a zip file with JSON files for each data category.
When:     On user data export request (Settings → Export My Data).
          Also automated via POST /api/v1/users/me/export endpoint.
Safe prod: YES — read only.
Runtime:  ~10 seconds per user.

python scripts/export_user_data.py --user-id uuid-here --output /tmp/export.zip

Output zip contents:
  profile.json           (users table row)
  preferences.json       (onboarding_state, notification_settings)
  reading_history.json   (article_read_events)
  bookmarks.json         (bookmarks + article metadata)
  notes.json             (all notes with full content_json)
  flashcards.json        (all flashcard decks + cards)
  highlights.json        (all highlights with article reference)
  search_history.json    (search_queries)
  achievements.json      (achievements earned)
```

---

## DATABASE SCRIPTS

### check_db_health.py
```
Purpose:  Runs a comprehensive database health check.
          Checks: connection, table count, index usage, slow queries,
          bloat, sequence limits, replication lag.
When:     Before production deployments. Scheduled weekly in monitoring.
Safe prod: YES — read only.
Runtime:  ~5 seconds.

python scripts/check_db_health.py

Output:
  ✅ Connection: OK (PostgreSQL 16.1, asyncpg 0.29.0)
  ✅ Tables: 57 (expected: 57)
  ✅ Indexes: 34 (all active)
  ⚠️  Slow queries: 2 queries > 100ms avg
  ✅ Table bloat: < 10% (healthy)
  ✅ Sequence headroom: > 50% (safe)
  ✅ Disk usage: 2.4GB (43% of 5GB limit)
```

### run_migrations.py
```
Purpose:  Wrapper around alembic upgrade head with pre-checks.
          Checks: backup exists, no running migrations, schema matches.
When:     Every deployment. NEVER run manually in production — use CI/CD.
Safe prod: YES via CI/CD. DANGEROUS if run manually mid-traffic.

python scripts/run_migrations.py

# Equivalent to: alembic upgrade head
# But with: pre-migration backup check + post-migration schema validation
```

### create_migration.py
```
Purpose:  Wrapper around alembic revision --autogenerate with validation.
          Reviews the generated migration for common mistakes before saving.
When:     Whenever SQLAlchemy models change.
Safe prod: NO — only run in development.

python scripts/create_migration.py --message "add_ipfs_cid_to_articles"

# Checks the generated migration for:
#   - DROP TABLE or DROP COLUMN (requires manual confirmation)
#   - Missing nullable=True on new columns (would fail on existing data)
#   - Missing indexes on foreign keys
# Then saves to alembic/versions/ if checks pass
```

---

## DIAGNOSTIC SCRIPTS

### test_hf_connection.py
```
Purpose:  Tests HuggingFace API connectivity and model availability.
          Reports latency for each model used in the pipeline.
When:     After HF API token rotation. After HF outage.
Safe prod: YES — makes one test call per model, cached.

python scripts/test_hf_connection.py

Output:
  Testing HuggingFace API connection...
  ✅ facebook/bart-large-mnli:    OK (234ms)
  ✅ facebook/bart-large-cnn:     OK (312ms)
  ✅ sentence-transformers/MiniLM: OK (189ms)
  ✅ cardiffnlp/roberta-sentiment: OK (278ms)
  Summary: 4/4 models responding. Avg latency: 253ms
```

### test_redis_connection.py
```
Purpose:  Tests Redis connectivity for all 3 database roles.
When:     After Redis password rotation or Redis restart.
Safe prod: YES.

python scripts/test_redis_connection.py

Output:
  Testing Redis connections...
  ✅ DB 0 (Celery broker):  OK (1.2ms)
  ✅ DB 1 (App cache):      OK (0.9ms)
  ✅ DB 2 (Pub/Sub):        OK (1.1ms)
  ✅ Redis version: 7.2.1 | Memory: 87MB / 512MB
```

### test_elasticsearch_connection.py
```
Purpose:  Tests Elasticsearch health and index status.
When:     After ES restart or index rebuild.
Safe prod: YES.

python scripts/test_elasticsearch_connection.py

Output:
  ✅ Cluster health: GREEN (1 node, 1 shard)
  ✅ Index 'shesh9094_articles': 98,432 documents, 512MB
  ✅ kNN search test: OK (45ms)
  ✅ Full-text search test: OK (23ms)
```

### check_celery_health.py
```
Purpose:  Checks Celery worker status and queue depths.
When:     When tasks seem delayed or failing.
Safe prod: YES.

python scripts/check_celery_health.py

Output:
  Active workers: 4
    shesh9094-worker-ai@host:     2 tasks running, 3 reserved
    shesh9094-worker-default@host: 0 tasks running, 0 reserved
  Queue depths:
    ai_pipeline: 12 pending
    default:      2 pending
  Recent failures (last 1h): 0
  ✅ Celery is healthy
```

### generate_metrics_report.py
```
Purpose:  Generates a comprehensive platform metrics report.
          DAU, MAU, feature usage, AI model stats, API latency percentiles.
When:     Weekly review. On-demand for investor/stakeholder reports.
Safe prod: YES — read only.
Runtime:  ~30 seconds.

python scripts/generate_metrics_report.py --period 7d --output report.json

Output report includes:
  - User metrics: DAU/MAU/WAU, new registrations, churn
  - Content metrics: articles ingested, pipeline success rate
  - AI metrics: HF API call counts, cache hit rates, model latency
  - Feature metrics: summarize/translate/audio usage
  - Performance: API P50/P95/P99 from logs
  - Error metrics: top 10 error types, Sentry link
```

---

## HOW TO ADD A NEW SCRIPT

```python
#!/usr/bin/env python3
"""
Script: script_name.py
Purpose: One clear sentence.
Safe to run in production: YES/NO
Idempotent: YES/NO
"""
import asyncio
import sys
from pathlib import Path

# Add backend to path (required for all scripts)
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.config import settings
from app.database import AsyncSessionLocal
from loguru import logger

async def main():
    logger.info("Starting script_name.py")
    async with AsyncSessionLocal() as db:
        # Your logic here
        pass
    logger.info("script_name.py complete")

if __name__ == "__main__":
    asyncio.run(main())
```

Rules for new scripts:
- Always add to this file with full documentation
- Always include "Safe to run in production" and "Idempotent" status
- Always use AsyncSessionLocal for database access
- Always use logger (loguru) not print
- Always handle errors gracefully and report counts
- Never hardcode credentials — read from settings
