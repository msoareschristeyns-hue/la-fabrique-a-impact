import type { ActiveRseCycle } from './activeRseCycle';

export type JourneyStep = { id: number; title: string; description: string; goal: string };

export const journeySteps: JourneyStep[] = [
  { id: 1, title: 'Mon entreprise', description: 'Votre secteur et votre effectif, pour adapter la suite.', goal: 'indiquez votre secteur et votre effectif.' },
  { id: 2, title: 'Mon diagnostic', description: '18 questions pour situer votre maturité.', goal: 'répondez aux 18 questions.' },
  { id: 3, title: 'Mes priorités', description: 'Trois sujets et une première action pour chacun.', goal: 'choisissez une action, un responsable et une date pour chaque priorité.' },
  { id: 4, title: 'J’agis et je prouve', description: 'Avancez action par action et gardez les preuves.', goal: 'terminez une première action et validez sa preuve.' },
  { id: 5, title: 'Je valorise', description: 'Une synthèse à partager et des réponses à vos clients.', goal: 'produisez votre première synthèse.' },
];

export type JourneyNext = { title: string; detail: string; label: string; href: string; proof?: string | null };
export type JourneyView = { done: boolean[]; doneCount: number; current: JourneyStep | null; next: JourneyNext };

type CycleAction = ActiveRseCycle['actions'][number];

/** Une action est prête quand quelqu'un la porte à une date donnée. */
export const isActionReady = (action: CycleAction) => action.status === 'done' || !!(action.owner_name && action.due_date);

function nextInPlan(cycle: ActiveRseCycle): JourneyNext | null {
  const attached = (action: CycleAction) => cycle.proofs.filter(proof => proof.action_id === action.id && proof.storage_path);
  const finished = cycle.actions.filter(action => action.status === 'done');
  const unproven = finished.find(action => !attached(action).length);
  if (unproven) return {
    title: `Ajoutez la preuve de « ${unproven.title} »`, detail: 'L’action est terminée. Joignez le fichier qui le montre.',
    label: 'Ajouter la preuve', href: `/proofs/?action=${unproven.id}`, proof: unproven.expected_proof,
  };
  const unchecked = finished.find(action => !attached(action).some(proof => proof.validated_at));
  if (unchecked) return {
    title: `Validez la preuve de « ${unchecked.title} »`, detail: 'Le fichier est joint. Un responsable de l’espace doit le vérifier, puis le valider.',
    label: 'Ouvrir mes preuves', href: '/proofs/',
  };
  const action = cycle.nextAction;
  if (!action) return null;
  const priority = cycle.priorities.find(item => item.id === action.priority_id);
  return {
    title: action.title, detail: priority ? `Priorité ${priority.rank} · ${priority.pillar}` : 'Prochaine action de votre plan',
    label: action.status === 'in_progress' ? 'Continuer l’action' : 'Ouvrir l’action', href: `/actions/#action-${action.id}`, proof: action.expected_proof,
  };
}

export function journeyView(cycle: ActiveRseCycle): JourneyView {
  const { company, diagnostic, priorities, actions, proofs } = cycle;
  const described = (sector?: string | null, size?: string | number | null) => !!sector && size !== null && size !== undefined && size !== '';
  const framed = !!diagnostic && priorities.length === 3;
  const validated = new Set(proofs.filter(proof => proof.validated_at).map(proof => proof.action_id));
  const toFrame = priorities.find(priority => !actions.some(action => action.priority_id === priority.id && isActionReady(action)));

  const toResume = toFrame ? cycle.carryOver.filter(action => action.pillar === toFrame.pillar).length : 0;

  const done = [
    // Un diagnostic déjà rempli contient ces deux informations : on ne les redemande pas.
    described(company.sector, company.employee_count ?? company.size_band) || described(diagnostic?.sector, diagnostic?.size_band),
    framed,
    framed && !toFrame,
    actions.some(action => action.status === 'done' && validated.has(action.id)),
    !!cycle.lastSnapshotAt,
  ];
  const current = journeySteps.find((_, index) => !done[index]) ?? null;

  const opening: Record<number, JourneyNext> = {
    1: { title: 'Présentez votre entreprise', detail: 'Deux réponses suffisent : votre secteur et votre effectif.', label: 'Commencer', href: '/company/' },
    2: { title: 'Faites votre diagnostic', detail: '18 questions pour obtenir votre score et vos trois priorités.', label: 'Répondre aux questions', href: '/diagnostic/' },
    3: toFrame && toResume ? { title: `Reprenez vos actions pour « ${toFrame.pillar} »`, detail: toResume > 1 ? `${toResume} actions non terminées sont déjà dans votre plan.` : 'Une action non terminée est déjà dans votre plan.', label: 'Reprendre mes actions', href: '/priorities/' }
      : { title: toFrame ? `Choisissez une action pour « ${toFrame.pillar} »` : 'Choisissez vos premières actions', detail: 'Une action, un responsable et une date suffisent pour démarrer.', label: 'Choisir mes actions', href: '/priorities/' },
    5: { title: 'Produisez votre première synthèse', detail: 'Vous avez une action prouvée : montrez-la à vos clients et partenaires.', label: 'Ouvrir ma synthèse', href: '/report/' },
  };
  const restart: JourneyNext = { title: 'Préparez le cycle suivant', detail: 'Votre plan est terminé et prouvé. Un nouveau diagnostic mesurera vos progrès.', label: 'Refaire le diagnostic', href: '/diagnostic/' };
  const next = (current && opening[current.id]) ?? nextInPlan(cycle) ?? restart;
  return { done, doneCount: done.filter(Boolean).length, current, next };
}

/** Vrai si la suite du parcours se fait sur la page déjà ouverte. */
export const isHere = (pathname: string, next: JourneyNext) => next.href.startsWith(`${pathname.replace(/\/$/, '')}/`);

/** Étape à laquelle appartient une page de l'espace. */
export function stepOfPage(pathname: string): JourneyStep | null {
  const pages: Record<string, number> = {
    '/company': 1, '/diagnostic': 2, '/priorities': 3, '/atelier': 3, '/actions': 4, '/proofs': 4, '/report': 5, '/progress': 5, '/client-requests': 5,
  };
  return journeySteps[pages[pathname.replace(/\/$/, '')] - 1] ?? null;
}
