-- SHESH9094: CONSOLIDATED SOVEREIGN SCHEMA (Production Node)
-- Target Platform: Supabase (PostgreSQL 16)
-- Version: 1.0.0
-- Last Updated: April 19, 2026

-- ==========================================
-- 1. EXTENSIONS & UUID
-- ==========================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 2. CORE DOMAIN (Identity & Profiles)
-- ==========================================

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    role_clearance VARCHAR(50) DEFAULT 'STUDENT', -- STUDENT, ASPIRANT, EXPERT, SCHOLAR, ADMIN
    is_active BOOLEAN DEFAULT TRUE,
    is_premium BOOLEAN DEFAULT FALSE,
    current_streak INTEGER DEFAULT 0,
    highest_streak INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sources (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) UNIQUE NOT NULL,
    base_url TEXT NOT NULL,
    region VARCHAR(100),
    bias_category VARCHAR(50), -- Neutral, Left, Right
    credibility_rank INTEGER DEFAULT 50,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 3. INTELLIGENCE DOMAIN (Articles & NLP)
-- ==========================================

CREATE TABLE IF NOT EXISTS articles (
    id SERIAL PRIMARY KEY,
    source_id INTEGER REFERENCES sources(id) ON DELETE SET NULL,
    source_url TEXT UNIQUE NOT NULL,
    title VARCHAR(500) NOT NULL,
    content_text TEXT NOT NULL,
    ai_summary TEXT,
    summary_school TEXT,
    summary_expert TEXT,
    bias_score INTEGER DEFAULT 50,
    credibility INTEGER DEFAULT 50,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS article_categories (
    article_id INTEGER REFERENCES articles(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (article_id, category_id)
);

CREATE TABLE IF NOT EXISTS credibility_scores (
    id SERIAL PRIMARY KEY,
    article_id INTEGER REFERENCES articles(id) ON DELETE CASCADE,
    total_score INTEGER DEFAULT 50,
    fact_check_confidence FLOAT DEFAULT 0.0,
    bias_index FLOAT DEFAULT 0.0,
    metrics_json JSONB,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS source_reputations (
    id SERIAL PRIMARY KEY,
    source_id INTEGER REFERENCES sources(id) ON DELETE CASCADE,
    domain_authority INTEGER DEFAULT 50,
    historical_accuracy FLOAT DEFAULT 0.5,
    ownership_transparency INTEGER DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 4. EXAM DOMAIN (UPSC Pipeline)
-- ==========================================

CREATE TABLE IF NOT EXISTS syllabus_targets (
    id SERIAL PRIMARY KEY,
    exam_name VARCHAR(100) DEFAULT 'UPSC CSE',
    paper_code VARCHAR(50), -- GS1, GS2, GS3, GS4, CSAT
    topic_header VARCHAR(255),
    description TEXT
);

CREATE TABLE IF NOT EXISTS practice_questions (
    id SERIAL PRIMARY KEY,
    syllabus_id INTEGER REFERENCES syllabus_targets(id) ON DELETE SET NULL,
    article_id INTEGER REFERENCES articles(id) ON DELETE SET NULL,
    question_text TEXT NOT NULL,
    option_a VARCHAR(500),
    option_b VARCHAR(500),
    option_c VARCHAR(500),
    option_d VARCHAR(500),
    correct_option CHAR(1), -- A, B, C, D
    explanation TEXT,
    difficulty VARCHAR(20) DEFAULT 'MEDIUM',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_question_results (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES practice_questions(id) ON DELETE CASCADE,
    is_correct BOOLEAN,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 5. WORKSPACE DOMAIN (Research & Notes)
-- ==========================================

CREATE TABLE IF NOT EXISTS workspace_collections (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    color VARCHAR(20) DEFAULT '#3b82f6',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookmarks (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    article_id INTEGER REFERENCES articles(id) ON DELETE CASCADE,
    collection_id INTEGER REFERENCES workspace_collections(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_notes (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    article_id INTEGER REFERENCES articles(id) ON DELETE SET NULL,
    title VARCHAR(255),
    content TEXT,
    last_edited_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS flashcards (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    article_id INTEGER REFERENCES articles(id) ON DELETE SET NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    repetition INTEGER DEFAULT 0,
    easiness_factor FLOAT DEFAULT 2.5,
    interval INTEGER DEFAULT 0,
    next_review_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 6. VERIFICATION DOMAIN (Blockchain)
-- ==========================================

CREATE TABLE IF NOT EXISTS blockchain_verifications (
    id SERIAL PRIMARY KEY,
    article_id INTEGER REFERENCES articles(id) ON DELETE CASCADE,
    transaction_hash VARCHAR(100) UNIQUE,
    ipfs_cid VARCHAR(100),
    network VARCHAR(50) DEFAULT 'Polygon',
    verified_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ipfs_records (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    file_path VARCHAR(500),
    cid VARCHAR(100) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 7. SOCIAL & GAMIFICATION
-- ==========================================

CREATE TABLE IF NOT EXISTS achievements (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE,
    description VARCHAR(500),
    icon_url VARCHAR(500),
    points INTEGER DEFAULT 10
);

CREATE TABLE IF NOT EXISTS user_achievements (
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    achievement_id INTEGER REFERENCES achievements(id) ON DELETE CASCADE,
    awarded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, achievement_id)
);

CREATE TABLE IF NOT EXISTS study_groups (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 8. SYSTEM & NOTIFICATIONS
-- ==========================================

CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200),
    message TEXT,
    link VARCHAR(500),
    is_read BOOLEAN DEFAULT FALSE,
    notification_type VARCHAR(50) DEFAULT 'INFO',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 9. PERFORMANCE INDEXES
-- ==========================================
CREATE INDEX IF NOT EXISTS ix_users_email ON users(email);
CREATE INDEX IF NOT EXISTS ix_articles_source_url ON articles(source_url);
CREATE INDEX IF NOT EXISTS ix_articles_published ON articles(published_at DESC);
CREATE INDEX IF NOT EXISTS ix_flashcards_next_review ON flashcards(next_review_at);
CREATE INDEX IF NOT EXISTS ix_bookmarks_user ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS ix_notes_user ON user_notes(user_id);