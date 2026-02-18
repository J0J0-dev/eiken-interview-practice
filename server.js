import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { promptTemplates } from './src/promptTemplates.js';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '20mb' }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, 'public')));

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const inMemoryJobs = new Map();

function requireRole(...roles) {
  return (req, res, next) => {
    const role = req.header('x-role') || 'student';
    if (!roles.includes(role)) {
      return res.status(403).json({ error: 'Forbidden for current role' });
    }
    next();
  };
}

function applyTemplate(template, input) {
  return template.replace(/{{(\w+)}}/g, (_, key) => input[key] ?? '');
}

async function generateStructuredText(template, input) {
  const prompt = applyTemplate(template, input);

  if (!openai) {
    return {
      mode: 'mock',
      prompt,
      content: {
        message: 'OPENAI_API_KEY not configured. Returning mock payload.',
      },
    };
  }

  const completion = await openai.responses.create({
    model: 'gpt-4o-mini',
    input: prompt,
    temperature: 0.5,
  });

  return {
    mode: 'openai',
    prompt,
    content: completion.output_text,
    usage: completion.usage,
  };
}

app.get('/health', (_, res) => {
  res.json({ ok: true, service: 'eiken-backend-architecture' });
});

// Auth routes
app.post('/auth/register', (req, res) => {
  res.status(201).json({
    userId: randomUUID(),
    token: 'mock-jwt-token',
    role: req.body.role || 'student',
  });
});

app.post('/auth/login', (req, res) => {
  res.json({ token: 'mock-jwt-token', role: 'student' });
});

// Content generation routes (OpenAI-backed)
app.post('/gen/reading', async (req, res) => {
  const result = await generateStructuredText(promptTemplates.reading, req.body);
  res.json(result);
});

app.post('/gen/scenario-card', async (req, res) => {
  const result = await generateStructuredText(promptTemplates.scenarioCard, req.body);
  res.json(result);
});

app.post('/gen/questions', async (req, res) => {
  const result = await generateStructuredText(promptTemplates.questions, req.body);
  res.json(result);
});

app.post('/gen/model-answer', async (req, res) => {
  const result = await generateStructuredText(promptTemplates.modelAnswer, req.body);
  res.json(result);
});

// Practice routes
app.get('/materials/random', (req, res) => {
  res.json({
    materialId: randomUUID(),
    difficulty: req.query.difficulty || 'grade2_standard',
    topic: req.query.topic || 'daily_life',
    readingPassage: 'Tom joined a school clean-up event and learned why recycling is important.',
    vocabularyPreview: [
      { word: 'recycle', meaningJa: 'リサイクルする' },
      { word: 'event', meaningJa: '行事' },
      { word: 'important', meaningJa: '重要な' },
    ],
  });
});

app.post('/recording/upload', (req, res) => {
  res.status(202).json({
    responseId: randomUUID(),
    status: 'queued_for_transcription',
    encryptedAudioRef: 'encrypted://audio-key-placeholder',
  });
});

app.post('/ai/evaluate', (req, res) => {
  const jobId = randomUUID();
  inMemoryJobs.set(jobId, { type: 'evaluation', responseId: req.body.responseId, status: 'queued' });
  res.status(202).json({ jobId, status: 'queued' });
});

app.get('/results/history', (_req, res) => {
  res.json({
    items: [
      {
        sessionId: randomUUID(),
        overall: 2.6,
        recommendedDifficulty: 'grade2_standard',
        createdAt: new Date().toISOString(),
      },
    ],
  });
});

// Teacher routes
app.post('/materials/create', requireRole('teacher', 'admin'), (req, res) => {
  res.status(201).json({ materialId: randomUUID(), status: 'created', ...req.body });
});

app.get('/student/progress', requireRole('teacher', 'admin'), (_req, res) => {
  res.json({
    averageScore: 2.3,
    weakSkills: ['fluency', 'vocabulary_range'],
    topicPerformance: { environment: 2.1, education: 2.6, technology: 2.0 },
    retryFrequency: 1.8,
    nextDifficulty: 'grade2_standard',
  });
});

app.get('/class/analytics', requireRole('teacher', 'admin'), (_req, res) => {
  res.json({
    classAverage: 2.5,
    scoreTrends: [
      { date: '2026-02-01', avg: 2.2 },
      { date: '2026-02-08', avg: 2.4 },
      { date: '2026-02-15', avg: 2.5 },
    ],
  });
});

// AI internal routes
app.post('/ai/transcribe', (_req, res) => {
  res.json({ transcript: 'This is a mock transcript from uploaded audio.' });
});

app.post('/ai/score-speaking', (_req, res) => {
  res.json({
    pronunciation: 2.5,
    fluency: 2.0,
    grammarAccuracy: 2.5,
    vocabularyRange: 2.0,
    taskCompletion: 3.0,
  });
});

app.post('/ai/generate-feedback', (_req, res) => {
  res.json({
    strength: 'You gave a clear opinion.',
    improve: 'Add one more supporting detail after your first reason.',
    modelSuggestion: 'I think students should volunteer because it helps our town. Also, we can learn teamwork.',
  });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
