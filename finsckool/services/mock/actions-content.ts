'use client';
// Demo data service actions for assessment content: configuration, uploaded documents and
// bulk question creation. Browser-side stand-ins for the production content APIs.
import type { Blueprint, Question, Settings, UploadedDocument } from '@/types';
import { mutate } from './store';
import { audit, type Actor } from './actions';

const nowIso = () => new Date().toISOString();

export type SecurityRules = Pick<Settings['proctoring'], 'requireWebcam' | 'requireMic' | 'requireFullscreen' | 'warnAfter' | 'flagAfter'>;

/**
 * Saves the assessment definition. Attempts already started keep the signed paper snapshot they
 * were issued, so nothing saved here changes a paper that is in progress or completed.
 */
export function saveAssessmentConfig(assessment: Settings['assessment'], blueprints: Blueprint[], actor: Actor, detail: string, security?: SecurityRules) {
  mutate((d) => {
    d.settings.assessment = assessment;
    d.blueprints = blueprints;
    if (security) d.settings.proctoring = { ...d.settings.proctoring, ...security };
    audit(d, actor, 'ASSESSMENT_CONFIG_UPDATED', 'assessments', undefined, detail);
  });
}

export function setAssessmentStatus(status: Settings['assessment']['status'], actor: Actor) {
  mutate((d) => {
    const a = d.settings.assessment;
    const from = a.status;
    a.status = status;
    if (status === 'PUBLISHED') a.publishedAt = nowIso();
    audit(d, actor, status === 'PUBLISHED' ? 'ASSESSMENT_PUBLISHED' : status === 'ARCHIVED' ? 'ASSESSMENT_ARCHIVED' : 'ASSESSMENT_MOVED_TO_DRAFT', 'assessments', undefined, `${a.name}: ${from} to ${status}`);
  });
}

export function recordDocument(doc: UploadedDocument, actor: Actor) {
  mutate((d) => {
    d.documents.unshift(doc);
    audit(d, actor, 'DOCUMENT_UPLOADED', 'uploaded_documents', doc.id, `${doc.name} (${doc.status.toLowerCase()})`);
  });
}

export function updateDocument(id: string, patch: Partial<UploadedDocument>) {
  mutate((d) => { const doc = d.documents.find((x) => x.id === id); if (doc) Object.assign(doc, patch); });
}

export function deleteDocument(id: string, actor: Actor) {
  mutate((d) => {
    const doc = d.documents.find((x) => x.id === id); if (!doc) return;
    d.documents = d.documents.filter((x) => x.id !== id);
    audit(d, actor, 'DOCUMENT_DELETED', 'uploaded_documents', id, doc.name);
  });
}

/**
 * Adds reviewed drafts or imported rows to the bank in one transaction.
 * Whatever the caller passes, nothing is ever published from here and anything that is not
 * APPROVED stays unpublished: publishing is a separate explicit action in the question bank.
 */
export function addQuestions(questions: Question[], actor: Actor, action: 'QUESTIONS_AI_ADDED' | 'QUESTIONS_IMPORTED', detail: string) {
  mutate((d) => {
    const have = new Set(d.questions.map((q) => q.id));
    const at = nowIso();
    const fresh = questions.filter((q) => !have.has(q.id)).map((q) => ({
      ...q, version: 1, published: false, createdAt: at, updatedAt: at,
      history: [{ version: 1, at, by: actor.name, change: q.source === 'AI' ? `Generated from ${q.sourceDoc ?? 'document'} and ${q.reviewStatus === 'APPROVED' ? 'approved' : 'saved for review'}` : 'Imported from file' }],
    }));
    d.questions = [...fresh, ...d.questions];
    audit(d, actor, action, 'questions', undefined, detail);
  });
}
