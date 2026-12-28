import { supabase } from './supabase';
import { getPublicRseEvaluation } from './publicRseEvaluation';

export const publicRankingVersion = 'public-12q';

// Libellés du diagnostic complet, attendus par les recommandations de documents.
function workspaceMaturity(score: number) {
  if (score < 26) return 'Nous débutons';
  return score < 76 ? 'Quelques actions existent' : 'Notre démarche est structurée';
}

async function currentCompany() {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw userError ?? new Error('Session expirée.');
  const { data: member, error } = await supabase.from('company_members')
    .select('company_id').eq('user_id', user.id).limit(1).maybeSingle();
  if (error || !member) throw error ?? new Error('Aucune entreprise associée.');
  return { userId: user.id as string, companyId: member.company_id as string };
}

async function hasDiagnostic(companyId: string) {
  const { data, error } = await supabase.from('diagnostics').select('id').eq('company_id', companyId).limit(1).maybeSingle();
  if (error) throw error;
  return !!data;
}

export async function canImportPublicEvaluation() {
  return !(await hasDiagnostic((await currentCompany()).companyId));
}

export async function importPublicEvaluation(answers: number[]) {
  const { userId, companyId } = await currentCompany();
  // Ne jamais remplacer un diagnostic existant par le résultat gratuit.
  if (await hasDiagnostic(companyId)) throw new Error('Un diagnostic existe déjà.');

  const { score, themes, priorities } = getPublicRseEvaluation(answers);
  const gap = (average: number) => Math.round((3 - average) / 3 * 100);
  const { data: diagnostic, error } = await supabase.from('diagnostics').insert({
    company_id: companyId, created_by: userId, score, maturity: workspaceMaturity(score),
    pillar_scores: Object.fromEntries(themes.map(theme => [theme.pillar, 100 - gap(theme.average)])),
    priority_scores: Object.fromEntries(themes.map(theme => [theme.pillar, gap(theme.average)])),
    ranking_version: publicRankingVersion,
  }).select('id').single();
  if (error || !diagnostic) throw error ?? new Error('Diagnostic non créé.');

  try {
    const { error: answersError } = await supabase.from('diagnostic_answers').insert(answers.map((answer, index) => ({
      diagnostic_id: diagnostic.id, question_key: `public_${index + 1}`, answer,
      pillar: themes.find(theme => theme.questions.includes(index))?.pillar ?? 'Attentes',
    })));
    if (answersError) throw answersError;
    const { error: prioritiesError } = await supabase.from('priorities').insert(priorities.map((priority, index) => ({
      company_id: companyId, diagnostic_id: diagnostic.id, pillar: priority.pillar, rank: index + 1,
      score: gap(priority.average), title: priority.title, rationale: priority.action,
    })));
    if (prioritiesError) throw prioritiesError;
  } catch (failure) {
    // La suppression du diagnostic efface aussi ses réponses et ses priorités.
    await supabase.from('diagnostics').delete().eq('id', diagnostic.id);
    throw failure;
  }
}
