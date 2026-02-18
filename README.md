# EIKEN Grade 2 Speaking Practice Backend (Architecture Build)

This repository now provides a backend architecture starter for an EIKEN Grade 2 speaking practice web app with OpenAI-driven content generation.

## What's included

- Microservice-ready backend route structure in `server.js`
- OpenAI prompt templates for:
  - Reading generation
  - Scenario card generation
  - Question generation
  - Model answer generation
- Database schema draft in PostgreSQL SQL
- API specification with request/response examples
- System architecture + queue + storage design

## Run

```bash
npm install
npm start
```

Server starts on `http://localhost:3000`.

## Route groups

- Auth: `/auth/*`
- Practice: `/materials/*`, `/recording/*`, `/results/*`
- Teacher: `/student/*`, `/class/*`, `/materials/create`
- OpenAI generation: `/gen/*`
- AI evaluation: `/ai/*`

## Docs

- `docs/database-schema.sql`
- `docs/api-spec.md`
- `docs/system-architecture.md`
- `src/promptTemplates.js`

## Notes

- If `OPENAI_API_KEY` is not set, generation endpoints return mock payloads.
- This build focuses on architecture and interface contracts, making it easy to split services later.
