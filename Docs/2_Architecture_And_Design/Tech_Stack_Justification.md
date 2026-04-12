# Technology Stack & Justification

To build a flawless UI capable of extreme data loads, the stack must be highly modern and performant.

## 1. Frontend: React 18 + Vite + Tailwind CSS

- **React 18:** Enables Concurrent Mode and Suspense, allowing our complex AI workspaces to render without freezing the user's browser.
- **Vite:** Replaces Webpack. Provides sub-second Hot Module Replacement (HMR) ensuring our 15-hour daily dev grinds remain ultra-fast.
- **Tailwind CSS:** Enforces a rigid design system. No stray CSS files. Enables rapid prototyping of our premium "glassmorphism" UI designs.

## 2. Backend: FastAPI (Python 3.11+)

- **Why FastAPI over Django/Node.js?** Python is the native language of AI/ML. By using FastAPI, we achieve Node.js-level asynchronous HTTP speeds while directly importing our LangChain and Transformer models within the same backend memory space. No microservice jumping required for basic ML tasks.

## 3. Database Layer: PostgreSQL + Elasticsearch + Redis

- **PostgreSQL:** The gold standard for ACID compliance. Will store our complex relationship data (Users -> Workspaces -> Flashcards -> News Articles).
- **Elasticsearch:** A relational DB is too slow for "Full Text Search" on millions of articles. Elasticsearch allows instant autocomplete and typo-tolerance.
- **Redis:** Operates purely in-memory. Will hold our JWT blacklists, temporary AI generated session data, and rate-limiting counters.

## 4. Infrastructure: Docker + GitHub Actions + Vercel/AWS

- **Docker:** Ensures the app runs identically on our local development rigs, testing CI pipelines, and production servers.
- **Vercel:** Hosts the Frontend, leveraging their global Edge Network for sub-100ms load times worldwide.
- **AWS (EC2/RDS):** Heavy lifting backend compute and managed database ensuring 99.99% uptime.
