import { supabase } from './supabase';

export const inactivityDays = 21;

export function daysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / 86_400_000);
}

/**
 * Date du dernier travail enregistré dans l'espace, tous membres confondus.
 * Une simple visite ne compte pas. Toute lecture en échec interrompt le calcul,
 * pour ne jamais annoncer une inactivité à tort.
 */
export async function loadLastActivity(companyId: string): Promise<Date | null> {
  const sources: [string, string][] = [
    ['diagnostics', 'created_at'], ['actions', 'updated_at'], ['proofs', 'created_at'], ['proofs', 'validated_at'],
    ['action_indicator_configs', 'updated_at'], ['action_measurements', 'created_at'],
    ['template_workspaces', 'updated_at'], ['progress_snapshots', 'created_at'], ['learning_progress', 'updated_at'],
  ];
  const dates = await Promise.all(sources.map(async ([table, column]) => {
    const { data, error } = await supabase.from(table).select(column).eq('company_id', companyId)
      .not(column, 'is', null).order(column, { ascending: false }).limit(1);
    if (error) throw error;
    const value = (data as unknown as Record<string, string>[] | null)?.[0]?.[column];
    return value ? new Date(value).getTime() : 0;
  }));
  const latest = Math.max(...dates);
  return latest > 0 ? new Date(latest) : null;
}
