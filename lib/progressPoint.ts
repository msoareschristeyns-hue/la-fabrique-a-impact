import { rsePillars, type ActiveRseCycle } from './activeRseCycle';
import { supabase } from './supabase';

export const pointColumns = 'id,created_at,score,pillar_scores,actions_count,proofs_count';

export function progressPoint(cycle: ActiveRseCycle & { diagnostic: NonNullable<ActiveRseCycle['diagnostic']> }) {
  const { diagnostic, actions, proofs, proofActionIds, completedActions } = cycle;
  const covered = new Set(actions.filter(action => action.status === 'done' || proofActionIds.has(action.id)).map(action => action.priority_id)).size;
  const plan = actions.length ? Math.round(completedActions / actions.length * 100) : 0;
  const evidence = Math.round(cycle.coveredPillars.length / rsePillars.length * 100);
  const priorities = Math.round(covered / 3 * 100);
  return {
    plan, evidence, priorities, covered, proofs: proofs.length,
    score: Math.round(diagnostic.score * .55 + plan * .25 + evidence * .10 + priorities * .10),
  };
}

export async function saveProgressPoint(cycle: ActiveRseCycle & { diagnostic: NonNullable<ActiveRseCycle['diagnostic']> }) {
  const point = progressPoint(cycle);
  const { data, error } = await supabase.from('progress_snapshots').insert({
    company_id: cycle.companyId, diagnostic_id: cycle.diagnostic.id, created_by: cycle.userId, score: point.score,
    pillar_scores: { ...cycle.diagnostic.pillar_scores, 'Avancement du plan': point.plan, 'Couverture des preuves': point.evidence, 'Couverture des priorités': point.priorities },
    actions_count: cycle.completedActions, proofs_count: point.proofs,
  }).select(pointColumns).single();
  if (error) throw error;
  return data;
}
