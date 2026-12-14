/*
# MITRA-TRACE foundation: profiles, preferences and personal-record domains

1. Purpose (plain English)
   Creates the core data stores for the CulturaMind application (MITRA-TRACE app-only release):
   one profile row per user account, plus separate, owner-scoped stores for conversation
   history, long-term memory, wellbeing diary, TRACE-P observations, PHL hypotheses,
   biopsychosocial records, learning goals, practice sessions and reminders. Every table is
   isolated per user: with row level security, a signed-in user can only see and change their
   own rows.

2. New tables
   - profiles              user profile + language/cultural + accessibility + AI-disclosure ack
   - conversations         one row per conversation (title, archive, save preference)
   - messages              individual user/assistant turns within a conversation
   - long_term_memories    user-approved continuity facts (source + date, reviewable)
   - wellbeing_diary       voluntary diary entries (user-created only)
   - observations          TRACE-P observations (source-labelled)
   - hypotheses            PHL hypothesis records with review state
   - hypothesis_revisions  dated revision log for hypotheses
   - biopsychosocial       biopsychosocial workspace records (dimension + provenance)
   - learning_goals        adaptive learning goals
   - practice_sessions     social-confidence / communication practice sessions
   - reminders             reminders and goals

3. Modified tables
   - none (initial foundation migration)

4. Security changes
   - RLS enabled on every table; owner-scoped policies for authenticated users only.
   - user_id columns default to auth.uid() so client inserts need not pass user_id.
   - Grants limited to the authenticated role with only the privileges the app uses.
   - No anon policies: the app requires sign-in (Part 6 of the master prompt).

5. Important notes
   - No top-level transaction control (wrapped by tooling).
   - All ids are uuid defaults; nothing seeded.
   - Deleting a user cascades all personal records (account deletion support).
*/

-- profiles (1:1 with auth user)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  preferred_language text NOT NULL DEFAULT 'en',
  regional_expressions boolean NOT NULL DEFAULT false,
  communication_style text NOT NULL DEFAULT 'friendly' CHECK (communication_style IN ('formal','friendly','concise','detailed')),
  accent_preference text,
  code_switching boolean NOT NULL DEFAULT true,
  text_scale text NOT NULL DEFAULT 'normal' CHECK (text_scale IN ('normal','large','xlarge')),
  high_contrast boolean NOT NULL DEFAULT false,
  reduced_motion boolean NOT NULL DEFAULT false,
  captions_enabled boolean NOT NULL DEFAULT true,
  ai_disclosure_acknowledged boolean NOT NULL DEFAULT false,
  conversation_saving_enabled boolean NOT NULL DEFAULT true,
  long_term_memory_enabled boolean NOT NULL DEFAULT true,
  timezone text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS profiles_user_id_key ON profiles (user_id);

-- conversations
CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'New conversation',
  character_id text NOT NULL DEFAULT 'mitra' CHECK (character_id IN ('mitra','mira','none')),
  archived boolean NOT NULL DEFAULT false,
  save_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS conversations_user_updated_idx ON conversations (user_id, updated_at DESC);

-- messages
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user','assistant','system')),
  content text NOT NULL,
  epistemic_category text CHECK (epistemic_category IN ('verified_fact','user_fact','inference','possibility','suggestion','recommendation','unknown')),
  language text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS messages_conversation_idx ON messages (conversation_id, created_at);

-- long-term memory (user-approved continuity facts only)
CREATE TABLE IF NOT EXISTS long_term_memories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  source text NOT NULL DEFAULT 'user_approved' CHECK (source IN ('user_approved','conversation_approved')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- wellbeing diary (voluntary, user-created only)
CREATE TABLE IF NOT EXISTS wellbeing_diary (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_text text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  user_context text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wellbeing_diary_user_idx ON wellbeing_diary (user_id, created_at DESC);

-- TRACE-P observations (source-labelled)
CREATE TABLE IF NOT EXISTS observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  source text NOT NULL DEFAULT 'user_report' CHECK (source IN ('user_report','diary_ref','device_measurement','clinician_authored')),
  source_ref uuid,
  context text,
  observed text NOT NULL,
  data_quality text,
  user_correction text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS observations_user_idx ON observations (user_id, created_at DESC);

-- PHL hypotheses
CREATE TABLE IF NOT EXISTS hypotheses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  observation_id uuid NOT NULL REFERENCES observations(id) ON DELETE CASCADE,
  candidate_explanation text NOT NULL,
  supporting_evidence text[] NOT NULL DEFAULT '{}',
  contradicting_evidence text[] NOT NULL DEFAULT '{}',
  alternative_explanations text[] NOT NULL DEFAULT '{}',
  missing_evidence text,
  uncertainty text NOT NULL DEFAULT 'uncertain',
  follow_up_question text,
  user_correction text,
  review_state text NOT NULL DEFAULT 'not_reviewed' CHECK (review_state IN ('not_reviewed','accepted_possibility','corrected','rejected','deferred','professional_reviewed')),
  outcome text CHECK (outcome IN ('useful','neutral','unhelpful')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS hypotheses_user_idx ON hypotheses (user_id, created_at DESC);

-- PHL revision history
CREATE TABLE IF NOT EXISTS hypothesis_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hypothesis_id uuid NOT NULL REFERENCES hypotheses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  change_note text NOT NULL,
  previous_state text,
  new_state text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- biopsychosocial workspace
CREATE TABLE IF NOT EXISTS biopsychosocial (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  dimension text NOT NULL CHECK (dimension IN ('biological','psychological','social','strengths')),
  content text NOT NULL,
  source text NOT NULL DEFAULT 'user_entered' CHECK (source IN ('user_entered','clinician_authored','imported_document','device_measurement')),
  author text,
  permission_basis text NOT NULL DEFAULT 'user_consent',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS biopsychosocial_user_dim_idx ON biopsychosocial (user_id, dimension);

-- adaptive learning goals
CREATE TABLE IF NOT EXISTS learning_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  topic text NOT NULL,
  difficulty text NOT NULL DEFAULT 'beginner' CHECK (difficulty IN ('beginner','intermediate','advanced')),
  pace text NOT NULL DEFAULT 'steady' CHECK (pace IN ('relaxed','steady','intensive')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','completed')),
  progress_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- social-confidence / communication practice sessions
CREATE TABLE IF NOT EXISTS practice_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  scenario text NOT NULL,
  objective text,
  reflection text,
  user_rating text CHECK (user_rating IN ('useful','neutral','unhelpful')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- reminders and goals
CREATE TABLE IF NOT EXISTS reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  notes text,
  due_at timestamptz,
  repeat_rule text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','done','paused')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reminders_user_due_idx ON reminders (user_id, due_at);

-- RLS on every table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE long_term_memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE wellbeing_diary ENABLE ROW LEVEL SECURITY;
ALTER TABLE observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE hypotheses ENABLE ROW LEVEL SECURITY;
ALTER TABLE hypothesis_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE biopsychosocial ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

-- Owner-scoped CRUD policies (4 verbs per table, authenticated only)
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "profiles_delete_own" ON profiles;
CREATE POLICY "profiles_delete_own" ON profiles FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "conversations_select_own" ON conversations;
CREATE POLICY "conversations_select_own" ON conversations FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "conversations_insert_own" ON conversations;
CREATE POLICY "conversations_insert_own" ON conversations FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "conversations_update_own" ON conversations;
CREATE POLICY "conversations_update_own" ON conversations FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "conversations_delete_own" ON conversations;
CREATE POLICY "conversations_delete_own" ON conversations FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "messages_select_own" ON messages;
CREATE POLICY "messages_select_own" ON messages FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "messages_insert_own" ON messages;
CREATE POLICY "messages_insert_own" ON messages FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "messages_update_own" ON messages;
CREATE POLICY "messages_update_own" ON messages FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "messages_delete_own" ON messages;
CREATE POLICY "messages_delete_own" ON messages FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "memories_select_own" ON long_term_memories;
CREATE POLICY "memories_select_own" ON long_term_memories FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "memories_insert_own" ON long_term_memories;
CREATE POLICY "memories_insert_own" ON long_term_memories FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "memories_update_own" ON long_term_memories;
CREATE POLICY "memories_update_own" ON long_term_memories FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "memories_delete_own" ON long_term_memories;
CREATE POLICY "memories_delete_own" ON long_term_memories FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "diary_select_own" ON wellbeing_diary;
CREATE POLICY "diary_select_own" ON wellbeing_diary FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "diary_insert_own" ON wellbeing_diary;
CREATE POLICY "diary_insert_own" ON wellbeing_diary FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "diary_update_own" ON wellbeing_diary;
CREATE POLICY "diary_update_own" ON wellbeing_diary FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "diary_delete_own" ON wellbeing_diary;
CREATE POLICY "diary_delete_own" ON wellbeing_diary FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "observations_select_own" ON observations;
CREATE POLICY "observations_select_own" ON observations FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "observations_insert_own" ON observations;
CREATE POLICY "observations_insert_own" ON observations FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "observations_update_own" ON observations;
CREATE POLICY "observations_update_own" ON observations FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "observations_delete_own" ON observations;
CREATE POLICY "observations_delete_own" ON observations FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "hypotheses_select_own" ON hypotheses;
CREATE POLICY "hypotheses_select_own" ON hypotheses FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "hypotheses_insert_own" ON hypotheses;
CREATE POLICY "hypotheses_insert_own" ON hypotheses FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "hypotheses_update_own" ON hypotheses;
CREATE POLICY "hypotheses_update_own" ON hypotheses FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "hypotheses_delete_own" ON hypotheses;
CREATE POLICY "hypotheses_delete_own" ON hypotheses FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "hypothesis_revisions_select_own" ON hypothesis_revisions;
CREATE POLICY "hypothesis_revisions_select_own" ON hypothesis_revisions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "hypothesis_revisions_insert_own" ON hypothesis_revisions;
CREATE POLICY "hypothesis_revisions_insert_own" ON hypothesis_revisions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "biopsychosocial_select_own" ON biopsychosocial;
CREATE POLICY "biopsychosocial_select_own" ON biopsychosocial FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "biopsychosocial_insert_own" ON biopsychosocial;
CREATE POLICY "biopsychosocial_insert_own" ON biopsychosocial FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "biopsychosocial_update_own" ON biopsychosocial;
CREATE POLICY "biopsychosocial_update_own" ON biopsychosocial FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "biopsychosocial_delete_own" ON biopsychosocial;
CREATE POLICY "biopsychosocial_delete_own" ON biopsychosocial FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "learning_goals_select_own" ON learning_goals;
CREATE POLICY "learning_goals_select_own" ON learning_goals FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "learning_goals_insert_own" ON learning_goals;
CREATE POLICY "learning_goals_insert_own" ON learning_goals FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "learning_goals_update_own" ON learning_goals;
CREATE POLICY "learning_goals_update_own" ON learning_goals FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "learning_goals_delete_own" ON learning_goals;
CREATE POLICY "learning_goals_delete_own" ON learning_goals FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "practice_sessions_select_own" ON practice_sessions;
CREATE POLICY "practice_sessions_select_own" ON practice_sessions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "practice_sessions_insert_own" ON practice_sessions;
CREATE POLICY "practice_sessions_insert_own" ON practice_sessions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "practice_sessions_update_own" ON practice_sessions;
CREATE POLICY "practice_sessions_update_own" ON practice_sessions FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "practice_sessions_delete_own" ON practice_sessions;
CREATE POLICY "practice_sessions_delete_own" ON practice_sessions FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "reminders_select_own" ON reminders;
CREATE POLICY "reminders_select_own" ON reminders FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "reminders_insert_own" ON reminders;
CREATE POLICY "reminders_insert_own" ON reminders FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "reminders_update_own" ON reminders;
CREATE POLICY "reminders_update_own" ON reminders FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "reminders_delete_own" ON reminders;
CREATE POLICY "reminders_delete_own" ON reminders FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Grants: authenticated only, privileges the app uses
GRANT SELECT, INSERT, UPDATE, DELETE ON profiles, conversations, messages, long_term_memories,
  wellbeing_diary, observations, hypotheses, biopsychosocial, learning_goals,
  practice_sessions, reminders TO authenticated;
GRANT SELECT, INSERT ON hypothesis_revisions TO authenticated;