import { supabase } from './supabase';
import { journeySteps } from './journey';

export type JourneyStepState = { id: number; progress: number; done: boolean; lock: string | null };

export const emptyJourney: JourneyStepState[] = journeySteps.map(step => ({ id: step.id, progress: 0, done: false, lock: null }));

const percent = (part: number, total: number) => total ? part / total : 0;

export async function loadJourneyProgress(): Promise<JourneyStepState[]> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error('Votre session a expiré.');
  const { data: member, error: memberError } = await supabase.from('company_members')
    .select('company_id').eq('user_id', user.id).limit(1).maybeSingle();
  if (memberError) throw memberError;
  if (!member) throw new Error('Aucune entreprise n’est associée à ce compte.');
  const companyId: string = member.company_id;

  let learning = 0;
  const { data: required, error: requiredError } = await supabase.from('learning_resources')
    .select('id').eq('is_published', true).eq('is_required', true).eq('journey_step', 1);
  if (requiredError) throw requiredError;
  if (required?.length) {
    const { data, error } = await supabase.from('learning_progress').select('status')
      .eq('company_id', companyId).eq('user_id', user.id).in('resource_id', required.map(item => item.id));
    if (error) throw error;
    learning = Math.round(percent((data ?? []).filter(item => item.status === 'completed').length, required.length) * 100);
  }

  const { data: diagnostic, error: diagnosticError } = await supabase.from('diagnostics')
    .select('id').eq('company_id', companyId).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (diagnosticError) throw diagnosticError;

  let priorityIds: string[] = [];
  let actions: { id: string; status: string; priority_id: string }[] = [];
  let validated = new Set<string>();
  let hasSnapshot = false;
  if (diagnostic) {
    const { data: priorities, error } = await supabase.from('priorities')
      .select('id').eq('diagnostic_id', diagnostic.id).order('rank').limit(3);
    if (error) throw error;
    priorityIds = (priorities ?? []).map(item => item.id);
    const { data: snapshot, error: snapshotError } = await supabase.from('progress_snapshots')
      .select('id').eq('company_id', companyId).eq('diagnostic_id', diagnostic.id).limit(1).maybeSingle();
    if (snapshotError) throw snapshotError;
    hasSnapshot = !!snapshot;
  }
  if (priorityIds.length) {
    const { data, error } = await supabase.from('actions').select('id,status,priority_id').in('priority_id', priorityIds);
    if (error) throw error;
    actions = data ?? [];
  }
  if (actions.length) {
    const { data, error } = await supabase.from('proofs').select('action_id,validated_at').in('action_id', actions.map(item => item.id));
    if (error) throw error;
    validated = new Set((data ?? []).filter(item => item.validated_at).map(item => item.action_id));
  }

  // Seuil de l'étape 5 : pour chaque priorité, une action terminée dont la preuve est validée.
  const proven = actions.filter(item => item.status === 'done' && validated.has(item.id));
  const provenPriorities = new Set(proven.map(item => item.priority_id)).size;
  const framed = priorityIds.length === 3;
  const unlocked = framed && provenPriorities === 3;
  const acting = Math.round(percent(actions.filter(item => item.status === 'done').length, actions.length) * 70
    + percent(actions.filter(item => validated.has(item.id)).length, actions.length) * 30);
  const steering = !unlocked ? 0 : acting < 100 ? 50 : hasSnapshot ? 100 : 70;

  const locks: Record<number, string | null> = {
    3: diagnostic ? null : 'Réalisez d’abord votre diagnostic.',
    4: framed ? null : 'Obtenez d’abord vos trois priorités.',
    5: unlocked ? null : `Terminez une action et validez sa preuve pour chaque priorité (${provenPriorities}/3).`,
  };
  return [learning, diagnostic ? 100 : 0, Math.round(priorityIds.length / 3 * 100), acting, steering]
    .map((progress, index) => ({ id: index + 1, progress, done: progress === 100, lock: locks[index + 1] ?? null }));
}
