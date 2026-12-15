import { supabase } from './supabase';
import type {
  Profile, Conversation, Message, LongTermMemory, DiaryEntry, Observation, Hypothesis,
  HypothesisRevision, BiopsychosocialRecord, LearningGoal, PracticeSession, Reminder,
  ConsentGrant, Device, DeviceEvent, TrustedContact, EmergencyEvent, EvidenceRecord,
  KnowledgeItem, MseRecord, AnalyticsEvent, AuditEvent, StudyEnrolment, StudyResponse,
  SupportEvaluation,
} from './types';

export type { Profile };

async function requireUser(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error('Not signed in');
  return data.user.id;
}

function handle<T>(error: { message: string } | null, data: T): T {
  if (error) throw new Error(error.message);
  return data;
}

// ---------- profile ----------
export async function getOrCreateProfile(): Promise<Profile> {
  const userId = await requireUser();
  const { data: existing } = await supabase
    .from('profiles').select('*').eq('user_id', userId).maybeSingle();
  if (existing) return existing as Profile;
  const { data, error } = await supabase
    .from('profiles').insert({}).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Profile creation failed');
  return data as Profile;
}

export async function updateProfile(patch: Partial<Profile>): Promise<Profile> {
  const userId = await requireUser();
  const { data, error } = await supabase
    .from('profiles').update(patch).eq('user_id', userId).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Profile update failed');
  return data as Profile;
}

// ---------- conversations & messages ----------
export async function listConversations(): Promise<Conversation[]> {
  const { data, error } = await supabase
    .from('conversations').select('*').order('updated_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as Conversation[];
}

export async function createConversation(title: string, characterId: string, saveEnabled = true): Promise<Conversation> {
  const { data, error } = await supabase
    .from('conversations').insert({ title, character_id: characterId, save_enabled: saveEnabled }).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Conversation creation failed');
  return data as Conversation;
}

export async function updateConversation(id: string, patch: Partial<Conversation>): Promise<void> {
  const { error } = await supabase.from('conversations').update(patch).eq('id', id);
  handle(error, null);
}

export async function deleteConversation(id: string): Promise<void> {
  const { error } = await supabase.from('conversations').delete().eq('id', id);
  handle(error, null);
}

export async function listMessages(conversationId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages').select('*').eq('conversation_id', conversationId).order('created_at');
  handle(error, data);
  return (data ?? []) as Message[];
}

export async function addMessage(m: {
  conversation_id: string; role: Message['role']; content: string;
  epistemic_category?: Message['epistemic_category']; language?: string;
}): Promise<Message | null> {
  // Returns null when conversation saving is disabled (consent-enforced, not an error).
  const { data: conv } = await supabase
    .from('conversations').select('save_enabled').eq('id', m.conversation_id).maybeSingle();
  if (conv && (conv as { save_enabled: boolean }).save_enabled === false) return null;
  const { data, error } = await supabase.from('messages').insert(m).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Message insert failed');
  return data as Message;
}

// ---------- long-term memory ----------
export async function listMemories(): Promise<LongTermMemory[]> {
  const { data, error } = await supabase
    .from('long_term_memories').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as LongTermMemory[];
}

export async function addMemory(content: string, source: LongTermMemory['source']): Promise<LongTermMemory> {
  const { data, error } = await supabase
    .from('long_term_memories').insert({ content, source }).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Memory insert failed');
  return data as LongTermMemory;
}

export async function deleteMemory(id: string): Promise<void> {
  const { error } = await supabase.from('long_term_memories').delete().eq('id', id);
  handle(error, null);
}

// ---------- wellbeing diary ----------
export async function listDiaryEntries(): Promise<DiaryEntry[]> {
  const { data, error } = await supabase
    .from('wellbeing_diary').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as DiaryEntry[];
}

export async function addDiaryEntry(entry_text: string, tags: string[], user_context: string | null): Promise<DiaryEntry> {
  const { data, error } = await supabase
    .from('wellbeing_diary').insert({ entry_text, tags, user_context }).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Diary insert failed');
  return data as DiaryEntry;
}

export async function updateDiaryEntry(id: string, patch: Partial<DiaryEntry>): Promise<void> {
  const { error } = await supabase.from('wellbeing_diary').update(patch).eq('id', id);
  handle(error, null);
}

export async function deleteDiaryEntry(id: string): Promise<void> {
  const { error } = await supabase.from('wellbeing_diary').delete().eq('id', id);
  handle(error, null);
}

// ---------- observations ----------
export async function listObservations(): Promise<Observation[]> {
  const { data, error } = await supabase
    .from('observations').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as Observation[];
}

export async function addObservation(o: {
  observed: string; source?: Observation['source']; context?: string;
}): Promise<Observation> {
  const { data, error } = await supabase.from('observations').insert(o).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Observation insert failed');
  return data as Observation;
}

export async function updateObservation(id: string, patch: Partial<Observation>): Promise<void> {
  const { error } = await supabase.from('observations').update(patch).eq('id', id);
  handle(error, null);
}

export async function deleteObservation(id: string): Promise<void> {
  const { error } = await supabase.from('observations').delete().eq('id', id);
  handle(error, null);
}

// ---------- hypotheses (PHL) ----------
export async function listHypotheses(): Promise<Hypothesis[]> {
  const { data, error } = await supabase
    .from('hypotheses').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as Hypothesis[];
}

export async function addHypothesis(h: {
  observation_id: string; candidate_explanation: string;
  supporting_evidence?: string[]; contradicting_evidence?: string[];
  alternative_explanations?: string[]; missing_evidence?: string;
  uncertainty?: string; follow_up_question?: string;
}): Promise<Hypothesis> {
  const { data, error } = await supabase.from('hypotheses').insert(h).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Hypothesis insert failed');
  return data as Hypothesis;
}

export async function updateHypothesis(
  id: string,
  patch: Partial<Hypothesis>,
  revision: { change_note: string; previous_state: string | null; new_state: string | null },
): Promise<void> {
  const { error: updErr } = await supabase.from('hypotheses').update(patch).eq('id', id);
  handle(updErr, null);
  const { error: revErr } = await supabase.from('hypothesis_revisions').insert({
    hypothesis_id: id,
    change_note: revision.change_note,
    previous_state: revision.previous_state,
    new_state: revision.new_state,
  });
  handle(revErr, null);
}

export async function deleteHypothesis(id: string): Promise<void> {
  const { error } = await supabase.from('hypotheses').delete().eq('id', id);
  handle(error, null);
}

export async function listHypothesisRevisions(hypothesisId: string): Promise<HypothesisRevision[]> {
  const { data, error } = await supabase
    .from('hypothesis_revisions').select('*').eq('hypothesis_id', hypothesisId)
    .order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as HypothesisRevision[];
}

// ---------- biopsychosocial ----------
export async function listBiopsychosocial(): Promise<BiopsychosocialRecord[]> {
  const { data, error } = await supabase
    .from('biopsychosocial').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as BiopsychosocialRecord[];
}

export async function addBiopsychosocial(r: {
  dimension: BiopsychosocialRecord['dimension']; content: string;
  source?: BiopsychosocialRecord['source']; author?: string;
}): Promise<BiopsychosocialRecord> {
  const { data, error } = await supabase.from('biopsychosocial').insert(r).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Biopsychosocial insert failed');
  return data as BiopsychosocialRecord;
}

export async function deleteBiopsychosocial(id: string): Promise<void> {
  const { error } = await supabase.from('biopsychosocial').delete().eq('id', id);
  handle(error, null);
}

// ---------- learning goals ----------
export async function listLearningGoals(): Promise<LearningGoal[]> {
  const { data, error } = await supabase
    .from('learning_goals').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as LearningGoal[];
}

export async function addLearningGoal(g: {
  topic: string; difficulty?: LearningGoal['difficulty']; pace?: LearningGoal['pace'];
}): Promise<LearningGoal> {
  const { data, error } = await supabase.from('learning_goals').insert(g).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Learning goal insert failed');
  return data as LearningGoal;
}

export async function updateLearningGoal(id: string, patch: Partial<LearningGoal>): Promise<void> {
  const { error } = await supabase.from('learning_goals').update(patch).eq('id', id);
  handle(error, null);
}

export async function deleteLearningGoal(id: string): Promise<void> {
  const { error } = await supabase.from('learning_goals').delete().eq('id', id);
  handle(error, null);
}

// ---------- practice sessions ----------
export async function listPracticeSessions(): Promise<PracticeSession[]> {
  const { data, error } = await supabase
    .from('practice_sessions').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as PracticeSession[];
}

export async function addPracticeSession(p: {
  scenario: string; objective?: string; reflection?: string;
  user_rating?: PracticeSession['user_rating'];
}): Promise<PracticeSession> {
  const { data, error } = await supabase.from('practice_sessions').insert(p).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Practice session insert failed');
  return data as PracticeSession;
}

// ---------- reminders ----------
export async function listReminders(): Promise<Reminder[]> {
  const { data, error } = await supabase
    .from('reminders').select('*').order('due_at', { ascending: true, nullsFirst: false });
  handle(error, data);
  return (data ?? []) as Reminder[];
}

export async function addReminder(r: {
  title: string; notes?: string; due_at?: string; repeat_rule?: string;
}): Promise<Reminder> {
  const { data, error } = await supabase.from('reminders').insert(r).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Reminder insert failed');
  return data as Reminder;
}

export async function updateReminder(id: string, patch: Partial<Reminder>): Promise<void> {
  const { error } = await supabase.from('reminders').update(patch).eq('id', id);
  handle(error, null);
}

export async function deleteReminder(id: string): Promise<void> {
  const { error } = await supabase.from('reminders').delete().eq('id', id);
  handle(error, null);
}

// ---------- consent ----------
export async function listConsents(): Promise<ConsentGrant[]> {
  const { data, error } = await supabase
    .from('consent_grants').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as ConsentGrant[];
}

export async function upsertConsent(c: {
  purpose: ConsentGrant['purpose']; data_type: string; granted: boolean;
  scope?: string; device_id?: string | null; recipient?: string; expires_at?: string | null;
}): Promise<ConsentGrant> {
  const userId = await requireUser();
  const { data: existing } = await supabase
    .from('consent_grants').select('*').eq('user_id', userId).eq('purpose', c.purpose)
    .eq('data_type', c.data_type).maybeSingle();
  const payload = {
    ...c,
    granted_at: c.granted ? new Date().toISOString() : null,
    revoked_at: c.granted ? null : new Date().toISOString(),
  };
  if (existing) {
    const { data, error } = await supabase
      .from('consent_grants').update(payload).eq('id', (existing as ConsentGrant).id)
      .select('*').maybeSingle();
    handle(error, data);
    return data as ConsentGrant;
  }
  const { data, error } = await supabase
    .from('consent_grants').insert(payload).select('*').maybeSingle();
  handle(error, data);
  return data as ConsentGrant;
}

// ---------- devices (CAMCA) ----------
export async function listDevices(): Promise<Device[]> {
  const { data, error } = await supabase.from('devices').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as Device[];
}

export async function addDevice(d: {
  device_name: string; device_type: Device['device_type']; model?: string; protocol?: string;
  supported_data_types?: string[];
  compatibility_status?: Device['compatibility_status'];
}): Promise<Device> {
  const { data, error } = await supabase.from('devices').insert(d).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Device insert failed');
  return data as Device;
}

export async function updateDevice(id: string, patch: Partial<Device>): Promise<void> {
  const { error } = await supabase.from('devices').update(patch).eq('id', id);
  handle(error, null);
}

export async function deleteDevice(id: string): Promise<void> {
  const { error } = await supabase.from('devices').delete().eq('id', id);
  handle(error, null);
}

export async function addDeviceEvent(e: {
  device_id: string | null; event_type: string; purpose?: string;
  permission_scope?: string; correlation_id?: string; status: string;
}): Promise<DeviceEvent> {
  const { data, error } = await supabase.from('device_events').insert(e).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Device event insert failed');
  return data as DeviceEvent;
}

export async function listDeviceEvents(deviceId?: string): Promise<DeviceEvent[]> {
  let q = supabase.from('device_events').select('*').order('created_at', { ascending: false });
  if (deviceId) q = q.eq('device_id', deviceId);
  const { data, error } = await q;
  handle(error, data);
  return (data ?? []) as DeviceEvent[];
}

// ---------- MAER ----------
export async function listContacts(): Promise<TrustedContact[]> {
  const { data, error } = await supabase
    .from('trusted_contacts').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as TrustedContact[];
}

export async function addContact(c: {
  contact_name: string; contact_channel: string; category?: TrustedContact['category'];
}): Promise<TrustedContact> {
  const { data, error } = await supabase.from('trusted_contacts').insert(c).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Contact insert failed');
  return data as TrustedContact;
}

export async function updateContact(id: string, patch: Partial<TrustedContact>): Promise<void> {
  const { error } = await supabase.from('trusted_contacts').update(patch).eq('id', id);
  handle(error, null);
}

export async function deleteContact(id: string): Promise<void> {
  const { error } = await supabase.from('trusted_contacts').delete().eq('id', id);
  handle(error, null);
}

export async function listEmergencyEvents(): Promise<EmergencyEvent[]> {
  const { data, error } = await supabase
    .from('emergency_events').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as EmergencyEvent[];
}

export async function addEmergencyEvent(e: {
  mode: EmergencyEvent['mode']; message_preview?: string; location_shared?: boolean;
}): Promise<EmergencyEvent> {
  const { data, error } = await supabase
    .from('emergency_events')
    .insert({ ...e, status: 'requested', status_history: [{ status: 'requested', at: new Date().toISOString() }] })
    .select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Emergency event insert failed');
  return data as EmergencyEvent;
}

export async function updateEmergencyStatus(
  id: string, status: EmergencyEvent['status'],
): Promise<EmergencyEvent> {
  const { data: current } = await supabase
    .from('emergency_events').select('status_history').eq('id', id).maybeSingle();
  const history = ((current as EmergencyEvent | null)?.status_history ?? []) as { status: string; at: string }[];
  const { data, error } = await supabase
    .from('emergency_events')
    .update({ status, status_history: [...history, { status, at: new Date().toISOString() }] })
    .eq('id', id).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Emergency update failed');
  return data as EmergencyEvent;
}

// ---------- SREE evidence ----------
export async function listEvidence(): Promise<EvidenceRecord[]> {
  const { data, error } = await supabase
    .from('evidence_records').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as EvidenceRecord[];
}

export async function addEvidence(r: {
  question: string; title: string; evidence_type: EvidenceRecord['evidence_type'];
  authors_or_issuer?: string; journal_or_publisher?: string; doi_or_url?: string;
  publication_date?: string; population?: string; methods?: string; outcomes_summary?: string;
  uncertainty?: string; limitations?: string; contradictions?: string;
  conflicts_of_interest?: string; review_owner?: string;
}): Promise<EvidenceRecord> {
  const { data, error } = await supabase.from('evidence_records').insert(r).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Evidence insert failed');
  return data as EvidenceRecord;
}

export async function updateEvidence(id: string, patch: Partial<EvidenceRecord>): Promise<void> {
  const { error } = await supabase.from('evidence_records').update(patch).eq('id', id);
  handle(error, null);
}

export async function deleteEvidence(id: string): Promise<void> {
  const { error } = await supabase.from('evidence_records').delete().eq('id', id);
  handle(error, null);
}

// ---------- knowledge library ----------
export async function listKnowledgeItems(): Promise<KnowledgeItem[]> {
  const { data, error } = await supabase
    .from('knowledge_items').select('*').order('category').order('title');
  handle(error, data);
  return (data ?? []) as KnowledgeItem[];
}

// ---------- MSE records ----------
export async function listMseRecords(): Promise<MseRecord[]> {
  const { data, error } = await supabase
    .from('mse_records').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as MseRecord[];
}

export async function addMseRecord(r: Partial<MseRecord>): Promise<MseRecord> {
  const { data, error } = await supabase.from('mse_records').insert(r).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('MSE insert failed');
  return data as MseRecord;
}

export async function updateMseRecord(id: string, patch: Partial<MseRecord>): Promise<void> {
  const { error } = await supabase.from('mse_records').update(patch).eq('id', id);
  handle(error, null);
}

export async function deleteMseRecord(id: string): Promise<void> {
  const { error } = await supabase.from('mse_records').delete().eq('id', id);
  handle(error, null);
}

// ---------- analytics & audit ----------
export async function trackEvent(feature: string, eventName: string): Promise<void> {
  const { error } = await supabase
    .from('analytics_events').insert({ feature, event_name: eventName, app_version: '0.1.0' });
  if (error) {
    // Analytics must never break the user flow; failures are surfaced in console only.
    console.warn('analytics insert failed:', error.message);
  }
}

export async function trackAudit(action: string, objectClass: string, outcome = 'success'): Promise<void> {
  const { error } = await supabase
    .from('audit_events').insert({ actor: 'user', action, object_class: objectClass, outcome });
  if (error) console.warn('audit insert failed:', error.message);
}

// ---------- research evaluation ----------
export async function enrolInStudy(studyId: string, consentVersion: string): Promise<StudyEnrolment> {
  const pseudonymousId = crypto.randomUUID();
  const { data, error } = await supabase
    .from('study_enrolments')
    .insert({ study_id: studyId, pseudonymous_id: pseudonymousId, consent_version: consentVersion })
    .select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Study enrolment failed');
  return data as StudyEnrolment;
}

export async function listStudyEnrolments(): Promise<StudyEnrolment[]> {
  const { data, error } = await supabase
    .from('study_enrolments').select('*').order('enrolled_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as StudyEnrolment[];
}

export async function withdrawFromStudy(id: string): Promise<void> {
  const { error } = await supabase
    .from('study_enrolments')
    .update({ status: 'withdrawn', withdrawn_at: new Date().toISOString() }).eq('id', id);
  handle(error, null);
}

export async function addStudyResponse(r: {
  enrolment_id: string; interval_label: StudyResponse['interval_label'];
  measure: string; response_value: string;
}): Promise<StudyResponse> {
  const { data, error } = await supabase.from('study_responses').insert(r).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Study response insert failed');
  return data as StudyResponse;
}

// ---------- support-strategy evaluation ----------
export async function listSupportEvaluations(): Promise<SupportEvaluation[]> {
  const { data, error } = await supabase
    .from('support_evaluations').select('*').order('created_at', { ascending: false });
  handle(error, data);
  return (data ?? []) as SupportEvaluation[];
}

export async function addSupportEvaluation(s: {
  what_was_selected: string; objective?: string;
  reported_result?: SupportEvaluation['reported_result'];
  limitations_note?: string; follow_up_preference?: string;
  hypothesis_id?: string | null;
}): Promise<SupportEvaluation> {
  const { data, error } = await supabase.from('support_evaluations').insert(s).select('*').maybeSingle();
  handle(error, data);
  if (!data) throw new Error('Support evaluation insert failed');
  return data as SupportEvaluation;
}
