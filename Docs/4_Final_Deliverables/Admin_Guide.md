# 🛡️ SHESH9094: Platform Administration & Governance Guide

This guide is intended for **System Administrators** and **Institutional Moderators** tasked with maintaining the operational integrity, security, and content quality of the SHESH9094 platform.

---

## 🛰️ 1. System Telemetry & Health Monitoring

The SHESH9094 backend exposes real-time health metrics to enable proactive maintenance.

### 1.1 Core API Vital Signs
- **Monitoring Endpoint**: `GET /api/system/health`
- **Critical Metrics**:
  - **Latency (P95)**: Should remain below **500ms**.
  - **Error Rate**: Any spike above **2%** triggers a priority alert to the on-call engineer.
  - **DB Connection Pool**: Monitored via SQLAlchemy's pool status to prevent connection exhaustion.

### 1.2 Worker Cluster Status (Celery)
Administrators must ensure that the background worker clusters (Inference, Ingestion, Scrapers) are active.
- **Queue Backlog**: If the `news_processing` queue backlog exceeds 1,000 items, additional worker containers should be instantiated.
- **Failures**: Any Celery task with status `FAILURE` is logged in the `SystemLog` table for retroactive audit.

---

## 🏛️ 2. Institutional governance

SHESH9094 supports a multi-tenant hierarchy for coaching centers, schools, and NGOs.

### 2.1 User Role Management
Admins have authority to elevate user clearance levels:
- **`STUDENT`**: Standard access.
- **`ASPIRANT`**: Specialized exam-mapping features enabled.
- **`EXPERT`**: Verified role allowing for credited comments and peer-review authority.
- **`SCHOLAR`**: Access to deep research dossiers and data export.

### 2.2 Institution Dashboard
Administrators can manage groups of users:
- **Bulk Enrollment**: Upload CSVs for institution-wide seat allocation.
- **Resource Pinning**: Pin institutional reading lists or exam briefs to the user's dashboard.

---

## ⚖️ 3. Content Moderation & AI Overrides

While SHESH9094 is AI-moderated, human oversight remains critical.

### 3.1 Trust Overrides
In rare cases where the AI Credibility Engine misjudges a source:
1. Access the **Source Intelligence Hub**.
2. Apply an **Admin Reputation Offset** (+/-) to recalibrate the outlet's credibility score.
3. Every override is logged with a mandatory justification field.

### 3.2 Discussion Moderation
- **Report Queue**: Access the `GET /api/moderation/reports` endpoint to view flagged comments or forum posts.
- **AI Triage**: The system automatically hides items with Toxicity Probability > 0.9, pending human review.

---

## 🔄 4. Intelligence Pipeline Controls

Administrators can manually trigger or pause the platform's ingestions.

| Command | Action | Rationale |
| --- | --- | --- |
| `POST /api/admin/pipeline/scrape` | Force RSS Refresh | Used during breaking news events. |
| `POST /api/admin/pipeline/reindex` | Rebuild Elastic Index | Required after schema changes or keyword optimizations. |
| `DELETE /api/admin/cache/flush` | Purge Redis Cache | Resolves stall AI data or layout artifacts. |

---

## 🔒 5. Security & Compliance

### 5.1 Audit Logs
The `analytics_logs` table records every administrative action, including IP address, timestamp, and payload. This is required for **GDPR/DPDP** compliance and forensic auditing.

### 5.2 Token Revocation
In the event of a security breach, use the **Global Session Flush** to invalidate all active JWTs, forcing a platform-wide re-authentication.

---

*© 2026 SHESH9094 Platform Operations. Restricted Distribution.*
*Final Year Major Project Deliverable — GTU.*
