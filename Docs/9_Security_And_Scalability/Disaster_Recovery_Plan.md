# Disaster Recovery Plan

Uptime is critical. A 2-hour outage during UPSC exam week destroys user trust permanently.

## 1. Objectives

- **RTO (Recovery Time Objective):** Maximum 15 minutes of downtime in the event of a total primary server failure.
- **RPO (Recovery Point Objective):** Maximum 1 minute of data loss permissible.

## 2. Redundancy & Backups (The 3-2-1 Rule)

- **PostgreSQL Databases:** Implement Point-in-Time Recovery (PITR) using Continuous Archiving (WAL logs) backing up directly to AWS S3 buckets. We can rollback the database to any specific second in the past 7 days.
- **Daily Snapshots:** Full DB snapshots taken daily at 03:00 AM UTC and replicated to secondary geographical regions (e.g., from AWS Mumbai to AWS Singapore).

## 3. Failover Execution

- **Routing:** If Primary Cloud Provider goes down, Cloudflare / Route53 DNS automatically reroutes traffic to the secondary standby cluster.
- **Read-Only Mode:** In the event of primary database write-failure, the application degrades gracefully: users are locked into "Offline/Read-Only Mode" allowing them to continue reading cached news, but disabling new study note creation until the DB is restored.
