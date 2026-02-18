# Backend Architecture (Eiken Grade 2 Speaking Practice)

## 1) Microservice-ready design

- **API Gateway / BFF**: authentication middleware, RBAC, request validation.
- **Auth Service**: email/password, OAuth optional, JWT issuance, role checks.
- **Content Service**: teacher CMS + OpenAI generation endpoints for readings, scenario cards, questions, model answers.
- **Evaluation Service**: audio intake, STT, scoring, feedback generation.
- **Analytics Service**: score trends, weak skill detection, topic performance, retry frequency.
- **Queue Worker(s)**: async processing for generation and evaluation jobs.

## 2) Storage architecture

- **PostgreSQL**: users, materials, sessions, transcripts, scores, analytics-ready metadata.
- **Object storage (S3/GCS/Azure Blob)**: raw audio uploads.
- **Encrypted audio references**: only encrypted object key stored in DB (`audio_storage_key_encrypted`).
- **Optional cache (Redis)**: rate-limit counters, queue backend, hot analytics.

## 3) AI evaluation pipeline

1. `POST /recording/upload` uploads audio and creates response record.
2. API emits `transcription` job to queue.
3. Worker transcribes audio (`POST /ai/transcribe`) and stores transcript.
4. Worker emits `scoring` job (`POST /ai/score-speaking`).
5. Score engine produces 0-4 category scores.
6. Worker emits `feedback` job (`POST /ai/generate-feedback`).
7. Feedback + model suggestion stored in `evaluations`.
8. Analytics service updates trend aggregates.

## 4) Difficulty adaptation logic

- Avg score `< 2.0`: recommend `pre2_support`
- Avg score `>= 2.0 && < 3.0`: recommend `grade2_standard`
- Avg score `>= 3.0`: recommend `grade2_challenging`

## 5) Security controls

- JWT auth + role-based access control (student/teacher/admin)
- Password hashing (Argon2/Bcrypt)
- Rate limits on `/ai/*` and `/gen/*` endpoints
- Input validation and file-type checks on uploads
- Signed URLs for object storage (short TTL)

## 6) Queue design

- Queue topics:
  - `ai.generation`
  - `ai.transcription`
  - `ai.scoring`
  - `ai.feedback`
- Retries with dead-letter queue.
- Idempotency key per request to avoid duplicate scoring.
