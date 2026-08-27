# FOUNDER_OPERATIONS_MANUAL.md

# SHESH9094 Founder & Admin Operations Manual


---

> [!NOTE]
> **Summary**: The definitive operational manual for the Founding CEO. Documents the use of the hidden Founder Portal, manual database elevations, and autonomous sentinel monitoring for platform governance.
> **Authorship**: [Your Name] | Founder & CEO of SHESH9094

```mermaid
mindmap
  root((Ops Governance))
    GUI Operations
      Founder Portal Logs
      Sentinel Audits
      Performance Monitor
    CLI Operations
      Alembic Migrations
      SQL User Elevation
      Service Health Purge
    Schedule
      Weekly Audit Package
      Monthly Key Rotation
      Quarterly IP Security
    Safety
      Sentinel Interception
      Emergency Shutdown
      Credential Hardening
```

---

## Document ID: S9-OPS-2026-ALPHA | Confidential

---

### 1. The Admin Operations Flow

```mermaid
graph TD
    A[Founder Login] --> B{Role Verification}
    B -- Unauthorized --> C[Redirect to Dashboard]
    B -- Authorized --> D[Founder Portal /founder-portal]
    
    subgraph "Portal Capabilities"
        D --> E[Monitor System Nodes]
        D --> F[Audit Security Logs]
        D --> G[Manage User Clearance]
        D --> H[Execute Firewall Purge]
    end
    
    subgraph "Backend Maintenance"
        H --> I[SQL Shell Access]
        H --> J[AI Pipe Reset]
        H --> K[Payment Reconciliation]
    end
```

---

### 2. Accessing the Founder Portal (The GUI)

**URL**: `https://shesh9094.vercel.app/founder-portal`

1. **Clearance**: Your account must have the `is_admin = True` flag in the Database.
2. **Sentinel Logs**: Use the "Sentinel Logs" panel to view intercepted attacks (XSS, SQLi) caught by the **Global Exception Interceptor**.
3. **Infrastructure Stats**: Monitor the "Inference Load" to ensure your HuggingFace/Groq free tier limits are not being exceeded.
4. **Emergency Shutdown**: Use this button in the UI to put the platform into **Maintenance Mode** during major structural updates.

---

### 3. Backend Operations (The CLI)

As the Technical CEO, you may need to run manual operations on the **Railway.app / Neon PostgreSQL** environments.

#### Database Migrations

When you add new tables for the "V2.0 Roadmap":

```bash
# Inside the backend environment
alembic revision --autogenerate -m "added_ai_prediction_table"
alembic upgrade head
```

#### Manual User Elevation (Making someone an Admin)

If you hire a CTO and need to give them access:

```sql
-- Connect to the Neon PostgreSQL database using the configured PostgreSQL client or Neon SQL Editor
UPDATE users SET is_admin = true WHERE email = 'cto@sh90.io';
```

#### AI Pipeline Calibration

If a specific model (e.g., BART) is returning malformed JSON, check the `backend/services/ai_service.py` logs. You can manually restart the worker processes from the **Railway Dashboard** to clear the inference cache.

---

### 4. Periodic Maintenance Schedule

| Frequency | Action | Goal |
| :--- | :--- | :--- |
| **Weekly** | Export Audit Package | Download a full snapshot of user growth for investor updates. |
| **Monthly** | Key Rotation | Rotate your `SECRET_KEY` and `STRIPE_KEY` in the Environment Variables. |
| **Quarterly** | IP Audit | Verify all new code is added to the **Founder IP Bible**. |

---

---

### 5. THE FUTURISTIC GOVERNANCE & SCALE OPS (2026–2030)

As the platform moves towards its 130M user target, your operational focus will transition to:

1. **Autonomous Infrastructure (Self-Healing)**: Transitioning from manual restarts to AI-driven anomaly detection (Isolation Forest) that auto-remediates infrastructure failures.
2. **Decentralized Node Governance (DAO)**: Managing the transition from centralized control to a community-governed DAO, where you act as the primary protocol architect.
3. **Immersive Ops (WebXR Dashboard)**: Managing global news nodes and security alerts from a 3D spatial dashboard in the "Knowledge Metaverse."
4. **Global Sovereign Compliance**: Managing automated compliance layers for 195+ countries, ensuring SHESH9094 remains the world's most trusted, bias-free intelligence utility.

---

> [!CAUTION]
> **Owner's Warning**: Never share your Admin credentials. The `/founder-portal` has the power to delete global data nodes. Always keep your local `is_admin` credentials stored in a secure manager.
> **Document Version**: 1.1 — Future Scale Ready

