import { sizeBands } from './companyProfile';

/**
 * Plafond de la chaîne de valeur : annexe II du règlement délégué (UE) 2026/1560,
 * JO L du 21.9.2026, applicable aux exercices ouverts à partir du 1er janvier 2027.
 * `small` : l'information est aussi exigible d'une entreprise de 10 salariés ou moins.
 */
export const capSource = 'https://eur-lex.europa.eu/legal-content/FR/TXT/HTML/?uri=OJ:L_202601560';
export const smallCompanyLimit = 10;
export const protectedCompanyLimit = 1000;

export type CapItem = { ref: string; title: string; detail?: string; small: boolean };

export const capGroups: { title: string; items: CapItem[] }[] = [
  { title: 'Votre entreprise', items: [
    { ref: 'B1 · § 27 a)', title: 'Modules de la norme utilisés', detail: 'Module de base seul, ou module de base et module complet.', small: true },
    { ref: 'B1 · § 27 c)', title: 'Périmètre des informations', detail: 'Votre entreprise seule, ou avec ses filiales.', small: true },
    { ref: 'B1 · § 27 e)', title: 'Informations générales', detail: 'Forme juridique, code NACE, total du bilan, chiffre d’affaires, nombre de salariés, pays et actifs importants, localisation des sites.', small: true },
    { ref: 'C1 · § 46 a)', title: 'Principaux produits et services', small: false },
    { ref: 'C1 · § 46 b)', title: 'Principaux marchés', small: false },
    { ref: 'C1 · § 46 c)', title: 'Principales relations d’affaires', small: false },
  ] },
  { title: 'Vos salariés', items: [
    { ref: 'B8 · § 40 a)', title: 'Salariés par type de contrat', detail: 'Temporaire ou permanent, en effectif ou en équivalents temps plein.', small: true },
    { ref: 'B8 · § 40 b)', title: 'Salariés par genre', small: true },
    { ref: 'B9 · § 41 a)', title: 'Accidents du travail', detail: 'Nombre et taux d’accidents comptabilisables.', small: true },
    { ref: 'B10 · § 42 a)', title: 'Respect du salaire minimum applicable', small: true },
    { ref: 'B10 · § 42 c)', title: 'Part des salariés couverts par une convention collective', small: true },
    { ref: 'B10 · § 42 d)', title: 'Heures de formation par salarié', detail: 'Moyenne annuelle.', small: true },
    { ref: 'C5 · § 58', title: 'Taux de rotation des salariés', small: false },
  ] },
  { title: 'Environnement', items: [
    { ref: 'B3 · § 32', title: 'Consommation totale d’énergie', detail: 'En MWh.', small: false },
    { ref: 'B3 · § 33', title: 'Émissions de gaz à effet de serre', detail: 'Estimation des émissions brutes, scopes 1 et 2.', small: false },
    { ref: 'B6 · § 36', title: 'Total des prélèvements d’eau', small: false },
    { ref: 'B7 · § 38', title: 'Application des principes de l’économie circulaire', small: false },
    { ref: 'B7 · § 39 a)', title: 'Poids total des déchets', detail: 'Dangereux et non dangereux.', small: false },
    { ref: 'B7 · § 39 b)', title: 'Part des déchets recyclés ou réemployés', small: false },
  ] },
  { title: 'Droits humains', items: [
    { ref: 'C6 · § 61 a)', title: 'Code de conduite ou politique de droits humains', small: false },
    { ref: 'C6 · § 61 c)', title: 'Mécanisme de traitement des plaintes du personnel', small: false },
    { ref: 'C7 · § 62 a)', title: 'Incidents avérés au sein du personnel', detail: 'Travail des enfants, travail forcé, traite, discrimination ou autre.', small: false },
    { ref: 'C7 · § 62 c)', title: 'Incidents avérés hors du personnel', detail: 'Travailleurs de la chaîne de valeur, communautés, consommateurs.', small: false },
  ] },
];

export type CapProfile = 'small' | 'large' | 'above';

/** null : l'effectif connu ne permet pas de trancher. */
export function capProfile(count: number | null, band: string | null): CapProfile | null {
  if (count !== null) return count <= smallCompanyLimit ? 'small' : count <= protectedCompanyLimit ? 'large' : 'above';
  const known = (band ?? '').replace(' personnes', '');
  // « 10–49 » et « 250+ » chevauchent un seuil : seul l'effectif exact répond.
  return known === sizeBands[0] ? 'small' : known === sizeBands[2] ? 'large' : null;
}
