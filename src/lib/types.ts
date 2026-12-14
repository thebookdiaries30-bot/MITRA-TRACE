export type CharacterId = 'mitra' | 'mira' | 'none';

export type ReviewState =
  | 'not_reviewed'
  | 'accepted_possibility'
  | 'corrected'
  | 'rejected'
  | 'deferred'
  | 'professional_reviewed';

export type OutcomeRating = 'useful' | 'neutral' | 'unhelpful';

export interface Profile {
  id: string;
  user_id: string;
  display_name: string | null;
  preferred_language: string;
  regional_expressions: boolean;
  communication_style: 'formal' | 'friendly' | 'concise' | 'detailed';
  accent_preference: string | null;
  code_switching: boolean;
  text_scale: 'normal' | 'large' | 'xlarge';
  high_contrast: boolean;
  reduced_motion: boolean;
  captions_enabled: boolean;
  ai_disclosure_acknowledged: boolean;
  conversation_saving_enabled: boolean;
  long_term_memory_enabled: boolean;
  character_id: 'mitra' | 'mira' | 'none';
  timezone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  character_id: CharacterId;
  archived: boolean;
  save_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  user_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  epistemic_category:
    | 'verified_fact'
    | 'user_fact'
    | 'inference'
    | 'possibility'
    | 'suggestion'
    | 'recommendation'
    | 'unknown'
    | null;
  language: string | null;
  created_at: string;
}

export interface LongTermMemory {
  id: string;
  user_id: string;
  content: string;
  source: 'user_approved' | 'conversation_approved';
  created_at: string;
}

export interface DiaryEntry {
  id: string;
  user_id: string;
  entry_text: string;
  tags: string[];
  user_context: string | null;
  created_at: string;
  updated_at: string;
}

export interface Observation {
  id: string;
  user_id: string;
  source: 'user_report' | 'diary_ref' | 'device_measurement' | 'clinician_authored';
  source_ref: string | null;
  context: string | null;
  observed: string;
  data_quality: string | null;
  user_correction: string | null;
  created_at: string;
}

export interface Hypothesis {
  id: string;
  user_id: string;
  observation_id: string;
  candidate_explanation: string;
  supporting_evidence: string[];
  contradicting_evidence: string[];
  alternative_explanations: string[];
  missing_evidence: string | null;
  uncertainty: string;
  follow_up_question: string | null;
  user_correction: string | null;
  review_state: ReviewState;
  outcome: OutcomeRating | null;
  created_at: string;
  updated_at: string;
}

export interface HypothesisRevision {
  id: string;
  hypothesis_id: string;
  user_id: string;
  change_note: string;
  previous_state: string | null;
  new_state: string | null;
  created_at: string;
}

export interface BiopsychosocialRecord {
  id: string;
  user_id: string;
  dimension: 'biological' | 'psychological' | 'social' | 'strengths';
  content: string;
  source: 'user_entered' | 'clinician_authored' | 'imported_document' | 'device_measurement';
  author: string | null;
  permission_basis: string;
  created_at: string;
  updated_at: string;
}

export interface LearningGoal {
  id: string;
  user_id: string;
  topic: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  pace: 'relaxed' | 'steady' | 'intensive';
  status: 'active' | 'paused' | 'completed';
  progress_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface PracticeSession {
  id: string;
  user_id: string;
  scenario: string;
  objective: string | null;
  reflection: string | null;
  user_rating: OutcomeRating | null;
  created_at: string;
}

export interface Reminder {
  id: string;
  user_id: string;
  title: string;
  notes: string | null;
  due_at: string | null;
  repeat_rule: string | null;
  status: 'open' | 'done' | 'paused';
  created_at: string;
}

export interface ConsentGrant {
  id: string;
  user_id: string;
  purpose:
    | 'conversation_saving'
    | 'long_term_memory'
    | 'diary'
    | 'trace_p'
    | 'microphone'
    | 'camera'
    | 'device_data'
    | 'research'
    | 'analytics';
  data_type: string;
  scope: string;
  device_id: string | null;
  recipient: string;
  granted: boolean;
  granted_at: string | null;
  expires_at: string | null;
  revoked_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Device {
  id: string;
  user_id: string;
  device_name: string;
  device_type: 'watch' | 'phone' | 'tablet' | 'bp_monitor' | 'speaker' | 'other';
  model: string | null;
  protocol: string | null;
  connection_state:
    | 'available'
    | 'pairing_requested'
    | 'connected'
    | 'disconnected'
    | 'permission_denied'
    | 'unsupported'
    | 'failed';
  supported_data_types: string[];
  compatibility_status: 'verified' | 'unverified' | 'unsupported';
  last_connected_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DeviceEvent {
  id: string;
  user_id: string;
  device_id: string | null;
  event_type: string;
  purpose: string | null;
  permission_scope: string | null;
  correlation_id: string | null;
  status: string;
  created_at: string;
}

export interface TrustedContact {
  id: string;
  user_id: string;
  contact_name: string;
  contact_channel: string;
  category: 'personal' | 'professional' | 'medical';
  verified_at: string | null;
  verification_method: string | null;
  created_at: string;
}

export interface EmergencyEvent {
  id: string;
  user_id: string;
  mode: 'test' | 'real';
  status:
    | 'requested'
    | 'confirmed'
    | 'queued'
    | 'sending'
    | 'sent'
    | 'delivery_confirmed'
    | 'failed'
    | 'cancelled'
    | 'unknown';
  status_history: { status: string; at: string }[];
  message_preview: string | null;
  location_shared: boolean;
  created_at: string;
  updated_at: string;
}

export interface EvidenceRecord {
  id: string;
  user_id: string;
  question: string;
  title: string;
  authors_or_issuer: string | null;
  journal_or_publisher: string | null;
  doi_or_url: string | null;
  publication_date: string | null;
  retrieval_date: string;
  evidence_type:
    | 'clinical_guideline'
    | 'systematic_review'
    | 'meta_analysis'
    | 'randomised_trial'
    | 'observational_study'
    | 'qualitative_study'
    | 'consensus_statement'
    | 'educational_reference';
  population: string | null;
  methods: string | null;
  outcomes_summary: string | null;
  uncertainty: string | null;
  limitations: string | null;
  contradictions: string | null;
  conflicts_of_interest: string | null;
  review_owner: string | null;
  review_state: 'not_reviewed' | 'reviewed' | 'flagged';
  review_date: string | null;
  version_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeItem {
  id: string;
  item_identifier: string;
  title: string;
  description: string;
  intended_purpose: string;
  intended_audience: string;
  age_applicability: string;
  evidence_source: string;
  evidence_level: string;
  limitations: string;
  safety_cautions: string | null;
  jurisdiction: string;
  reviewer_role: string | null;
  review_status: 'pending_review' | 'professionally_reviewed';
  publication_date: string | null;
  last_review_date: string | null;
  content_version: string;
  correction_history: string[];
  category: string;
  created_at: string;
}

export interface MseRecord {
  id: string;
  user_id: string;
  record_kind: 'self_report_draft' | 'appointment_preparation' | 'clinician_authored_draft';
  presenting_concern: string | null;
  timeline: string | null;
  duration_and_impact: string | null;
  medical_history: string | null;
  medication_history: string | null;
  sleep_and_health_changes: string | null;
  psychosocial_context: string | null;
  appearance_behaviour: string | null;
  psychomotor_activity: string | null;
  speech: string | null;
  mood_affect: string | null;
  thought_process_content: string | null;
  perception: string | null;
  cognition: string | null;
  insight_judgment: string | null;
  provenance_note: string;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsEvent {
  id: string;
  user_id: string;
  event_name: string;
  event_version: string;
  feature: string | null;
  app_version: string | null;
  created_at: string;
}

export interface AuditEvent {
  id: string;
  user_id: string;
  actor: string;
  action: string;
  object_class: string;
  outcome: string;
  created_at: string;
}

export interface StudyEnrolment {
  id: string;
  user_id: string;
  study_id: string;
  pseudonymous_id: string;
  consent_version: string;
  status: 'enrolled' | 'withdrawn';
  enrolled_at: string;
  withdrawn_at: string | null;
}

export interface StudyResponse {
  id: string;
  user_id: string;
  enrolment_id: string;
  interval_label: 'baseline' | 'follow_up';
  measure: string;
  response_value: string;
  submitted_at: string;
}

export interface SupportEvaluation {
  id: string;
  user_id: string;
  hypothesis_id: string | null;
  what_was_selected: string;
  objective: string | null;
  reported_result: OutcomeRating | null;
  limitations_note: string | null;
  follow_up_preference: string | null;
  created_at: string;
}
