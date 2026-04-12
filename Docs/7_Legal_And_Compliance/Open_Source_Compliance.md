# Open Source Compliance & Attributions

SHESH9094 embraces the open-source software (OSS) community. We acknowledge, appreciate, and comply with the licensing requirements of the fundamental technologies powering our 130M user scale architecture.

## 1. Compliance Statement

Our technical infrastructure includes varying open-source licenses (MIT, Apache 2.0, BSD). Our proprietary codebase (the unique glue, AI logics, and specific microservices) remains closed-source, as permitted by permissive open-source licenses. We do not embed copyleft (GPL) code into our proprietary distributed binaries in ways that would force open-sourcing of the core IP.

## 2. Core Technological Attributions

### Frontend & App Layers

- **React.js & React Native:** (MIT License) - UI Component tree.
- **Vite:** (MIT License) - Tooling and compilation.
- **Tailwind CSS:** (MIT License) - UI styling system.
- **Redux Toolkit:** (MIT License) - State management.

### Backend & Infrastructure Layers

- **FastAPI:** (MIT License) - Python asynchronous framework.
- **Python:** (PSF License Agreement) - Core programming language.
- **PostgreSQL:** (PostgreSQL License - OSI approved) - Relational database.
- **Redis:** (BSD License) - Caching pipeline.
- **Elasticsearch:** (Elastic License / SSPL) - Text search routing.
- **Celery:** (BSD License) - Background worker management.
- **Docker:** (Apache License 2.0) - Containerization engine.

### AI & Machine Learning Libraries

- **Transformers (Hugging Face):** (Apache License 2.0) - Local NLP capabilities.
- **LangChain:** (MIT License) - LLM orchestration flow.
- **PyTorch:** (BSD-style License) - Base ML computation.

## 3. Request for Source

For any components we may have modified that are licensed under terms requiring the open distribution of those modifications (e.g., Mozilla Public License or LGPL elements), the source code for our modifications is available upon written request at `opensource@shesh9094.com`.

*Note: A complete, machine-generated Software Bill of Materials (SBOM) is accessible in `.json` format upon deployment.*
