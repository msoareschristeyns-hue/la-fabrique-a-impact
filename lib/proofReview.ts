import { supabase } from './supabase';

export const proofColumns = 'id,title,proof_type,pillar,created_at,note,action_id,storage_path,file_name,validated_at,source_model_id,journey_theme,journey_document_key';
export const proofsBucket = 'fabrique-rse-proofs';

export type ProofRecord = {
  id: string;
  title: string;
  proof_type: string;
  pillar: string | null;
  created_at: string;
  note: string | null;
  action_id: string | null;
  storage_path: string | null;
  file_name: string | null;
  validated_at: string | null;
  source_model_id: string | null;
  journey_theme: string | null;
  journey_document_key: string | null;
};

export function fileLabel(proof: ProofRecord) {
  return proof.file_name || proof.storage_path?.split('/').pop() || proof.title;
}

export async function saveProofValidation(companyId: string, proof: ProofRecord) {
  if (!proof.storage_path) throw Error('Joignez un document avant de valider la preuve.');
  const table = supabase.from('proofs');
  const update = table.update({ validated_at: proof.validated_at ? null : new Date().toISOString() })
    .eq('company_id', companyId).eq('id', proof.id);
  const check = proof.validated_at ? update.eq('validated_at', proof.validated_at) : update.is('validated_at', null);
  const result = await check.select('validated_at').maybeSingle();
  if (result.error) throw Error('Le statut de la preuve n’a pas pu être modifié.');
  if (result.data) return { at: result.data.validated_at as string | null, changed: true };
  const latest = await table.select('validated_at').eq('company_id', companyId).eq('id', proof.id).maybeSingle();
  if (latest.error || !latest.data) throw Error('La preuve n’est plus disponible.');
  return { at: latest.data.validated_at as string | null, changed: false };
}
