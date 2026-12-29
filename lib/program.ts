/** Module « Ma démarche pas à pas » : les dix étapes du socle commun. */

export type ProgramDocument = {
  title: string;
  href: string;
  /** Identifiant d'enregistrement. Absent pour les documents Word, qui sont téléchargés sans être conservés ici. */
  slug?: string;
};

export type ProgramStep = {
  id: number;
  title: string;
  goal: string;
  why: string;
  video: string;
  /** L'ordre sert de clé d'enregistrement : ajouter une tâche à la fin, ne jamais les déplacer. */
  tasks: string[];
  documents: ProgramDocument[];
  proof: string;
  link: { label: string; href: string };
};

const catalog = (id: string, title: string): ProgramDocument => ({ title, slug: `catalog-${id}`, href: `/library/catalog/editor/?id=${id}` });
const template = (slug: string, title: string): ProgramDocument => ({ title, slug, href: `/library/template/?slug=${slug}&mode=edit` });
const word = (id: string, title: string): ProgramDocument => ({ title, href: `/library/generateur/?modele=${id}` });

export const programSteps: ProgramStep[] = [
  {
    id: 1, title: 'Engager la direction', goal: 'La direction dit pourquoi elle lance la démarche et ce qu’elle y consacre.',
    why: 'Sans un engagement clair, la RSE passe après les urgences. Quelques phrases signées donnent une direction à toute l’équipe.',
    video: 'Pourquoi se lancer dans la RSE quand on est une petite entreprise ?',
    tasks: ['Écrire les deux ou trois raisons de lancer la démarche', 'Décider du temps et des moyens que vous pouvez y consacrer', 'Signer l’engagement et le faire connaître à l’équipe'],
    documents: [template('comprendre-rse', 'Note de cadrage RSE'), catalog('02-007', 'Engagement formel de la direction')],
    proof: 'L’engagement daté et signé par la direction.', link: { label: 'Voir mon entreprise', href: '/company/' },
  },
  {
    id: 2, title: 'Nommer un pilote', goal: 'Une personne suit la démarche et dispose du temps nécessaire.',
    why: 'Quand tout le monde est responsable, personne ne relance. Le pilote coordonne, mais ne fait pas tout à la place des autres.',
    video: 'Le référent RSE : son rôle, son temps et ses limites',
    tasks: ['Choisir une personne volontaire', 'Convenir avec elle de sa mission et de son temps', 'Fixer un point régulier avec la direction'],
    documents: [template('gouvernance-rse', 'Fiche de gouvernance RSE'), catalog('02-013', 'Fiche de fonction du référent RSE')],
    proof: 'La fiche de fonction signée par la direction et le référent.', link: { label: 'Voir mes actions', href: '/actions/' },
  },
  {
    id: 3, title: 'Écouter les parties prenantes', goal: 'Vous savez ce que vos salariés, clients et fournisseurs attendent de vous.',
    why: 'Vos parties prenantes voient des sujets que vous ne voyez pas. Quelques échanges évitent d’agir à côté des vrais besoins.',
    video: 'Écouter ses parties prenantes sans y passer des semaines',
    tasks: ['Lister les personnes et groupes qui comptent pour l’entreprise', 'Interroger au moins un salarié, un client et un fournisseur', 'Noter ce qui revient le plus souvent'],
    documents: [template('parties-prenantes', 'Cartographie des parties prenantes'), catalog('03-006', 'Questionnaire parties prenantes')],
    proof: 'La synthèse des réponses, sans citer de nom.', link: { label: 'Voir les demandes clients', href: '/client-requests/' },
  },
  {
    id: 4, title: 'Confirmer ses priorités', goal: 'Trois sujets sont retenus, et chacun sait pourquoi.',
    why: 'Le diagnostic propose trois priorités. Ce que vous venez d’entendre permet de les confirmer ou d’en discuter avant d’agir.',
    video: 'Choisir trois priorités RSE, et accepter de laisser le reste pour plus tard',
    tasks: ['Relire les trois priorités du diagnostic', 'Les comparer aux attentes entendues à l’étape 3', 'Valider les trois sujets avec la direction'],
    documents: [word('03', 'Grille des enjeux prioritaires')],
    proof: 'La grille remplie ou le compte rendu de la décision.', link: { label: 'Ouvrir mes priorités', href: '/priorities/' },
  },
  {
    id: 5, title: 'Fixer ses objectifs', goal: 'Chaque priorité a un point de départ, une cible et une date.',
    why: 'Un objectif chiffré permet de savoir si vous avancez. « Faire mieux » ne se vérifie pas.',
    video: 'Écrire un objectif RSE simple et vérifiable',
    tasks: ['Mesurer la situation de départ pour chaque priorité', 'Fixer une cible réaliste et une date', 'Noter d’où viennent les chiffres'],
    documents: [catalog('02-016', 'Objectifs RSE annuels et pluriannuels')],
    proof: 'Le document des objectifs validé par la direction.', link: { label: 'Ouvrir mes priorités', href: '/priorities/' },
  },
  {
    id: 6, title: 'Écrire ses engagements', goal: 'Vos promesses sont écrites, réalistes et faciles à partager.',
    why: 'Clients et salariés doivent pouvoir lire ce que vous promettez. N’écrivez que ce que vous pouvez montrer ou tenir bientôt.',
    video: 'Politique ou charte RSE : laquelle écrire, et que mettre dedans ?',
    tasks: ['Choisir les engagements que vous pouvez tenir', 'Ajouter un exemple concret pour chacun', 'Faire relire le texte par deux ou trois collègues', 'Faire signer et diffuser le document'],
    documents: [word('07', 'Politique RSE'), catalog('02-002', 'Charte RSE')],
    proof: 'La politique ou la charte signée, avec sa date de diffusion.', link: { label: 'Voir mes documents', href: '/workspace/' },
  },
  {
    id: 7, title: 'Construire son plan', goal: 'Chaque action a un responsable, une date et les moyens prévus.',
    why: 'Un plan court et suivi vaut mieux qu’une longue liste oubliée. Commencez par une action pour chaque priorité.',
    video: 'Construire un plan d’action RSE qui tient dans l’agenda',
    tasks: ['Choisir une première action pour chaque priorité', 'Désigner un responsable et une date', 'Estimer le temps et le coût'],
    documents: [word('04', 'Plan d’action RSE'), catalog('02-017', 'Budget RSE')],
    proof: 'Le plan daté et le budget validé.', link: { label: 'Ouvrir mon plan', href: '/actions/' },
  },
  {
    id: 8, title: 'Embarquer l’équipe', goal: 'Chacun connaît les priorités et sait comment participer.',
    why: 'Les bonnes idées viennent souvent du terrain. Une présentation de quinze minutes suffit pour ouvrir la discussion.',
    video: 'Présenter la RSE à son équipe en quinze minutes',
    tasks: ['Présenter les priorités et la première action', 'Recueillir les questions et les idées', 'Répondre aux idées et annoncer la suite'],
    documents: [template('engager-collaborateurs', 'Plan d’engagement collaborateurs'), catalog('02-021', 'Présentation de la démarche à l’équipe')],
    proof: 'La date de la réunion, son support et les idées retenues.', link: { label: 'Voir mes actions', href: '/actions/' },
  },
  {
    id: 9, title: 'Agir et prouver', goal: 'Une première action est terminée et sa preuve est validée.',
    why: 'Une action sans trace est difficile à montrer à un client. Gardez la preuve au moment où vous agissez.',
    video: 'Qu’est-ce qu’une bonne preuve RSE ?',
    tasks: ['Terminer une première action', 'Déposer la preuve et la relier à l’action', 'Faire vérifier la preuve par un responsable'],
    documents: [catalog('12-029', 'Guide : qu’est-ce qu’une bonne preuve ?'), word('06', 'Registre des preuves')],
    proof: 'Au moins une preuve validée dans votre espace.', link: { label: 'Ouvrir mes preuves', href: '/proofs/' },
  },
  {
    id: 10, title: 'Mesurer et valoriser', goal: 'Vous montrez vos résultats, y compris ce qui reste à faire.',
    why: 'Un résultat mesuré aide à décider de la suite. Il rend aussi vos réponses aux clients plus solides.',
    video: 'Parler de sa démarche RSE sans en faire trop',
    tasks: ['Comparer les résultats aux objectifs', 'Produire une synthèse à partager', 'Choisir ce que vous améliorerez l’année suivante'],
    documents: [word('05', 'Tableau de bord RSE'), template('reporting-rse', 'Trame de synthèse RSE')],
    proof: 'La synthèse datée et les chiffres qui l’appuient.', link: { label: 'Ouvrir ma synthèse', href: '/report/' },
  },
];

/** L'avancement est rangé avec les documents de l'entreprise, sous ce nom réservé. */
export const programSlug = 'ma-demarche';
export const programTitle = 'Ma démarche pas à pas';

/** Une tâche cochée garde sa date ; une tâche décochée disparaît. */
export type ProgramProgress = Record<string, string>;
export const taskKey = (step: ProgramStep, index: number) => `${step.id}-${index + 1}`;
export const doneTasks = (step: ProgramStep, progress: ProgramProgress) => step.tasks.filter((_, index) => progress[taskKey(step, index)]).length;
export const isStepDone = (step: ProgramStep, progress: ProgramProgress) => doneTasks(step, progress) === step.tasks.length;

/** Bloc de contenu réservé aux vidéos d'une étape du module. */
export const programBlock = (id: number) => `socle-${id}`;
export const isProgramBlock = (block: string | null | undefined) => !!block?.startsWith('socle-');
export const programBlocks = programSteps.map(step => [programBlock(step.id), `Étape ${step.id} · ${step.title}`]);
