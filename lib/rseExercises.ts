export const exercises = [
  {
    slug: 'duerp',
    modelId: '04-01',
    modelLabel: 'Trame DUERP',
    title: 'Évaluer un risque professionnel',
    button: 'Évaluer mon premier risque',
    duration: '20 min',
    objective: 'Observez une situation avec un collègue, puis choisissez une mesure de prévention à tester.',
    pillar: 'Social & conditions de travail',
    measureHint: 'Ex. Déplacer le point de scan pour éviter la traversée de l’allée',
    proof: 'Observation du poste après la mise en place de la mesure',
    fields: [
      { key: 'situation', label: 'Situation de travail observée', hint: 'Où, à quel moment, pour quelle activité et avec quelles personnes exposées ?' },
      { key: 'risque', label: 'Risque et protections existantes', hint: 'Décrivez le danger, le dommage possible et les protections réellement en place.' },
      { key: 'controle', label: 'Vérification envisagée', hint: 'Comment observerez-vous que la mesure réduit le risque dans les conditions réelles de travail ?' },
    ],
  },
  {
    slug: 'priorites-rse',
    modelId: '01-04',
    modelLabel: 'Grille des enjeux prioritaires',
    title: 'Choisir ses trois priorités RSE',
    button: 'Choisir mes trois priorités',
    duration: '15 min',
    objective: 'Partagez vos observations avec un collègue et retenez trois sujets sur lesquels votre entreprise peut agir.',
    pillar: 'Stratégie & gouvernance',
    measureHint: 'Ex. Rassembler les justificatifs de traçabilité des cinq références les plus demandées',
    proof: 'Résultat du premier test ou compte rendu de la revue',
    fields: [
      { key: 'enjeux', label: 'Cinq enjeux repérés', hint: 'Notez un enjeu par ligne et indiquez le fait qui vous a conduit à le retenir.' },
      { key: 'priorites', label: 'Trois priorités retenues', hint: 'Expliquez en une phrase l’importance de chaque priorité pour les personnes, l’environnement ou l’entreprise.' },
      { key: 'premiere', label: 'Priorité à traiter en premier', hint: 'Indiquez le sujet retenu et la raison de commencer par celui-ci.' },
    ],
  },
  {
    slug: 'tableau-de-bord-rse',
    modelId: '08-01',
    modelLabel: 'Tableau de bord RSE',
    title: 'Construire son premier indicateur RSE',
    button: 'Construire mon premier indicateur',
    duration: '10 min',
    objective: 'Partez d’une décision à prendre et définissez un indicateur simple pour l’éclairer.',
    pillar: 'Stratégie & gouvernance',
    measureHint: 'Ex. Suivre chaque mois les kilomètres par intervention',
    proof: 'Première mesure documentée avec sa source',
    fields: [
      { key: 'decision', label: 'Priorité et décision à prendre', hint: 'Que voulez-vous décider et sur quel sujet ?' },
      { key: 'indicateur', label: 'Indicateur, unité et source', hint: 'Écrivez ce que vous mesurez, comment et avec quelles données.' },
      { key: 'revue', label: 'Suivi et prochaine revue', hint: 'Précisez la fréquence, la personne qui actualise la donnée et le moment où vous la relirez.' },
    ],
  },
] as const;

export type RseExercise = typeof exercises[number];
export type ExerciseAnswers = Record<string, string>;

export function exerciseFor(slug: string | null | undefined) {
  return exercises.find(exercise => exercise.slug === slug);
}

export const exercisesPath = '/exercices-rse/';
export const exerciseHref = (exercise: RseExercise) => exercisesPath + '?exercice=' + exercise.slug;

const exercisePrefix = 'exercice-rse-';
export const exerciseWorkspaceSlug = (exercise: RseExercise) => exercisePrefix + exercise.slug;
export const isExerciseWorkspace = (slug: string) => slug.startsWith(exercisePrefix);

export const exerciseAnswerLimit = 1500;

export function cleanExerciseAnswers(exercise: RseExercise, values: unknown): ExerciseAnswers {
  const given = values && typeof values === 'object' ? values as Record<string, unknown> : {};
  return Object.fromEntries(exercise.fields.map(({ key }) => {
    const value = given[key];
    return [key, typeof value === 'string' ? value.trim().slice(0, exerciseAnswerLimit) : ''];
  }));
}

export function exercisePlanNotes(exercise: RseExercise, answers: ExerciseAnswers) {
  return exercise.fields.flatMap(({ key, label }) => answers[key]
    ? [label + '\n' + answers[key]]
    : []).join('\n\n');
}
