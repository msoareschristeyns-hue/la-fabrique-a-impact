import type { LinkedProof } from './linkedProofs';
import { hasInitialCadrage, noteCadrageSlug } from './noteCadrage';
import { firstDocumentByTheme } from './programDocumentGuides';
import { doneTasks, isCore, programSteps, skipKey, taskKey, type ProgramDocument, type ProgramProgress, type ProgramStep, type ProgramTheme } from './program';

export type ProgramEvidence = {
  progress: ProgramProgress;
  documents: Record<string, string>;
  proofDocuments?: Record<string, LinkedProof>;
  quizPasses?: Record<string, string>;
  cadrage?: { status: string; values: Record<string, string> };
};

export const programDocumentRecorded = 'Document terminé dans l’espace RSE lors de la validation';

export const validStepKey = (step: ProgramStep) => `etape-${step.id}-validee`;

export function programPosition(progress: ProgramProgress) {
  const firstOpen = programSteps.findIndex(step => !progress[validStepKey(step)]);
  const completed = firstOpen < 0 ? programSteps.length : firstOpen;
  return { completed, current: completed < programSteps.length ? programSteps[completed] : undefined, total: programSteps.length };
}

export const hasProgramDiagnostic = (diagnostic: unknown, priorities: unknown[]) => !!diagnostic && priorities.length === 3;

const firstTheme = programSteps[0].themes[0];
export const documentKey = (theme: ProgramTheme, doc: ProgramDocument) => `validation-document:${theme.id}:${doc.slug ?? doc.href ?? doc.title}`;

export function hasSavedCadrage(cadrage: ProgramEvidence['cadrage']) {
  return !!cadrage && (cadrage.status === 'completed' || hasInitialCadrage(cadrage.values));
}

export function progressWithCadrage(evidence: ProgramEvidence): ProgramProgress {
  const equivalent = firstTheme.documents.find(doc => doc.slug === noteCadrageSlug);
  if (!hasSavedCadrage(evidence.cadrage) && !(equivalent && programDocumentValidated(evidence, firstTheme, equivalent))) return evidence.progress;
  return { ...evidence.progress, [taskKey(firstTheme, 1)]: 'cadrage', [taskKey(firstTheme, 2)]: 'cadrage' };
}

export function firstProgramDocument(theme: ProgramTheme) {
  return theme.documents.find(doc => doc.title === firstDocumentByTheme[theme.id]) ?? theme.documents[0];
}

export function relevantProgramDocument(doc: ProgramDocument, employees: number | null) {
  return employees === 0 && doc.duty ? !!doc.essential : isCore(doc, employees);
}

export function canSkipProgramTheme(step: ProgramStep, theme: ProgramTheme, employees: number | null) {
  if (theme.id === 'reconnaissance' || (step.id === 4 && employees === 0)) return true;
  return !!step.pillar && !theme.documents.some(doc => relevantProgramDocument(doc, employees));
}

export function requiredProgramDocuments(theme: ProgramTheme, employees: number | null) {
  const first = firstProgramDocument(theme);
  return theme.documents.filter(doc => doc === first || relevantProgramDocument(doc, employees));
}

export function programDocumentValidated(evidence: ProgramEvidence, theme: ProgramTheme, doc: ProgramDocument) {
  const key = documentKey(theme, doc);
  return !!evidence.progress[key] || evidence.proofDocuments?.[key]?.status === 'validated' || (!!doc.slug && evidence.documents[doc.slug] === 'completed');
}

export function themeChecklist(step: ProgramStep, theme: ProgramTheme, evidence: ProgramEvidence, employees: number | null) {
  const skipped = !!evidence.progress[skipKey(theme)] && canSkipProgramTheme(step, theme, employees);
  const tasks = skipped ? 0 : theme.tasks.length - doneTasks(theme, progressWithCadrage(evidence));
  const docs = skipped ? [] : requiredProgramDocuments(theme, employees).filter(doc => !programDocumentValidated(evidence, theme, doc));
  const ready = tasks === 0 && docs.length === 0;
  const quizPassed = !!evidence.quizPasses?.[theme.id];
  return { tasks, docs, ready, quizPassed, done: ready && quizPassed, skipped };
}

export function stepChecklist(step: ProgramStep, evidence: ProgramEvidence, employees: number | null) {
  return step.themes.map(theme => ({ theme, ...themeChecklist(step, theme, evidence, employees) }));
}

export function firstIncompleteTheme(step: ProgramStep, evidence: ProgramEvidence, employees: number | null) {
  return stepChecklist(step, evidence, employees).find(item => !item.done)?.theme ?? step.themes[0];
}

export function canOpenProgramTheme(step: ProgramStep, theme: ProgramTheme, evidence: ProgramEvidence, employees: number | null) {
  const { completed, current } = programPosition(evidence.progress);
  if (!step.themes.includes(theme)) return false;
  if (step.id <= completed) return true;
  if (current?.id !== step.id) return false;
  const previous = step.themes.slice(0, step.themes.indexOf(theme));
  return previous.every(item => themeChecklist(step, item, evidence, employees).done);
}

export function activeCycleActionsPending(priorities: { id: string }[], actions: { priority_id: string; owner_name: string | null; due_date: string | null; status: string }[]) {
  return priorities.filter(priority => !actions.some(action => action.priority_id === priority.id && (
    action.status === 'done' || (!!action.owner_name?.trim() && !!action.due_date)
  )));
}

export function validateProgramStep(step: ProgramStep, current: ProgramEvidence, employees: number | null): ProgramProgress {
  if (programPosition(current.progress).current?.id !== step.id) {
    throw new Error('Validez d’abord l’étape en cours.');
  }
  const checklist = stepChecklist(step, current, employees);
  if (checklist.some(item => !item.done)) {
    throw new Error('Il reste des tâches, des documents ou des QCM à valider.');
  }
  const values = { ...current.progress, [validStepKey(step)]: new Date().toISOString() };
  for (const { theme, skipped } of checklist) {
    if (skipped) continue;
    for (const doc of requiredProgramDocuments(theme, employees)) {
      const key = documentKey(theme, doc);
      if (!values[key] && doc.slug && current.documents[doc.slug] === 'completed') {
        values[key] = programDocumentRecorded;
      }
    }
  }
  return values;
}
