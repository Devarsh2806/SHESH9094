import os

docs_structure = {
    "5_Startup_And_Funding": {
        "Executive_Summary.md": "# Executive Summary\n\n## The Vision\n\n## The Problem\n\n## The Solution (SHESH9094)\n\n## Market Opportunity\n\n## Why Now?\n",
        "Business_Plan.md": "# Comprehensive Business Plan\n\n## Value Proposition\n\n## Customer Segments\n\n## Channels\n\n## Cost Structure\n\n## Revenue Streams\n",
        "Pitch_Deck_Outline.md": "# Pitch Deck Outline\n\n1. Title\n2. Problem\n3. Solution\n4. Demo/Product\n5. Market Size\n6. Business Model\n7. Competition\n8. Competitive Advantage/IP\n9. Go-To-Market Plan\n10. Team\n11. Traction/Milestones\n12. The Ask (Funding)\n",
        "Financial_Projections_3_Year.md": "# 3-Year Financial Projections\n\n## Year 1 (Launch & Growth)\n\n## Year 2 (Scaling & Monetization)\n\n## Year 3 (Profitability & Worldwide Expansion)\n\n## Key Assumptions\n",
        "Monetization_Strategy.md": "# Monetization Strategy\n\n## Freemium Model\n\n## B2B & Institutional Subscriptions\n\n## Ad/Sponsorship Model\n\n## API Access / DaaS (Data as a Service)\n",
        "Investor_Q_and_A.md": "# Investor Q&A Mock\n\n## Common Investor Questions and Strategic Answers\n\n- How to acquire the first 10,000 users?\n- Defensibility of the AI models?\n",
        "Cap_Table_And_Equity.md": "# Cap Table & Equity Setup\n\n## Founders Equity\n\n## Employee Option Pool\n\n## Seed Round Dilution\n",
        "Competitor_SWOT_Analysis.md": "# SWOT Analysis\n\n## Strengths\n## Weaknesses\n## Opportunities\n## Threats\n"
    },
    "6_Marketing_And_Go_to_Market": {
        "Go_to_Market_Strategy_GTM.md": "# Go-to-Market Strategy\n\n## Pre-launch Hyping\n\n## Day 1 Launch Plan\n\n## First 30 Days\n\n## Ambassador & Campus Program\n",
        "Worldwide_Expansion_Plan.md": "# Worldwide Expansion Plan\n\n## Tier 1 Markets (India, US, UK)\n\n## Tier 2 Markets (Europe, SE Asia)\n\n## Localization & Multilingual Rollout Strategy\n",
        "Social_Media_Strategy.md": "# Social Media & Content Strategy\n\n## Core Platforms\n\n## Viral Growth Loops\n\n## Influencer Partnerships\n",
        "SEO_And_ASO_Strategy.md": "# SEO and ASO (App Store Optimization)\n\n## App Store Keywords & Visuals\n\n## Web SEO Strategy (Programmatic SEO)\n",
        "Brand_Guidelines.md": "# Brand Guidelines\n\n## Logo & Typography\n\n## Brand Voice (Tone)\n\n## Color Palette (Hex codes)\n"
    },
    "7_Legal_And_Compliance": {
        "Terms_Of_Service.md": "# Terms of Service (Draft)\n\n## User Obligations\n\n## Content Liability\n\n## Termination\n",
        "Privacy_Policy.md": "# Privacy Policy (Draft)\n\n## Data Collection\n\n## Usage of Data\n\n## Third-Party Scripts\n",
        "Data_Processing_Agreement_GDPR_CCPA.md": "# Data Processing Agreement (GDPR / CCPA)\n\n## Right to Erasure\n\n## Data Export\n\n## Cookies Policy\n",
        "Copyright_And_IP_Policy.md": "# Copyright & IP Policy\n\n## DMCA Takedown Procedure\n\n## Core Application Patents\n",
        "Open_Source_Compliance.md": "# Open Source Compliance\n\n## MIT/Apache/GPL Attributions\n\n## Licenses utilized\n"
    },
    "8_Operations_And_HR": {
        "Team_And_Hiring_Plan.md": "# Team & Hiring Plan\n\n## Core Founding Team\n\n## First 5 Hires\n\n## Key Leadership Roles\n",
        "Company_Culture_And_Values.md": "# Company Culture & Values\n\n## Mission Statement\n\n## Core Principles\n",
        "Onboarding_Process.md": "# Technical Onboarding Process\n\n## Setting up Dev Environment\n\n## Project Repository Workflows\n"
    },
    "9_Security_And_Scalability": {
        "Data_Breach_Response_Plan.md": "# Data Breach Response Plan\n\n## Immediate Actions\n\n## Communication Flow\n\n## Post-Mortem Analysis\n",
        "Security_Audit_Checklist.md": "# Security Audit Checklist\n\n## AppSec\n\n## Cloud Infrastructure Security\n\n## Network Security\n",
        "Disaster_Recovery_Plan.md": "# Disaster Recovery Plan\n\n## Database Continuity\n\n## Zero-downtime objectives\n",
        "100M_User_Scaling_Roadmap.md": "# 100M User Scaling Roadmap\n\n## Stage 1: 0 to 1 Million\n\n## Stage 2: 1M to 10 Million\n\n## Stage 3: 10M to 130 Million\n"
    },
    "10_Product_Management": {
        "Product_Roadmap_Post_Launch.md": "# Post-Launch Product Roadmap\n\n## V1.1 Enhancements\n\n## V2.0 Major Leap\n",
        "User_Feedback_Loop.md": "# User Feedback Loop\n\n## In-app Telemetry\n\n## Ticket Systems\n",
        "KPIs_And_Metrics_Tracking.md": "# Key Performance Indicators (KPIs)\n\n## CAC (Customer Acquisition Cost)\n\n## LTV (Lifetime Value)\n\n## DAU / MAU Ratio\n\n## Churn Rate\n"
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

print(f"Successfully generated advanced startup, legal, and operational document stubs in '{base_dir}' directory.")
