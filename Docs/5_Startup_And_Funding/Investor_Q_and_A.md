# Investor Q&A Mock

*Be prepared to answer these hard questions during VC meetings.*

## Q: "Anyone can use the OpenAI API. What is your competitive moat?"

**Answer:** "Our moat is not the base LLM, our moat is the *workflow and data network effects*. We've built highly complex proprietary orchestration layers that map news to specific syllabus structures. As our users create flashcards, annotations, and study groups, they build a massive walled garden of study materials tied specifically to our UI. Switching costs become incredibly high once a user has a 100-day study streak embedded in our ecosystem."

## Q: "Isn't the news/aggregator market incredibly saturated? (e.g., Inshorts, Feedly, Google News)"

**Answer:** "Those platforms are built for passive consumption—'doomscrolling.' SHESH9094 is built for *active synthesis and learning*. Inshorts gives you 60 words and tells you to move on. We give you 60 words, detect its bias, cross-reference it with prior events, and generate a competitive exam question based on it. We aren't competing with Google News; we are competing with the thousands of hours a student wastes organizing information manually."

## Q: "How are you dealing with the massive cost of AI API inference?"

**Answer:** "We use heavy aggressive caching (Redis) at the edge. Since news is global, when User A requests an AI summary of a trending article, the computation is done once. When the next 10,000 users request that same article, the fully constructed JSON UI state—including the summary and flashcards—is served instantly from the cache at $0 marginal AI cost."

## Q: "How will you hit your first 10,000 active users?"

**Answer:** "Hyper-local B2B2C partnerships. We integrate with existing Telegram channels focused on civil services prep, offering them our premium bots. We also establish a strong 'Campus Ambassador' program, taking over the physical coaching hubs in Delhi, Kota, and Hyderabad, creating intense word-of-mouth momentum."
