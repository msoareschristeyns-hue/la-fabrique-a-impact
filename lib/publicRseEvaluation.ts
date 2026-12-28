const themes = [
  {
    questions: [0, 1, 2],
    pillar: 'Stratégie & gouvernance',
    title: 'Structurer le pilotage RSE',
    action: 'Nommer un référent et fixer un point mensuel avec la direction.',
    indicator: 'Un référent désigné et un premier point planifié.',
  },
  {
    questions: [3, 4],
    pillar: 'Environnement',
    title: 'Suivre les consommations',
    action: 'Rassembler les factures d’électricité des trois derniers mois et relever les kWh.',
    indicator: 'Trois relevés mensuels saisis dans un tableau.',
  },
  {
    questions: [5, 6, 7, 9],
    pillar: 'Social & conditions de travail',
    title: 'Améliorer les pratiques sociales',
    action: 'Demander à l’équipe quel problème de conditions de travail ou de sécurité traiter en premier.',
    indicator: 'Un problème retenu et une action attribuée.',
  },
  {
    questions: [8],
    pillar: 'Achats responsables',
    title: 'Intégrer un critère RSE dans les achats',
    action: 'Choisir une famille d’achats et tester un critère vérifiable lors de la prochaine consultation.',
    indicator: 'Un critère documenté dans une consultation.',
  },
  {
    questions: [10],
    pillar: 'Ancrage territorial',
    title: 'Renforcer les liens avec le territoire',
    action: 'Contacter un partenaire local pour définir une action commune, par exemple accueillir un stagiaire.',
    indicator: 'Un contact établi et une piste d’action définie.',
  },
];

export function getPublicRseEvaluation(answers: readonly number[]) {
  const total = answers.reduce((sum, answer) => sum + Math.max(answer, 0), 0);
  const score = Math.round(total / (answers.length * 3) * 100);
  const maturity = getMaturity(score);
  const scoredThemes = themes.map(theme => ({
    ...theme,
    average: theme.questions.reduce((sum, index) => sum + answers[index], 0) / theme.questions.length,
  }));
  const priorities = [...scoredThemes]
    .sort((a, b) => a.average - b.average)
    .slice(0, 3);

  return { score, maturity, priorities, themes: scoredThemes };
}

function getMaturity(score: number) {
  if (score < 26) return {
    title: 'À initier',
    text: 'Votre démarche RSE est encore peu structurée. L’enjeu est de poser des bases simples et de choisir quelques priorités concrètes.',
  };
  if (score < 51) return {
    title: 'En construction',
    text: 'Des pratiques existent déjà. Le prochain cap consiste à les structurer et à choisir les sujets à traiter en premier.',
  };
  if (score < 76) return {
    title: 'Engagée',
    text: 'Plusieurs sujets sont déjà traités. Vous pouvez renforcer le pilotage, les preuves et la cohérence d’ensemble.',
  };
  return {
    title: 'Structurée',
    text: 'Votre entreprise dispose de bases solides. Le prochain enjeu est de mesurer les effets, de consolider les preuves et d’intégrer la RSE aux décisions stratégiques.',
  };
}
