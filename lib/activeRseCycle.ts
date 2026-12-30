import { isProgramBlock } from './program';
import { supabase } from './supabase';

export const rsePillars = [
  'Stratégie & gouvernance',
  'Environnement',
  'Social & conditions de travail',
  'Achats responsables',
  'Ancrage territorial',
  'Clients & marché',
];

type CyclePriority = { id: string; pillar: string; rank: number; title: string; rationale: string | null };
type CycleCompany = { name: string | null; sector: string | null; size_band: string | null; employee_count: number | null };
type LearningItem = { id: string; title: string; journey_step: number };
type CycleAction = {
  id: string;
  priority_id: string;
  title: string;
  expected_proof: string | null;
  status: string;
  owner_name: string | null;
  due_date: string | null;
};
/** Action non terminée du plan, sur le sujet d'une priorité actuelle mais pas encore rattachée à elle. */
export type CarryOverAction = Omit<CycleAction, 'priority_id'> & { priority_id: string | null; pillar: string };
type CycleProof = { action_id: string; pillar: string | null; storage_path: string | null; validated_at: string | null };
type Diagnostic = {
  id: string;
  score: number;
  created_at: string;
  sector: string | null;
  size_band: string | null;
  maturity: string | null;
  ranking_version: string | null;
  pillar_scores: Record<string, number>;
};

export async function loadActiveRseCycle() {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error('Connectez-vous pour accéder à votre cycle RSE.');

  const { data: membership, error: memberError } = await supabase.from('company_members')
    .select('company_id,companies(name,sector,size_band,employee_count)').eq('user_id', user.id).limit(1).maybeSingle();
  if (memberError) throw memberError;
  if (!membership) throw new Error('Aucune entreprise n’est associée à ce compte.');
  const companyId: string = membership.company_id;
  const company = (membership.companies ?? { name: null, sector: null, size_band: null, employee_count: null }) as unknown as CycleCompany;

  const { data, error: diagnosticError } = await supabase.from('diagnostics')
    .select('id,score,created_at,sector,size_band,maturity,ranking_version,pillar_scores').eq('company_id', companyId)
    .order('created_at', { ascending: false }).order('id').limit(1).maybeSingle();
  if (diagnosticError) throw diagnosticError;
  const diagnostic = data as Diagnostic | null;

  let priorities: CyclePriority[] = [];
  if (diagnostic) {
    const { data, error } = await supabase.from('priorities')
      .select('id,pillar,rank,title,rationale').eq('company_id', companyId)
      .eq('diagnostic_id', diagnostic.id).order('rank').limit(3);
    if (error) throw error;
    priorities = data ?? [];
  }

  let actions: CycleAction[] = [];
  if (priorities.length) {
    const { data, error } = await supabase.from('actions')
      .select('id,priority_id,title,expected_proof,status,owner_name,due_date').eq('company_id', companyId)
      .in('priority_id', priorities.map(priority => priority.id)).order('phase').order('created_at').order('id');
    if (error) throw error;
    const rows = (data ?? []) as CycleAction[];
    actions = priorities.flatMap(priority => rows.filter(action => action.priority_id === priority.id));
  }

  let carryOver: CarryOverAction[] = [];
  if (priorities.length) {
    const { data, error } = await supabase.from('actions')
      .select('id,priority_id,pillar,title,expected_proof,status,owner_name,due_date').eq('company_id', companyId)
      .neq('status', 'done').in('pillar', priorities.map(priority => priority.pillar)).order('due_date').order('created_at').order('id');
    if (error) throw error;
    const current = new Set(priorities.map(priority => priority.id));
    carryOver = ((data ?? []) as CarryOverAction[]).filter(action => !action.priority_id || !current.has(action.priority_id));
  }

  let proofs: CycleProof[] = [];
  if (actions.length) {
    const { data, error } = await supabase.from('proofs').select('action_id,pillar,storage_path,validated_at')
      .eq('company_id', companyId).in('action_id', actions.map(action => action.id));
    if (error) throw error;
    proofs = data ?? [];
  }

  let lastSnapshotAt: string | null = null;
  if (diagnostic) {
    const { data, error } = await supabase.from('progress_snapshots').select('created_at')
      .eq('company_id', companyId).eq('diagnostic_id', diagnostic.id).order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (error) throw error;
    lastSnapshotAt = data?.created_at ?? null;
  }

  // Aide facultative : son absence ne doit jamais bloquer le parcours.
  const { data: learning } = await supabase.from('learning_resources').select('id,title,journey_step,journey_block').eq('is_published', true).order('sort_order');

  const proofActionIds = new Set(proofs.map(proof => proof.action_id));
  const documentedPriorities = new Set(actions.filter(action => proofActionIds.has(action.id)).map(action => action.priority_id));
  const coveredPillars = rsePillars.filter(pillar => proofs.some(proof => proof.pillar === pillar));
  const nextAction = actions.find(action => action.status === 'in_progress') ?? actions.find(action => action.status !== 'done');
  const missingProof = actions.find(action => action.status === 'done' && action.expected_proof && !proofActionIds.has(action.id))
    ?? actions.find(action => action.expected_proof && !proofActionIds.has(action.id));

  return {
    userId: user.id as string, companyId, company, lastSnapshotAt, learning: ((learning ?? []) as (LearningItem & { journey_block: string })[]).filter(item => !isProgramBlock(item.journey_block)), diagnostic, priorities, actions, carryOver, proofs, proofActionIds, documentedPriorities, coveredPillars,
    nextAction, missingProof,
    completedActions: actions.filter(action => action.status === 'done').length,
  };
}

export type ActiveRseCycle = Awaited<ReturnType<typeof loadActiveRseCycle>>;

export function answerAboutCycle(cycle: ActiveRseCycle, question: string) {
  const { diagnostic, priorities, actions, nextAction, missingProof, completedActions, proofs, proofActionIds } = cycle;
  if (!diagnostic) return 'Réalisez votre diagnostic RSE pour déterminer vos priorités.';
  if (priorities.length < 3) return 'Votre diagnostic existe. Actualisez-le pour obtenir les trois priorités de votre cycle.';
  if (!actions.length) return cycle.carryOver.length
    ? 'Votre plan contient déjà des actions sur ces sujets. Reprenez-les dans « Mes priorités ».'
    : 'Choisissez une première action pour chaque priorité dans « Mes priorités ».';

  const query = question.toLowerCase();
  if (query.includes('preuve') || query.includes('client')) {
    if (missingProof) return `Conservez « ${missingProof.expected_proof} » et associez cette preuve à « ${missingProof.title} ».`;
    return `Consultez « Mes preuves » pour vérifier les documents associés à votre cycle et compléter votre dossier.`;
  }
  if (query.includes('score') || query.includes('progr')) {
    return `Votre maturité issue du diagnostic est de ${diagnostic.score}/100. Actions terminées sur le cycle : ${completedActions}/${actions.length}. Preuves associées : ${proofs.length}.`;
  }
  if (nextAction) {
    const priority = priorities.find(item => item.id === nextAction.priority_id);
    const proof = nextAction.expected_proof && !proofActionIds.has(nextAction.id)
      ? ` Preuve à conserver : ${nextAction.expected_proof}.` : '';
    return `Votre prochaine action est « ${nextAction.title} »${priority ? ` (priorité ${priority.rank})` : ''}.${proof}`;
  }
  if (missingProof) return `Votre plan est terminé. Ajoutez « ${missingProof.expected_proof} » à l’action « ${missingProof.title} ».`;
  if (cycle.documentedPriorities.size < priorities.length) {
    return 'Votre plan est terminé. Associez une preuve à chaque priorité restante dans « Mes preuves ».';
  }
  return 'Vos actions sont terminées et chaque priorité est documentée. Consultez votre plan documentaire et votre synthèse RSE.';
}
