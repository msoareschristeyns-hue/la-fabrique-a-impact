import masterIndex from './masterDocumentIndex.json';

export type MasterInfo = { id: string; title: string; group: string; collection: 'parcours' | 'bibliotheque' };
export type MasterDocument = {
  id: string; title: string; why: string; inputs: string; check: string;
  body: string[]; links: [string, string][];
};
type MasterIndex = { routes: Record<string, string> };
const index = masterIndex as MasterIndex;
export const masterFor = (step: number, title: string) => index.routes[step + ':' + title];
export const masterHref = (id: string, theme?: string) =>
  '/library/modeles/?modele=' + encodeURIComponent(id) + (theme ? '&theme=' + encodeURIComponent(theme) : '');

export const masterVersion = 'drive-2026-12-30';
export const masterToken = /\{\{([a-z][a-z0-9_]*)\}\}/g;
export const masterIdentity = [
  [['Entreprise', '{{nom_entreprise}}'], ['Périmètre', '{{perimetre}}']],
  [['Responsable', '{{responsable}}'], ['Approbation (nom et date)', '{{approbateur}}']],
  [['Version', '{{version}}'], ['Date d’émission', '{{date}}']],
  [['Date de revue', '{{date_revue}}'], ['Date d’effet', '{{date_effet}}']],
  [['Diffusion', '{{diffusion}}']],
].flat();
export const fieldLabel = (key: string) => ({
  nom_entreprise: 'Raison sociale', approbateur: 'Approbateur et date d’approbation',
  siren: 'SIREN', siret: 'SIRET', responsable_processus: 'Responsable du processus',
  processus_responsable_suivi: 'Processus, responsable et suivi', resultat_diagnostic: 'Score du diagnostic',
} as Record<string, string>)[key] ?? key.replaceAll('_', ' ').replace(/^./, char => char.toUpperCase());
export function masterFields(model: MasterDocument): string[] {
  const text = [...masterIdentity.map(([, value]) => value), ...model.body].join('\n');
  return [...new Set([...text.matchAll(masterToken)].map(match => match[1]))];
}
export const fillMasterField = (text: string, fields: Record<string, string>) =>
  text.replace(masterToken, (_, key: string) => fields[key]?.trim() || 'À compléter — ' + fieldLabel(key));
