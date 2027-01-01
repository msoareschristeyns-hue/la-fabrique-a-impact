import { supabase } from './supabase';
import { cleanExerciseAnswers, exerciseWorkspaceSlug, type ExerciseAnswers, type RseExercise } from './rseExercises';

type ExerciseDraft = {
  answers: ExerciseAnswers;
  revision: string;
  actionId: string;
};

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function loadExerciseDraft(companyId: string, exercise: RseExercise, signal?: AbortSignal) {
  const query = supabase.from('template_workspaces').select('values')
    .eq('company_id', companyId).eq('resource_slug', exerciseWorkspaceSlug(exercise));
  if (signal) query.abortSignal(signal);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const values = data.values as Partial<ExerciseDraft> | null;
  if (!values || typeof values.revision !== 'string' || typeof values.actionId !== 'string' || !uuid.test(values.actionId)) {
    throw new Error('Cet exercice ne peut pas être relu.');
  }
  return {
    revision: values.revision,
    actionId: values.actionId,
    answers: cleanExerciseAnswers(exercise, values.answers),
  };
}

export async function saveExerciseDraft(
  companyId: string, userId: string, exercise: RseExercise, answers: ExerciseAnswers, current: ExerciseDraft | null,
) {
  const resourceSlug = exerciseWorkspaceSlug(exercise);
  const values = {
    answers: cleanExerciseAnswers(exercise, answers),
    revision: crypto.randomUUID(),
    actionId: current?.actionId ?? crypto.randomUUID(),
  };
  const updatedAt = new Date().toISOString();
  const workspaces = supabase.from('template_workspaces');
  const query = current
    ? workspaces.update({ values, updated_at: updatedAt })
      .eq('company_id', companyId).eq('resource_slug', resourceSlug).eq('values->>revision', current.revision)
    : workspaces.insert({
      company_id: companyId, resource_slug: resourceSlug, template_title: exercise.title,
      status: 'draft', values, updated_at: updatedAt, created_by: userId,
    });

  const { data, error } = await query.select('resource_slug').maybeSingle();
  if (error?.code === '23505') return null;
  if (error) throw error;
  return data ? values : null;
}
