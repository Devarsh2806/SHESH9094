"""Phase 9E+9F forensics script"""
import urllib.request
import urllib.error
import json
import sqlite3
import os
import sys

BASE = "http://127.0.0.1:8000"

# ── Phase 9E: Runtime Headers ──
print("="*60)
print("PHASE 9E -- RUNTIME HEADER CAPTURE")
print("="*60)

header_results = {}
test_paths = ["/api/health", "/", "/api/auth/login"]

for path in test_paths:
    try:
        req = urllib.request.Request("%s%s" % (BASE, path), method="GET")
        try:
            resp = urllib.request.urlopen(req, timeout=5)
            status = resp.status
            headers = dict(resp.headers)
        except urllib.error.HTTPError as e:
            status = e.code
            headers = dict(e.headers)
        print("\n  GET %s  HTTP %d" % (path, status))
        for k, v in sorted(headers.items()):
            print("    %s: %s" % (k, v))
        header_results[path] = {"status": status, "headers": headers}
    except Exception as e:
        print("  GET %s  ERROR: %s" % (path, e))
        header_results[path] = {"error": str(e)}

# Security header analysis
print("\n-- SECURITY HEADER VERDICT --")
security_headers = [
    "Strict-Transport-Security",
    "Content-Security-Policy",
    "X-Frame-Options",
    "X-Content-Type-Options",
    "Referrer-Policy",
    "Permissions-Policy",
    "X-XSS-Protection",
]
sample_headers = header_results.get("/api/health", {}).get("headers", {})
# normalize keys to lower for lookup
sample_lower = {k.lower(): v for k, v in sample_headers.items()}

header_verdicts = {}
for h in security_headers:
    found = sample_lower.get(h.lower())
    verdict = "PRESENT" if found else "ABSENT"
    print("  %-36s : %s  %s" % (h, verdict, found or ""))
    header_verdicts[h] = {"verdict": verdict, "value": found}

# Check CORS header
cors = sample_lower.get("access-control-allow-origin")
print("  %-36s : %s  %s" % ("Access-Control-Allow-Origin", "PRESENT" if cors else "ABSENT", cors or ""))
header_verdicts["Access-Control-Allow-Origin"] = {"verdict": "PRESENT" if cors else "ABSENT", "value": cors}

# ── Phase 9F: Database Forensics ──
print("\n" + "="*60)
print("PHASE 9F -- DATABASE FORENSICS")
print("="*60)

db_results = {}
db_files = ["shesh9094_dev.db", "shesh9094_diamond.db", "test_prod.db"]

for db_file in db_files:
    if not os.path.exists(db_file):
        print("\n  %s: NOT FOUND" % db_file)
        continue

    size_kb = round(os.path.getsize(db_file) / 1024, 1)
    print("\n  File: %s  (%s KB)" % (db_file, size_kb))

    try:
        conn = sqlite3.connect(db_file)
        cur  = conn.cursor()

        # Tables + row counts
        cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
        tables = [row[0] for row in cur.fetchall()]
        print("  Tables (%d): %s" % (len(tables), tables))

        table_info = {}
        for t in tables:
            try:
                cur.execute('SELECT COUNT(*) FROM "%s"' % t)
                row_count = cur.fetchone()[0]
                cur.execute('PRAGMA table_info("%s")' % t)
                cols = [(c[1], c[2]) for c in cur.fetchall()]
                table_info[t] = {"rows": row_count, "columns": cols}
                print("    %-30s: %d rows  cols=%s" % (t, row_count, [c[0] for c in cols]))
            except Exception as e:
                table_info[t] = {"error": str(e)}

        # Indexes
        cur.execute("SELECT name, tbl_name FROM sqlite_master WHERE type='index' ORDER BY tbl_name")
        indexes = cur.fetchall()
        print("\n  Indexes (%d):" % len(indexes))
        idx_map = {}
        for idx_name, tbl_name in indexes:
            idx_map.setdefault(tbl_name, []).append(idx_name)
        for tbl, idxs in idx_map.items():
            print("    %-30s: %s" % (tbl, idxs))

        # Missing index check on critical columns
        print("\n  MISSING INDEX CHECK (critical columns):")
        critical_cols = [
            ("users",    "email"),
            ("articles", "user_id"),
            ("articles", "created_at"),
            ("flashcards","user_id"),
            ("flashcards","article_id"),
        ]
        missing_idx = []
        for tbl, col in critical_cols:
            if tbl not in tables:
                continue
            # Check if any index covers this column
            covered = any(col in idx_name for idx_name in idx_map.get(tbl, []))
            status = "INDEXED" if covered else "NOT_INDEXED"
            if not covered:
                missing_idx.append("%s.%s" % (tbl, col))
            print("    %-30s.%-20s: %s" % (tbl, col, status))

        # Alembic version table
        try:
            cur.execute("SELECT version_num FROM alembic_version")
            alembic_ver = [r[0] for r in cur.fetchall()]
            print("\n  Alembic version(s): %s" % alembic_ver)
        except Exception:
            alembic_ver = []
            print("\n  Alembic version table: NOT FOUND or EMPTY")

        conn.close()
        db_results[db_file] = {
            "size_kb"    : size_kb,
            "tables"     : table_info,
            "indexes"    : {t: idxs for t, idxs in idx_map.items()},
            "missing_idx": missing_idx,
            "alembic"    : alembic_ver,
        }
    except Exception as e:
        print("  ERROR reading %s: %s" % (db_file, e))
        db_results[db_file] = {"error": str(e)}

# Alembic status via CLI was blocked by Supabase DNS failure -- document that
print("\n  Alembic CLI status: BLOCKED (Supabase DNS unreachable)")
print("  Evidence: alembic current -> socket.gaierror: [Errno 11001] getaddrinfo failed")

# ── Save ──
output = {
    "headers": header_results,
    "header_verdicts": header_verdicts,
    "db_forensics": db_results,
}
with open("phase9ef_results.json", "w", encoding="utf-8") as f:
    json.dump(output, f, indent=2, default=str)
print("\n\nSaved: phase9ef_results.json")
