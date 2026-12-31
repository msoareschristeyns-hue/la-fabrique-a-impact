import { noteCadrageSlug } from './noteCadrage';
import { programSlug, programThemes, programTitle, type ProgramProgress } from './program';
import { programPosition, type ProgramEvidence } from './rseProgramFlow';
import { indexLinkedProofs } from './linkedProofs';
import { quizVersion } from './programQuiz';
import { supabase } from './supabase';

const documentSlugs = [...new Set(programThemes.flatMap(theme => theme.documents.flatMap(doc => doc.slug ? [doc.slug] : [])))];

type WorkspaceRow = { resource_slug: string; status: string; values: ProgramProgress | null; updated_at: string; completed_at: string | null };

export async function readProgramProgress(companyId: string): Promise<ProgramProgress> {
  const { data, error } = await supabase.from('template_workspaces').select('values')
    .eq('company_id', companyId).eq('resource_slug', programSlug).maybeSingle();
  if (error) throw error;
  return (data?.values as ProgramProgress | undefined) ?? {};
}

export async function loadProgramEvidence(companyId: string) {
  const [record, docs, note, proofs, quizzes] = await Promise.all([
    supabase.from('template_workspaces').select('resource_slug,status,values,updated_at,completed_at')
      .eq('company_id', companyId).eq('resource_slug', programSlug).maybeSingle(),
    supabase.from('template_workspaces').select('resource_slug,status')
      .eq('company_id', companyId).in('resource_slug', documentSlugs),
    supabase.from('template_workspaces').select('status,values')
      .eq('company_id', companyId).eq('resource_slug', noteCadrageSlug).maybeSingle(),
    supabase.from('proofs').select('id,journey_document_key,storage_path,validated_at')
      .eq('company_id', companyId).not('journey_document_key', 'is', null)
      .not('storage_path', 'is', null).order('created_at', { ascending: false }).order('id'),
    supabase.from('program_quiz_passes').select('theme_id,passed_at').eq('company_id', companyId).eq('version', quizVersion),
  ]);
  if (record.error || docs.error || note.error || proofs.error || quizzes.error) throw record.error ?? docs.error ?? note.error ?? proofs.error ?? quizzes.error;
  const row = record.data as WorkspaceRow | null;
  const evidence: ProgramEvidence = {
    progress: row?.values ?? {},
    documents: Object.fromEntries((docs.data ?? []).map(doc => [doc.resource_slug, doc.status])),
    quizPasses: Object.fromEntries((quizzes.data ?? []).map(quiz => [quiz.theme_id, quiz.passed_at])),
    proofDocuments: indexLinkedProofs(proofs.data ?? [], proof => proof.journey_document_key),
    cadrage: note.data ? { status: note.data.status, values: note.data.values ?? {} } : undefined,
  };
  return { row, evidence };
}

/** Ignore silencieusement les versions périmées, puis rejoue la validation sur les données courantes. */
export async function saveProgramEvidence(companyId: string, userId: string, change: (current: ProgramEvidence) => ProgramProgress) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const { row, evidence } = await loadProgramEvidence(companyId);
    const values = change(evidence);
    const { current } = programPosition(values);
    const now = new Date(Math.max(Date.now(), row ? new Date(row.updated_at).getTime() + 1 : 0)).toISOString();
    const update = { values, status: current ? 'draft' : 'completed', completed_at: current ? null : row?.completed_at ?? now, updated_at: now };
    const workspaces = supabase.from('template_workspaces');
    const query = row
      ? workspaces.update(update).eq('company_id', companyId).eq('resource_slug', programSlug).eq('updated_at', row.updated_at)
      : workspaces.insert({ ...update, company_id: companyId, resource_slug: programSlug, template_title: programTitle, created_by: userId });
    const { data, error } = await query.select('resource_slug').maybeSingle();
    if (error && error.code !== '23505') throw error;
    if (data) return { ...evidence, progress: values };
  }
  throw new Error('Un collègue vient de modifier la démarche. Rechargez la page, puis réessayez.');
}
