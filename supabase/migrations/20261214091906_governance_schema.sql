/*
# MITRA-TRACE governance: consent, devices, emergency, evidence, knowledge, analytics, audit

1. Purpose (plain English)
   Creates the governance and coordination stores required by the MITRA-TRACE specification:
   per-purpose consent grants, connected-device inventory (CAMCA), trusted contacts and
   emergency events (MAER), the SREE evidence repository, the Psychological Knowledge Library,
   MITRA-MSE assessment-education records, privacy-protected maker analytics events and the
   security audit log. All user-owned tables are isolated per user via row level security.

2. New tables
   - consent_grants      purpose-scoped consent (purpose, data type, scope, expiry, revocation)
   - devices             CAMCA device inventory with truthful connection states
   - device_events       CAMCA message/status log with correlation ids
   - trusted_contacts    MAER verified emergency contacts
   - emergency_events    MAER SOS events with the full truthful status machine
   - evidence_records    SREE evidence repository with full provenance metadata
   - knowledge_items     Psychological Knowledge Library with governance metadata
   - mse_records         MITRA-MSE documentation drafts with provenance-separated fields
   - analytics_events    minimised, non-sensitive usage events for aggregate analytics
   - audit_events        security/permission audit log (no private content)
   - study_enrolments    research evaluation: pseudonymous enrolment + withdrawal
   - study_responses     before-and-after evaluation responses
   - support_evaluations TRACE-P support-strategy outcome records

3. Modified tables
   - none (additive migration)

4. Security changes
   - RLS enabled on all new user-owned tables with owner-scoped authenticated policies.
   - analytics_events: users can insert/read own events but the maker console reads only
     aggregates via future server-side functions; no raw cross-user access.
   - audit_events: insert + select own only; no updates or deletes (append-only).
   - knowledge_items is shared reference content: readable by all authenticated users,
     writable only via future server-side review workflow (no client writes).
   - Grants limited to the privileges the app uses.

5. Important notes
   - MAER emergency_events use a nine-value truthful status machine; no fabricated delivery.
   - devices carry explicit compatibility + supported-data-type lists; unsupported = truthful.
*/

-- Consent management (per-purpose, revocable)
CREATE TABLE IF NOT EXISTS consent_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  purpose text NOT NULL CHECK (purpose IN ('conversation_saving','long_term_memory','diary','trace_p','microphone','camera','device_data','research','analytics')),
  data_type text NOT NULL,
  scope text NOT NULL DEFAULT 'minimal',
  device_id uuid,
  recipient text NOT NULL DEFAULT 'this_app',
  granted boolean NOT NULL DEFAULT false,
  granted_at timestamptz,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS consent_user_purpose_idx ON consent_grants (user_id, purpose);

-- CAMCA device inventory
CREATE TABLE IF NOT EXISTS devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  device_name text NOT NULL,
  device_type text NOT NULL CHECK (device_type IN ('watch','phone','tablet','bp_monitor','speaker','other')),
  model text,
  protocol text,
  connection_state text NOT NULL DEFAULT 'available' CHECK (connection_state IN ('available','pairing_requested','connected','disconnected','permission_denied','unsupported','failed')),
  supported_data_types text[] NOT NULL DEFAULT '{}',
  compatibility_status text NOT NULL DEFAULT 'unverified' CHECK (compatibility_status IN ('verified','unverified','unsupported')),
  last_connected_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- CAMCA device event log
CREATE TABLE IF NOT EXISTS device_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  device_id uuid REFERENCES devices(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  purpose text,
  permission_scope text,
  correlation_id uuid,
  status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- MAER trusted contacts
CREATE TABLE IF NOT EXISTS trusted_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_name text NOT NULL,
  contact_channel text NOT NULL,
  category text NOT NULL DEFAULT 'personal' CHECK (category IN ('personal','professional','medical')),
  verified_at timestamptz,
  verification_method text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- MAER emergency events (truthful status machine)
CREATE TABLE IF NOT EXISTS emergency_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  mode text NOT NULL DEFAULT 'test' CHECK (mode IN ('test','real')),
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','confirmed','queued','sending','sent','delivery_confirmed','failed','cancelled','unknown')),
  status_history jsonb NOT NULL DEFAULT '[]',
  message_preview text,
  location_shared boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- SREE evidence repository
CREATE TABLE IF NOT EXISTS evidence_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  question text NOT NULL,
  title text NOT NULL,
  authors_or_issuer text,
  journal_or_publisher text,
  doi_or_url text,
  publication_date text,
  retrieval_date date NOT NULL DEFAULT CURRENT_DATE,
  evidence_type text NOT NULL CHECK (evidence_type IN ('clinical_guideline','systematic_review','meta_analysis','randomised_trial','observational_study','qualitative_study','consensus_statement','educational_reference')),
  population text,
  methods text,
  outcomes_summary text,
  uncertainty text,
  limitations text,
  contradictions text,
  conflicts_of_interest text,
  review_owner text,
  review_state text NOT NULL DEFAULT 'not_reviewed' CHECK (review_state IN ('not_reviewed','reviewed','flagged')),
  review_date date,
  version_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS evidence_user_idx ON evidence_records (user_id, created_at DESC);

-- Psychological Knowledge Library (shared reference content; client read-only)
CREATE TABLE IF NOT EXISTS knowledge_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_identifier text UNIQUE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  intended_purpose text NOT NULL,
  intended_audience text NOT NULL DEFAULT 'general',
  age_applicability text NOT NULL DEFAULT 'adult',
  evidence_source text NOT NULL,
  evidence_level text NOT NULL,
  limitations text NOT NULL,
  safety_cautions text,
  jurisdiction text NOT NULL DEFAULT 'India',
  reviewer_role text,
  review_status text NOT NULL DEFAULT 'pending_review' CHECK (review_status IN ('pending_review','professionally_reviewed')),
  publication_date text,
  last_review_date text,
  content_version text NOT NULL DEFAULT '1.0',
  correction_history text[] NOT NULL DEFAULT '{}',
  category text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- MITRA-MSE education/documentation records (drafts; not diagnoses)
CREATE TABLE IF NOT EXISTS mse_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  record_kind text NOT NULL DEFAULT 'self_report_draft' CHECK (record_kind IN ('self_report_draft','appointment_preparation','clinician_authored_draft')),
  presenting_concern text,
  timeline text,
  duration_and_impact text,
  medical_history text,
  medication_history text,
  sleep_and_health_changes text,
  psychosocial_context text,
  appearance_behaviour text,
  psychomotor_activity text,
  speech text,
  mood_affect text,
  thought_process_content text,
  perception text,
  cognition text,
  insight_judgment text,
  provenance_note text NOT NULL DEFAULT 'Self-report draft prepared for discussion with a qualified professional. An MSE is not a diagnosis.',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Analytics events (minimised; aggregate-only for maker)
CREATE TABLE IF NOT EXISTS analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  event_name text NOT NULL,
  event_version text NOT NULL DEFAULT '1',
  feature text,
  app_version text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS analytics_event_name_idx ON analytics_events (event_name, created_at DESC);

-- Audit events (append-only)
CREATE TABLE IF NOT EXISTS audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  actor text NOT NULL,
  action text NOT NULL,
  object_class text NOT NULL,
  outcome text NOT NULL DEFAULT 'success',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Research evaluation: enrolment and responses
CREATE TABLE IF NOT EXISTS study_enrolments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  study_id text NOT NULL,
  pseudonymous_id text NOT NULL,
  consent_version text NOT NULL,
  status text NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled','withdrawn')),
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  withdrawn_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS study_enrolments_unique ON study_enrolments (user_id, study_id);

CREATE TABLE IF NOT EXISTS study_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  enrolment_id uuid NOT NULL REFERENCES study_enrolments(id) ON DELETE CASCADE,
  interval_label text NOT NULL CHECK (interval_label IN ('baseline','follow_up')),
  measure text NOT NULL,
  response_value text NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now()
);

-- TRACE-P support-strategy evaluation
CREATE TABLE IF NOT EXISTS support_evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  hypothesis_id uuid REFERENCES hypotheses(id) ON DELETE SET NULL,
  what_was_selected text NOT NULL,
  objective text,
  reported_result text CHECK (reported_result IN ('useful','neutral','unhelpful')),
  limitations_note text,
  follow_up_preference text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- RLS on all new tables
ALTER TABLE consent_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE trusted_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE mse_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_enrolments ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_evaluations ENABLE ROW LEVEL SECURITY;

-- Owner-scoped CRUD: consent, devices, contacts, emergency, evidence, mse
DROP POLICY IF EXISTS "consent_select_own" ON consent_grants;
CREATE POLICY "consent_select_own" ON consent_grants FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "consent_insert_own" ON consent_grants;
CREATE POLICY "consent_insert_own" ON consent_grants FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "consent_update_own" ON consent_grants;
CREATE POLICY "consent_update_own" ON consent_grants FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "consent_delete_own" ON consent_grants;
CREATE POLICY "consent_delete_own" ON consent_grants FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "devices_select_own" ON devices;
CREATE POLICY "devices_select_own" ON devices FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "devices_insert_own" ON devices;
CREATE POLICY "devices_insert_own" ON devices FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "devices_update_own" ON devices;
CREATE POLICY "devices_update_own" ON devices FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "devices_delete_own" ON devices;
CREATE POLICY "devices_delete_own" ON devices FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "device_events_select_own" ON device_events;
CREATE POLICY "device_events_select_own" ON device_events FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "device_events_insert_own" ON device_events;
CREATE POLICY "device_events_insert_own" ON device_events FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "contacts_select_own" ON trusted_contacts;
CREATE POLICY "contacts_select_own" ON trusted_contacts FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "contacts_insert_own" ON trusted_contacts;
CREATE POLICY "contacts_insert_own" ON trusted_contacts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "contacts_update_own" ON trusted_contacts;
CREATE POLICY "contacts_update_own" ON trusted_contacts FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "contacts_delete_own" ON trusted_contacts;
CREATE POLICY "contacts_delete_own" ON trusted_contacts FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "emergency_select_own" ON emergency_events;
CREATE POLICY "emergency_select_own" ON emergency_events FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "emergency_insert_own" ON emergency_events;
CREATE POLICY "emergency_insert_own" ON emergency_events FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "emergency_update_own" ON emergency_events;
CREATE POLICY "emergency_update_own" ON emergency_events FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "evidence_select_own" ON evidence_records;
CREATE POLICY "evidence_select_own" ON evidence_records FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "evidence_insert_own" ON evidence_records;
CREATE POLICY "evidence_insert_own" ON evidence_records FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "evidence_update_own" ON evidence_records;
CREATE POLICY "evidence_update_own" ON evidence_records FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "evidence_delete_own" ON evidence_records;
CREATE POLICY "evidence_delete_own" ON evidence_records FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "mse_select_own" ON mse_records;
CREATE POLICY "mse_select_own" ON mse_records FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "mse_insert_own" ON mse_records;
CREATE POLICY "mse_insert_own" ON mse_records FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "mse_update_own" ON mse_records;
CREATE POLICY "mse_update_own" ON mse_records FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "mse_delete_own" ON mse_records;
CREATE POLICY "mse_delete_own" ON mse_records FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "analytics_select_own" ON analytics_events;
CREATE POLICY "analytics_select_own" ON analytics_events FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "analytics_insert_own" ON analytics_events;
CREATE POLICY "analytics_insert_own" ON analytics_events FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "audit_select_own" ON audit_events;
CREATE POLICY "audit_select_own" ON audit_events FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "audit_insert_own" ON audit_events;
CREATE POLICY "audit_insert_own" ON audit_events FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "study_enrol_select_own" ON study_enrolments;
CREATE POLICY "study_enrol_select_own" ON study_enrolments FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "study_enrol_insert_own" ON study_enrolments;
CREATE POLICY "study_enrol_insert_own" ON study_enrolments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "study_enrol_update_own" ON study_enrolments;
CREATE POLICY "study_enrol_update_own" ON study_enrolments FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "study_resp_select_own" ON study_responses;
CREATE POLICY "study_resp_select_own" ON study_responses FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "study_resp_insert_own" ON study_responses;
CREATE POLICY "study_resp_insert_own" ON study_responses FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "support_eval_select_own" ON support_evaluations;
CREATE POLICY "support_eval_select_own" ON support_evaluations FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "support_eval_insert_own" ON support_evaluations;
CREATE POLICY "support_eval_insert_own" ON support_evaluations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "support_eval_update_own" ON support_evaluations;
CREATE POLICY "support_eval_update_own" ON support_evaluations FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Knowledge library: readable by authenticated users, no client writes
DROP POLICY IF EXISTS "knowledge_read_all" ON knowledge_items;
CREATE POLICY "knowledge_read_all" ON knowledge_items FOR SELECT TO authenticated USING (true);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON consent_grants, devices, trusted_contacts, emergency_events,
  evidence_records, mse_records, support_evaluations, study_enrolments, study_responses TO authenticated;
GRANT SELECT, INSERT ON device_events, analytics_events, audit_events TO authenticated;
GRANT SELECT ON knowledge_items TO authenticated;