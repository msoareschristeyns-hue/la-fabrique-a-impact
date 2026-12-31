import { actionCatalog } from './actionPlan';
import type { MasterInfo } from './masterDocuments';

type Action = { title: string; pillar: string | null; expected_proof: string | null };

const byTheme: Record<string, string> = {
  'Stratégie & gouvernance': '02-01',
  Environnement: '03-03',
  'Social & conditions de travail': '04-03',
  'Achats responsables': '05-01',
  'Ancrage territorial': '06-03',
  'Clients & marché': '07-02',
};

const bySubject: [RegExp, string][] = [
  [/\becovadis\b/, '14-004'],
  [/\bduerp\b|evaluation des risques professionnels/, '04-01'],
  [/harcelement/, '04-04'],
  [/deconnexion/, '06-009'],
  [/egalite professionnelle/, '06-021'],
  [/non[- ]discrimination/, '06-022'],
  [/formation|plan de competences/, '06-031'],
  [/bilan carbone|inventaire des emissions|gaz a effet de serre|\bges\b/, '08-010'],
  [/collecte.*carbone/, '08-009A'],
  [/sobriete energetique/, '08-021'],
  [/registre.*dechets|dechets.*registre/, '09-008'],
  [/gestion des dechets|reduction.*dechets|tri des dechets/, '09-011'],
  [/mobilite|deplacements professionnels/, '08-024'],
  [/evaluation.*fournisseur|fournisseur.*evalu|grille.*(consultation|fournisseur)/, '05-03'],
  [/cartograph.*(risques.*fournisseur|fournisseur.*risques)/, '05-02'],
  [/(charte.*fournisseur|fournisseur.*charte)/, '05-04'],
  [/charte.*achats responsables/, '05-01'],
  [/politique.*environnement/, '08-001'],
  [/politique.*\brse\b/, '02-01'],
  [/lettre de mission|referent rse|pilote rse/, '02-02'],
  [/revue (de direction|rse)/, '02-06'],
  [/registre.*(preuve|justificatif)/, '08-02'],
  [/reclamation/, '07-03'],
  [/exigences.*clients|demandes.*clients/, '07-01'],
  [/preuves? clients?|dossier.*client|reponse.*\brse\b/, '07-02'],
  [/cartograph.*(territoir|local)/, '06-01'],
  [/cartograph.*parties prenantes/, '01-03'],
  [/plan d.action rse|feuille de route rse/, '01-05'],
  [/enjeux.*priorit|grille.*priorit/, '01-04'],
  [/tableau d.indicateurs|tableau de bord.*rse/, '08-01'],
];

const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();
const suggested = Object.values(actionCatalog).flat();
const byTitle = new Map(suggested.map(action => [normalize(action.title), action.modelId]));

export function recommendActionDocument(action: Action, models: ReadonlyMap<string, MasterInfo>) {
  const title = normalize(action.title);
  const proof = normalize(action.expected_proof ?? '');
  const identifiers = [
    byTitle.get(title),
    bySubject.find(([pattern]) => pattern.test(proof))?.[1],
    bySubject.find(([pattern]) => pattern.test(title))?.[1],
    byTheme[action.pillar ?? ''],
  ];
  for (const id of identifiers) {
    if (!id) continue;
    const model = models.get(id);
    if (model) return model;
  }
}
