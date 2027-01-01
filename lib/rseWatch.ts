export type WatchItem = {
  id: string;
  published: { iso: string; label: string };
  topic: string;
  title: string;
  summary: string;
  action: string;
  deadline?: string;
  audience?: string;
  source: { label: string; url: string };
  model?: { id: string; label: string };
};

export const watchItems: WatchItem[] = [
  {
    id: 'vs-ex-vsme',
    published: { iso: '2026-12-09', label: '9 décembre 2026' },
    topic: 'Référentiel volontaire',
    title: 'VS (ex-VSME) pour répondre aux demandes RSE des clients',
    summary: 'Le Portail RSE propose un parcours gratuit pour renseigner la norme volontaire et exporter un rapport de durabilité à partager avec ses clients, banques ou donneurs d’ordre.',
    action: 'Listez les données déjà demandées par vos clients et commencez par rassembler les indicateurs du module de base.',
    source: { label: 'Portail RSE', url: 'https://portail-rse.beta.gouv.fr/csrd/vsme-pme/' },
    model: { id: '08-01', label: 'Tableau de bord RSE' },
  },
  {
    id: 'pret-electrification',
    published: { iso: '2026-12-09', label: '9 décembre 2026' },
    topic: 'Financement en préparation',
    title: 'Prêt électrification TPE-PME en préparation',
    summary: 'L’ADEME a lancé un appel destiné aux établissements de crédit chargés de distribuer les futurs prêts bonifiés. Les TPE et PME intéressées pourront suivre l’ouverture du dispositif auprès des établissements sélectionnés.',
    action: 'Recensez les équipements et véhicules fonctionnant aux énergies fossiles et chiffrez les remplacements envisageables.',
    deadline: '22 janvier 2027 à midi pour les établissements de crédit',
    source: { label: 'ADEME', url: 'https://agirpourlatransition.ademe.fr/entreprises/aides-financieres/catalogue/aap/selection-des-etablissements-de-credit-mandates-pour-distribuer-le-pret-electrification-tpe-pme' },
    model: { id: '01-05', label: 'Plan d’action RSE' },
  },
  {
    id: 'inrs-duerp',
    published: { iso: '2026-11', label: 'Novembre 2026' },
    topic: 'Prévention au travail',
    title: 'Un guide INRS pour élaborer votre DUERP',
    summary: 'La brochure ED 6564 décrit le contenu du document unique et la démarche pour évaluer les risques professionnels et organiser la prévention.',
    action: 'Choisissez un poste de travail et vérifiez avec l’équipe que les risques et les mesures de prévention correspondent aux situations observées.',
    source: { label: 'INRS', url: 'https://www.inrs.fr/media.html?refINRS=ED+6564' },
    model: { id: '04-01', label: 'Trame DUERP' },
  },
];

export function watchEmail(item: WatchItem) {
  const sections = [
    'Bonjour,', item.title, item.summary,
    item.audience ? 'Entreprises concernées · ' + item.audience : '', 'À faire · ' + item.action,
    item.deadline ? 'Échéance · ' + item.deadline : '',
    'Source · ' + item.source.label + ' · ' + item.source.url,
  ].filter(Boolean);
  return 'mailto:?subject=' + encodeURIComponent(item.title) + '&body=' + encodeURIComponent(sections.join('\r\n\r\n'));
}
