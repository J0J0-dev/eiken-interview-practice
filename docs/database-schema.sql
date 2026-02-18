-- PostgreSQL schema for Eiken Grade 2 Speaking Practice backend

CREATE TYPE user_role AS ENUM ('student', 'teacher', 'admin');
CREATE TYPE difficulty_level AS ENUM ('pre2_support', 'grade2_standard', 'grade2_challenging');
CREATE TYPE question_part AS ENUM ('A', 'B', 'C', 'D');

CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role user_role NOT NULL,
  display_name TEXT NOT NULL,
  school_name TEXT,
  grade_level TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE topics (
  id UUID PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL
);

CREATE TABLE materials (
  id UUID PRIMARY KEY,
  created_by UUID NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  reading_passage TEXT NOT NULL,
  vocabulary_preview JSONB NOT NULL,
  supporting_image_url TEXT,
  supporting_chart_url TEXT,
  topic_id UUID NOT NULL REFERENCES topics(id),
  difficulty difficulty_level NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  generation_prompt TEXT,
  generation_model TEXT,
  source TEXT NOT NULL DEFAULT 'teacher_or_ai',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE material_questions (
  id UUID PRIMARY KEY,
  material_id UUID NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  part question_part NOT NULL,
  question_text TEXT NOT NULL,
  expected_duration_seconds INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE scenario_cards (
  id UUID PRIMARY KEY,
  material_id UUID NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  scenario_title TEXT NOT NULL,
  starting_sentence TEXT NOT NULL,
  timeline JSONB NOT NULL,
  image_prompt TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE practice_sessions (
  id UUID PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES users(id),
  material_id UUID NOT NULL REFERENCES materials(id),
  started_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  recommended_difficulty difficulty_level,
  status TEXT NOT NULL DEFAULT 'in_progress'
);

CREATE TABLE responses (
  id UUID PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES practice_sessions(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES material_questions(id),
  audio_storage_key_encrypted TEXT NOT NULL,
  audio_duration_seconds INT,
  transcript TEXT,
  stt_model TEXT,
  response_seconds INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE evaluations (
  id UUID PRIMARY KEY,
  response_id UUID NOT NULL REFERENCES responses(id) ON DELETE CASCADE,
  pronunciation NUMERIC(2,1) NOT NULL,
  fluency NUMERIC(2,1) NOT NULL,
  grammar_accuracy NUMERIC(2,1) NOT NULL,
  vocabulary_range NUMERIC(2,1) NOT NULL,
  task_completion NUMERIC(2,1) NOT NULL,
  overall_score NUMERIC(2,1) GENERATED ALWAYS AS (
    ROUND(((pronunciation + fluency + grammar_accuracy + vocabulary_range + task_completion) / 5.0)::numeric, 1)
  ) STORED,
  strength_sentence TEXT NOT NULL,
  improvement_sentence TEXT NOT NULL,
  suggested_model_response TEXT NOT NULL,
  rubric_weights JSONB,
  evaluated_by TEXT NOT NULL DEFAULT 'ai',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE difficulty_recommendations (
  id UUID PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES users(id),
  average_score NUMERIC(3,2) NOT NULL,
  recommended_difficulty difficulty_level NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ai_jobs (
  id UUID PRIMARY KEY,
  job_type TEXT NOT NULL, -- generation | transcription | scoring | feedback
  payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  attempts INT NOT NULL DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_materials_topic_difficulty ON materials(topic_id, difficulty);
CREATE INDEX idx_sessions_student_started ON practice_sessions(student_id, started_at DESC);
CREATE INDEX idx_responses_session ON responses(session_id);
CREATE INDEX idx_evaluations_response ON evaluations(response_id);
CREATE INDEX idx_ai_jobs_status_type ON ai_jobs(status, job_type);
