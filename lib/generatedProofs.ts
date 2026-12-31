import { masterFor, masterVersion } from './masterDocuments';
import { programSteps } from './program';
import { documentKey } from './rseProgramFlow';
import { supabase } from './supabase';

export type ProofDestination =
  | { actionId: string }
  | { theme: string; documentKey?: string; pillar?: string };

export const proofThemes = programSteps.flatMap(step => step.themes.map(theme => ({
  theme, step, label: step.id + ' · ' + theme.title,
})));

export function programProofLinks(modelId: string) {
  return proofThemes.flatMap(({ theme, step, label }) => theme.documents
    .filter(doc => masterFor(step.id, doc.title) === modelId)
    .map(doc => ({
      key: documentKey(theme, doc),
      label: label + ' · ' + doc.title,
      destination: { theme: theme.id, documentKey: documentKey(theme, doc), pillar: step.pillar },
    })));
}

export const proofHref = (id: string) => '/proofs/view/?id=' + encodeURIComponent(id);

export async function registerGeneratedProof(companyId: string, modelId: string, id: string, file: File, target: ProofDestination) {
  const path = companyId + '/' + id + '.docx';
  const bucket = supabase.storage.from('fabrique-rse-proofs');
  const { error: upload } = await bucket.upload(path, file, { contentType: file.type });
  if (upload && !/already exists|duplicate/i.test(upload.message)) {
    throw Error('Le document n’a pas pu être envoyé au coffre de preuves. Réessayez.');
  }

  const step = 'theme' in target ? target : undefined;
  const { data, error } = await supabase.rpc('save_generated_proof', {
    p_id: id, p_company: companyId, p_version: masterVersion, p_model: modelId,
    p_action: 'actionId' in target ? target.actionId : null,
    p_theme: step?.theme ?? null, p_document: step?.documentKey ?? null,
    p_file_name: file.name, p_pillar: step?.pillar ?? null,
  });
  if (error || data !== id) throw Error('Le document n’a pas pu être enregistré dans Mes preuves. Réessayez.');
  return id;
}
