# API Route Structure + Example JSON

## Auth

### POST /auth/register
Request
```json
{
  "email": "student@example.com",
  "password": "StrongPass!123",
  "displayName": "Yuki",
  "role": "student"
}
```
Response
```json
{
  "userId": "8de8d69f-0a6a-4568-a470-8ef55fca39f5",
  "token": "jwt-token",
  "role": "student"
}
```

### POST /auth/login
Request
```json
{
  "email": "student@example.com",
  "password": "StrongPass!123"
}
```
Response
```json
{
  "token": "jwt-token",
  "role": "student"
}
```

## Practice

### GET /materials/random?difficulty=grade2_standard&topic=environment
```json
{
  "materialId": "f4f470f4-9e26-4d0d-9f31-ce6de2de69f5",
  "difficulty": "grade2_standard",
  "topic": "environment",
  "readingPassage": "Tom's school started a recycling day...",
  "vocabularyPreview": [
    { "word": "recycle", "meaningJa": "リサイクルする" }
  ],
  "questions": [
    { "part": "B", "text": "According to the passage, why did Tom join the event?" },
    { "part": "D", "text": "Some people say students should volunteer every month. What do you think?" }
  ],
  "scenarioCard": {
    "scenarioTitle": "A Busy Volunteer Day",
    "startingSentence": "This is a story about Tom and his school event.",
    "timeline": [
      { "marker": "Later that day", "event": "Tom helped clean a park." },
      { "marker": "One week later", "event": "He invited his friend to join." },
      { "marker": "The next morning", "event": "They prepared recycling boxes." }
    ]
  }
}
```

### POST /recording/upload
```json
{
  "sessionId": "d3ec86fb-28ab-4440-8132-ced6dc2f1826",
  "questionId": "6d2368f7-c6e7-492e-8a43-e06f3880823b",
  "audioStorageKey": "encrypted://..."
}
```

### POST /ai/evaluate
```json
{
  "responseId": "0ecfe772-f2ca-4901-a5de-0f4adfca0217"
}
```
Response
```json
{
  "scores": {
    "pronunciation": 2.5,
    "fluency": 2.0,
    "grammarAccuracy": 2.5,
    "vocabularyRange": 2.0,
    "taskCompletion": 3.0
  },
  "feedback": {
    "strength": "You gave a clear opinion.",
    "improve": "Use longer sentences with because to explain your reason.",
    "modelSuggestion": "I think volunteering is good because students learn responsibility. Also, it helps the town stay clean."
  }
}
```

### GET /results/history
```json
{
  "items": [
    {
      "sessionId": "d3ec86fb-28ab-4440-8132-ced6dc2f1826",
      "overall": 2.4,
      "difficulty": "grade2_standard",
      "createdAt": "2026-02-18T09:00:00Z"
    }
  ]
}
```

## Teacher

### POST /materials/create
### GET /student/progress?studentId=...
### GET /class/analytics?classId=...

## GenAI Content

### POST /gen/reading
### POST /gen/scenario-card
### POST /gen/questions
### POST /gen/model-answer

## AI Evaluation Service

### POST /ai/transcribe
### POST /ai/score-speaking
### POST /ai/generate-feedback
