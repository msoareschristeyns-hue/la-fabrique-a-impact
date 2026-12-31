import type { FrameworkName } from './frameworkReadiness';
import { masterVersion, type MasterDocument, type MasterInfo } from './masterDocuments';
import { supabase } from './supabase';

export const frameworkSelections: Record<FrameworkName, readonly string[]> = {
  EcoVadis: ['14-004', '08-02', '02-01', '02-04', '08-001', '08-010', '04-01', '06-022', '05-01', '05-02', '05-016', '08-01'],
  'B Corp': ['02-009', '02-02', '01-03', '01-04', '06-022', '06-027', '07-020', '05-003', '08-010', '08-016', '10-020', '08-02'],
  'LUCIE 26000': ['12-016', '14-025', '01-03', '01-05', '02-01', '02-04', '04-03', '05-01', '06-02', '07-03', '08-01', '08-02'],
  'Engagé RSE': ['01-01', '01-03', '01-04', '01-05', '02-01', '02-06', '12-016', '05-02', '06-02', '08-01', '08-02', '08-03'],
  'ISO 26000': ['12-016', '14-025', '02-02', '05-003', '04-01', '08-001', '02-04', '10-006', '10-014', '08-02'],
};

export async function fetchMasterIndex(signal: AbortSignal): Promise<MasterInfo[]> {
  const { data, error } = await supabase.from('rse_document_masters').select('content')
    .eq('version', masterVersion).eq('id', '__index').abortSignal(signal).maybeSingle();
  const index = data?.content as { models?: MasterInfo[] } | null;
  if (error || !index?.models?.length) throw Error('La bibliothèque de modèles est temporairement indisponible.');
  return index.models;
}

export async function fetchMasterDocument(id: string, signal: AbortSignal): Promise<MasterDocument> {
  const { data, error } = await supabase.from('rse_document_masters').select('content')
    .eq('version', masterVersion).eq('id', id).abortSignal(signal).maybeSingle();
  const model = data?.content as MasterDocument | undefined;
  if (error || !model || model.id !== id || !Array.isArray(model.body)) throw Error('Ce modèle est temporairement indisponible.');
  return model;
}
