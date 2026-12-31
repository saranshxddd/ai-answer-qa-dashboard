# AI Answer QA Dashboard

Saved on 31 December 2026 for Saransh to start later.

## Idea

Build a web dashboard for checking what AI assistants tell shoppers about online stores. The project connects Saransh's 2027 project and internship resolutions with his AI mystery-shopper QA work and his IV-semester subjects: Database Systems (DBS), Introduction to Artificial Intelligence (IAI), and Object Oriented Software Development Lab (OOSD Lab).

## Why this project

- It solves a real, specific problem instead of being another generic chatbot or to-do app.
- It can use real test evidence from Saransh's AI mystery-shopper validation.
- It demonstrates full-stack development: authentication, database design, file uploads, dashboards, charts, and report generation.
- It gives Saransh a distinctive project to explain in internship interviews.
- Project work can also support the AI mystery-shopper QA service if shops reply.

## MVP features

- User login
- Add and manage online stores
- Record a test with:
  - store
  - AI assistant
  - shopper question
  - assistant answer
  - screenshot evidence
  - correct/wrong verdict
  - error category
  - severity score
  - notes and source link
- Error categories such as wrong price, wrong stock, wrong sizing, delivery, returns, compatibility, and product recommendation
- Dashboard showing error rates by store, assistant, and category
- Search and filters for previous tests
- Clean PDF or shareable report for a store

## Suggested stack

- Next.js for the web application
- Supabase for authentication, PostgreSQL database, and screenshot storage
- Vercel for deployment

This keeps the project in one main language and can run on free tiers while Saransh is learning.

## Four-week build plan

Using the project blocks in Saransh's weekly plan: Thursday afternoon, Friday morning, and Saturday afternoon.

1. **Week 1:** Project setup, login, database schema, stores, and test-entry forms.
2. **Week 2:** Screenshot uploads, verdicts, error categories, and severity scoring.
3. **Week 3:** Dashboard, charts, search, and filters.
4. **Week 4:** PDF/shareable reports, polish, demo data, GitHub README, and a short demo video.

## Internship deliverables

- Live deployed link
- GitHub repository with a clear README
- Screenshots of the dashboard and report
- Short demo video
- One-paragraph explanation of the problem, solution, tech stack, and what Saransh learned

## Backup project ideas discussed

- **Mess Menu Optimizer:** Uses Probability and Optimization plus DBS to balance nutrition, cost, student preferences, and food waste. Strong college relevance, but needs mess data.
- **OS Scheduler Visualizer:** Visualizes FCFS, SJF, Round Robin, and priority scheduling with Gantt charts. Easiest to finish and supports OS/DAA, but is more common and weaker as an internship project.
