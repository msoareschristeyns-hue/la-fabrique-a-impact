import type { ActiveRseCycle } from './activeRseCycle';
import { buildRseStrategy, type StrategyAction, type StrategyProof, type StrategyTemplate } from './rseStrategy';
import { loadProgramEvidence } from './rseProgramProgress';
import { supabase } from './supabase';

const pageSize = 250;

async function loadPages<Row>(request: (start: number, end: number) => PromiseLike<{ data: Row[] | null; error: unknown }>) {
  const rows: Row[] = [];
  for (let start = 0; ; start += pageSize) {
    const { data, error } = await request(start, start + pageSize - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < pageSize) return rows;
  }
}

export async function loadRseStrategy(cycle: ActiveRseCycle) {
  const companyId = cycle.companyId;
  const [{ evidence }, actions, proofs] = await Promise.all([
    loadProgramEvidence(companyId),
    loadPages<StrategyAction>((start, end) => supabase.from('actions')
      .select('id,title,description,pillar,priority_id,owner_name,due_date,status,expected_proof')
      .eq('company_id', companyId).order('due_date', { nullsFirst: false }).order('id').range(start, end)),
    loadPages<StrategyProof>((start, end) => supabase.from('proofs')
      .select('id,title,proof_type,pillar,action_id,storage_path,file_name,validated_at')
      .eq('company_id', companyId).not('validated_at', 'is', null).order('validated_at').order('id').range(start, end)),
  ]);
  const completedSlugs = Object.keys(evidence.documents).filter(slug => evidence.documents[slug] === 'completed');
  let templates: StrategyTemplate[] = [];
  if (completedSlugs.length) {
    const { data, error } = await supabase.from('template_workspaces')
      .select('resource_slug,status,values,completed_at').eq('company_id', companyId)
      .eq('status', 'completed').in('resource_slug', completedSlugs);
    if (error) throw error;
    templates = data ?? [];
  }
  return buildRseStrategy({ cycle, evidence, actions, templates, proofs, generatedAt: new Date().toISOString() });
}
