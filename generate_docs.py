import os


docs_structure = {
    "1_Research_And_Analysis": {
        "Problem_Statement.md": "# Problem Statement\n\n## Overview\n\n## Specific Problems Addressed\n- Civil services prep challenges\n- Fake news and misinformation\n\n## Scope\n",
        "Competitive_Analysis.md": "# Competitive Analysis\n\n## Competitors\n\n## Comparison Matrix\n\n## Our Edge (50 Advanced Features)\n",
        "Target_Audience.md": "# Target Audience Analysis\n\n## Demographics\n\n## User Personas\n- UPSC Aspirants\n- General Students\n- Daily Readers\n",
        "Solution_Conceptualization.md": "# Solution Conceptualization\n\n## Core Concept\n\n## Mapping 15+ Novelties\n"
    },
    "2_Architecture_And_Design": {
        "Tech_Stack_Justification.md": "# Technology Stack & Justification\n\n## Frontend\n\n## Backend\n\n## Database\n\n## AI/ML Stack\n\n## Infrastructure\n",
        "System_Architecture.md": "# System Architecture\n\n## High-Level Architecture\n\n## Microservices Mapping\n\n## Edge Configuration\n",
        "Database_Schema.md": "# Database Schema\n\n## ER Diagram Description\n\n## Tables (50+)\n\n## Elasticsearch Indexes\n",
        "API_Blueprint.md": "# API Blueprint\n\n## Authentication Endpoints\n\n## News & Content Fetching\n\n## User Management\n\n## Swagger/OpenAPI Specs Link\n",
        "Infrastructure_Blueprint.md": "# Infrastructure Blueprint\n\n## Deployment Strategy\n\n## CI/CD Deployment flow\n"
    },
    "3_Core_Novelties_And_Patents": {
        "15_Core_Novelties.md": "# 15+ Core Novelties\n\n## Detail of Innovation\n\n## Implementation Logic\n",
        "Patent_Logic_Mapping.md": "# Patent-Worthy Logic Mapping\n\n## Claims\n\n## Technical Innovations\n\n## Prior Art Analysis\n"
    },
    "4_Final_Deliverables": {
        "User_Manual.md": "# User Manual\n\n## Onboarding\n\n## Using the Features\n",
        "Admin_Guide.md": "# Admin Guide\n\n## Configuration\n\n## Moderation\n",
        "IEEE_Research_Paper.md": "# IEEE Research Paper Draft\n\n## Abstract\n\n## I. Introduction\n\n## II. Literature Review\n\n## III. Methodology\n\n## IV. Results\n\n## V. Conclusion\n",
        "Evaluation_Checklist.md": "# GTU 100/100 Evaluation Checklist\n\n- [ ] Architecture Diagrams\n- [ ] DB-ER Models\n- [ ] Patent-worthy logic mapping\n- [ ] IEEE Paper Draft\n- [ ] 10-minute HD Demo Video\n- [ ] Working Codebase\n"
    }
}

base_dir = "Docs"

if not os.path.exists(base_dir):
    os.makedirs(base_dir)

for folder, files in docs_structure.items():
    folder_path = os.path.join(base_dir, folder)
    os.makedirs(folder_path, exist_ok=True)
    
    for filename, content in files.items():
        file_path = os.path.join(folder_path, filename)
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)

print(f"Successfully generated all document stubs in '{base_dir}' directory.")
