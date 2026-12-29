/** Module « Ma démarche pas à pas » : huit grandes étapes, dont six piliers, découpées en thèmes. */

export type ProgramDocument = {
  title: string;
  /** Absent tant que le document n'existe pas encore dans la plateforme. */
  href?: string;
  /** Identifiant d'enregistrement. Absent pour les documents Word, qui sont téléchargés sans être conservés ici. */
  slug?: string;
  /** ready : document rédigé ; outline : trame générale du catalogue ; soon : à écrire. */
  state: 'ready' | 'outline' | 'soon';
  essential?: boolean;
  /** Mention d'obligation affichée telle quelle, et effectif à partir duquel elle s'applique. */
  duty?: { label: string; from: number };
};

export type ProgramTheme = {
  /** Clé d'enregistrement et emplacement des vidéos : ne jamais la modifier. */
  id: string;
  title: string;
  video: string;
  why: string;
  /** L'ordre sert de clé d'enregistrement : ajouter une tâche à la fin, ne jamais les déplacer. */
  tasks: string[];
  documents: ProgramDocument[];
  proof: string;
  indicator: string;
  link?: { label: string; href: string };
};

export type ProgramStep = {
  id: number;
  title: string;
  goal: string;
  /** Pilier du diagnostic auquel l'étape correspond. */
  pillar?: string;
  themes: ProgramTheme[];
};

type Level = Pick<ProgramDocument, 'essential' | 'duty'>;
const template = (slug: string, title: string, level?: Level): ProgramDocument => ({ title, slug, href: `/library/template/?slug=${slug}&mode=edit`, state: 'ready', ...level });
const word = (id: string, title: string, level?: Level): ProgramDocument => ({ title, href: `/library/generateur/?modele=${id}`, state: 'ready', ...level });
const written = (id: string, title: string, level?: Level): ProgramDocument => ({ title, slug: `catalog-${id}`, href: `/library/catalog/editor/?id=${id}`, state: 'ready', ...level });
const outline = (id: string, title: string, level?: Level): ProgramDocument => ({ ...written(id, title, level), state: 'outline' });
const soon = (title: string, level?: Level): ProgramDocument => ({ title, state: 'soon', ...level });

const essential: Level = { essential: true };
const duty = (label: string, from = 1): Level => ({ duty: { label, from } });
const always = duty('Obligatoire dès le premier salarié');

const actions = { label: 'Voir mes actions', href: '/actions/' };
const priorities = { label: 'Ouvrir mes priorités', href: '/priorities/' };
const proofs = { label: 'Ouvrir mes preuves', href: '/proofs/' };
const clients = { label: 'Voir les demandes clients', href: '/client-requests/' };
const report = { label: 'Ouvrir ma synthèse', href: '/report/' };

export const programSteps: ProgramStep[] = [
  {
    id: 1, title: 'Tirer les grandes lignes', goal: 'Votre diagnostic devient un cap clair et un plan que vous pouvez tenir.',
    themes: [
      {
        id: 'comprendre', title: 'Comprendre la démarche', video: 'Pourquoi se lancer dans la RSE quand on est une petite entreprise ?',
        why: 'Savoir pourquoi vous vous lancez évite que la RSE passe après les urgences.',
        tasks: ['Relire les résultats du diagnostic', 'Écrire les deux ou trois raisons de lancer la démarche', 'Décider du temps et des moyens que vous pouvez y consacrer'],
        documents: [word('01', 'Fiche d’identité RSE'), template('comprendre-rse', 'Note de cadrage RSE', essential), soon('Synthèse du diagnostic')],
        proof: 'La note de cadrage validée par la direction.', indicator: 'Taux de réponse au diagnostic', link: { label: 'Voir mon diagnostic', href: '/diagnostic/' },
      },
      {
        id: 'ecouter', title: 'Écouter son entourage', video: 'Écouter ses parties prenantes sans y passer des semaines',
        why: 'Vos salariés, clients et fournisseurs voient des sujets que vous ne voyez pas.',
        tasks: ['Lister les personnes et groupes qui comptent pour l’entreprise', 'Interroger au moins un salarié, un client et un fournisseur', 'Noter ce qui revient le plus souvent'],
        documents: [template('parties-prenantes', 'Cartographie des parties prenantes'), written('03-006', 'Questionnaire parties prenantes'), outline('03-007', 'Compte rendu de consultation')],
        proof: 'La synthèse des réponses, sans citer de nom.', indicator: 'Nombre de personnes consultées', link: clients,
      },
      {
        id: 'priorites', title: 'Choisir ses priorités', video: 'Choisir trois priorités RSE, et accepter de laisser le reste pour plus tard',
        why: 'Le diagnostic propose trois priorités. Vos échanges permettent de les confirmer ou d’en discuter.',
        tasks: ['Relire les trois priorités du diagnostic', 'Les comparer aux attentes entendues', 'Valider les trois sujets avec la direction'],
        documents: [word('03', 'Grille des enjeux prioritaires', essential)],
        proof: 'La grille datée et validée.', indicator: 'Trois priorités retenues', link: priorities,
      },
      {
        id: 'cap', title: 'Fixer le cap', video: 'Écrire un objectif RSE simple et vérifiable',
        why: 'Un objectif chiffré permet de savoir si vous avancez. « Faire mieux » ne se vérifie pas.',
        tasks: ['Mesurer la situation de départ pour chaque priorité', 'Fixer une cible réaliste et une date', 'Noter d’où viennent les chiffres'],
        documents: [written('02-016', 'Objectifs RSE annuels et pluriannuels', essential)],
        proof: 'Les objectifs signés par la direction.', indicator: 'Part d’objectifs chiffrés et datés', link: priorities,
      },
      {
        id: 'plan', title: 'Bâtir le plan', video: 'Construire un plan d’action RSE qui tient dans l’agenda',
        why: 'Un plan court et suivi vaut mieux qu’une longue liste oubliée.',
        tasks: ['Choisir une première action pour chaque priorité', 'Désigner un responsable et une date', 'Estimer le temps et le coût'],
        documents: [word('04', 'Plan d’action RSE', essential), written('02-017', 'Budget RSE')],
        proof: 'Le plan daté, avec un responsable pour chaque action.', indicator: 'Part d’actions menées dans les délais', link: { label: 'Ouvrir mon plan', href: '/actions/' },
      },
    ],
  },
  {
    id: 2, title: 'Stratégie et gouvernance', pillar: 'Stratégie & gouvernance', goal: 'Chacun sait qui décide, qui pilote et quelles règles l’entreprise se donne.',
    themes: [
      {
        id: 'pilotage', title: 'Organiser le pilotage', video: 'Le référent RSE : son rôle, son temps et ses limites',
        why: 'Quand tout le monde est responsable, personne ne relance. Une personne coordonne, avec l’appui de la direction.',
        tasks: ['Signer l’engagement de la direction', 'Choisir une personne volontaire pour suivre la démarche', 'Convenir de sa mission, de son temps et d’un point régulier'],
        documents: [written('02-007', 'Engagement formel de la direction', essential), written('02-013', 'Fiche de fonction du référent RSE'), template('gouvernance-rse', 'Fiche de gouvernance RSE'), outline('02-012', 'Matrice des rôles et responsabilités RSE')],
        proof: 'L’engagement daté et signé.', indicator: 'Temps réservé au référent, en heures par mois',
      },
      {
        id: 'engagements', title: 'Affirmer ses engagements', video: 'Politique ou charte RSE : laquelle écrire, et que mettre dedans ?',
        why: 'Clients et salariés doivent pouvoir lire ce que vous promettez. N’écrivez que ce que vous pouvez tenir.',
        tasks: ['Choisir les engagements que vous pouvez tenir', 'Ajouter un exemple concret pour chacun', 'Faire signer et diffuser le document'],
        documents: [word('07', 'Politique RSE', essential), written('02-002', 'Charte RSE'), template('entreprise-mission', 'Canevas raison d’être & mission')],
        proof: 'La politique signée, avec sa date de diffusion.', indicator: 'Part de l’équipe informée',
      },
      {
        id: 'equipe', title: 'Embarquer l’équipe', video: 'Présenter la RSE à son équipe en quinze minutes',
        why: 'Les bonnes idées viennent souvent du terrain. Une courte présentation suffit pour ouvrir la discussion.',
        tasks: ['Présenter les priorités et la première action', 'Recueillir les questions et les idées', 'Répondre aux idées et annoncer la suite'],
        documents: [written('02-021', 'Présentation de la démarche à l’équipe', essential), template('engager-collaborateurs', 'Plan d’engagement collaborateurs')],
        proof: 'La feuille de présence et les idées retenues.', indicator: 'Taux de participation', link: actions,
      },
      {
        id: 'ethique', title: 'Éthique et anticorruption', video: 'Cadeaux, conflits d’intérêts : où est la limite ?',
        why: 'Une règle simple, connue à l’avance, protège l’entreprise et les personnes.',
        tasks: ['Repérer les situations à risque dans votre activité', 'Écrire la règle pour les cadeaux et les invitations', 'Dire à qui parler en cas de doute'],
        documents: [word('08', 'Code éthique'), outline('04-005', 'Procédure cadeaux et invitations'), outline('04-007', 'Politique conflits d’intérêts'), outline('04-015', 'Procédure d’alerte éthique', duty('Obligatoire dès 50 salariés', 50))],
        proof: 'Le code remis à l’équipe.', indicator: 'Part de salariés sensibilisés',
      },
      {
        id: 'obligations', title: 'Risques et obligations', video: 'Repérer les règles qui vous concernent vraiment',
        why: 'Les règles dépendent de votre taille et de votre métier. Une liste à jour évite les oublis.',
        tasks: ['Lister les règles liées à votre effectif et à votre activité', 'Noter ce qui est fait et ce qui manque', 'Faire vérifier les points incertains par un spécialiste'],
        documents: [word('09', 'Registre de conformité', essential), template('cadre-rse', 'Registre des exigences RSE'), soon('Calendrier des obligations')],
        proof: 'Le registre à jour.', indicator: 'Part d’exigences vérifiées',
      },
      {
        id: 'revue', title: 'Suivre et décider', video: 'Faire le point RSE en trente minutes par trimestre',
        why: 'Un rendez-vous court et régulier garde la démarche vivante.',
        tasks: ['Fixer les quatre dates de l’année', 'Regarder les actions, les résultats et les blocages', 'Écrire les décisions prises'],
        documents: [outline('02-018', 'Revue de direction RSE'), outline('02-015', 'Registre des décisions RSE')],
        proof: 'Le compte rendu de la revue.', indicator: 'Nombre de revues par an', link: actions,
      },
    ],
  },
  {
    id: 3, title: 'Environnement', pillar: 'Environnement', goal: 'Vous connaissez vos principaux impacts et vous réduisez ceux qui comptent le plus.',
    themes: [
      {
        id: 'impacts', title: 'Connaître ses impacts', video: 'Où se cache l’impact de votre activité ?',
        why: 'L’impact principal n’est pas toujours celui qu’on imagine. Regardez avant d’agir.',
        tasks: ['Faire le tour des locaux, des achats et des déplacements', 'Repérer les trois impacts les plus importants', 'Choisir une première action'],
        documents: [word('10', 'Diagnostic environnemental', essential), outline('08-001', 'Politique environnementale'), outline('08-005', 'Plan d’action environnemental')],
        proof: 'Le diagnostic rempli et daté.', indicator: 'Part d’impacts suivis par une action', link: actions,
      },
      {
        id: 'energie', title: 'Énergie', video: 'Réduire sa facture avant d’investir',
        why: 'Les premiers gains viennent souvent des réglages et des habitudes.',
        tasks: ['Réunir douze mois de factures', 'Repérer les appareils et les horaires qui consomment le plus', 'Tester un réglage pendant un mois et comparer'],
        documents: [word('11', 'Suivi des consommations d’énergie', essential), outline('08-021', 'Plan de sobriété énergétique')],
        proof: 'Les factures d’énergie.', indicator: 'Consommation en kWh par an',
      },
      {
        id: 'carbone', title: 'Carbone', video: 'Le bilan carbone expliqué simplement',
        why: 'Un ordre de grandeur suffit pour savoir où agir en premier.',
        tasks: ['Lister vos sources d’émissions', 'Réunir les données déjà disponibles', 'Calculer un premier résultat en notant vos sources'],
        documents: [template('carbone', 'Plan de collecte carbone'), outline('08-010', 'Bilan des émissions de gaz à effet de serre', duty('Obligatoire au-delà de 500 salariés', 501)), outline('08-017', 'Trajectoire de réduction carbone')],
        proof: 'Les données et le calcul, avec leurs sources.', indicator: 'Tonnes de CO₂ équivalent par an',
      },
      {
        id: 'climat', title: 'Chaleur et climat', video: 'Fortes chaleurs : protéger l’équipe et l’activité',
        why: 'Les épisodes de chaleur touchent aussi les bureaux, les ateliers et les livraisons.',
        tasks: ['Évaluer le risque de chaleur pour chaque poste', 'Prévoir l’eau, les pauses et l’adaptation des horaires', 'Reporter ces mesures dans le document unique'],
        documents: [written('08-029', 'Fiche fortes chaleurs et risques climatiques', duty('Risque à évaluer dans le document unique'))],
        proof: 'Le risque évalué et les mesures affichées.', indicator: 'Part de postes exposés équipés',
      },
      {
        id: 'deplacements', title: 'Déplacements et livraisons', video: 'Rouler moins, livrer mieux',
        why: 'Regrouper les trajets fait gagner du temps, du carburant et de l’argent.',
        tasks: ['Relever les trajets d’un mois ordinaire', 'Repérer ceux à regrouper ou à éviter', 'Tester une nouvelle organisation'],
        documents: [template('logistique-responsable', 'Plan d’amélioration logistique'), outline('08-025', 'Politique déplacements professionnels'), outline('08-024', 'Plan de mobilité', duty('Parfois obligatoire dès 50 salariés', 50))],
        proof: 'Le relevé des trajets.', indicator: 'Kilomètres ou litres de carburant par an',
      },
      {
        id: 'dechets', title: 'Déchets et réemploi', video: 'Le meilleur déchet est celui qu’on évite',
        why: 'Trier est utile, mais acheter moins et réutiliser l’est davantage.',
        tasks: ['Lister vos déchets et leur destination', 'Vérifier les règles de tri et de suivi qui vous concernent', 'Choisir un déchet à éviter ou à réemployer'],
        documents: [template('economie-circulaire', 'Canevas d’expérimentation circulaire'), outline('09-008', 'Registre des déchets', duty('Obligatoire selon vos déchets', Infinity)), outline('09-011', 'Plan de réduction des déchets')],
        proof: 'Le registre et les bons d’enlèvement.', indicator: 'Kilos de déchets et part valorisée',
      },
      {
        id: 'eau', title: 'Eau, pollution et biodiversité', video: 'Trois sujets oubliés, même au bureau',
        why: 'Produits d’entretien, fuites ou espaces verts : de petits gestes comptent aussi.',
        tasks: ['Relever la consommation d’eau et chercher les fuites', 'Lister les produits dangereux et leur stockage', 'Regarder ce que vos sites changent pour la nature'],
        documents: [outline('09-002', 'Diagnostic consommation d’eau'), outline('09-024', 'Inventaire des substances chimiques'), outline('09-030', 'Diagnostic biodiversité')],
        proof: 'Les factures d’eau et l’inventaire à jour.', indicator: 'Mètres cubes d’eau par an',
      },
    ],
  },
  {
    id: 4, title: 'Social et conditions de travail', pillar: 'Social & conditions de travail', goal: 'L’équipe travaille en sécurité, elle est écoutée et elle peut évoluer.',
    themes: [
      {
        id: 'securite', title: 'Santé et sécurité', video: 'Le document unique : un outil utile, pas un classeur',
        why: 'Les personnes qui font le travail connaissent les risques. Partez de leur quotidien.',
        tasks: ['Observer chaque poste avec la personne concernée', 'Noter les risques et les mesures dans le document unique', 'Choisir les premières actions et les dater'],
        documents: [word('12', 'Trame DUERP', always), written('07-003', 'Plan d’actions de prévention', duty('Obligatoire dès le premier salarié, programme annuel dès 50')), outline('07-007', 'Registre incidents et presqu’accidents'), outline('07-008', 'Fiche d’analyse d’accident')],
        proof: 'Le document unique daté.', indicator: 'Nombre d’accidents et de jours d’arrêt',
      },
      {
        id: 'qvct', title: 'Qualité de vie au travail', video: 'Repérer la surcharge avant l’arrêt de travail',
        why: 'La fatigue et la surcharge se voient souvent avant l’arrêt, à condition d’en parler.',
        tasks: ['Interroger l’équipe de façon anonyme', 'Partager les résultats avec elle', 'Choisir une amélioration à essayer'],
        documents: [outline('07-021', 'Baromètre QVCT'), outline('07-020', 'Plan d’action QVCT'), outline('06-009', 'Charte droit à la déconnexion', duty('À partir de 50 salariés, à défaut d’accord', 50))],
        proof: 'Les résultats anonymes du baromètre.', indicator: 'Taux d’absentéisme',
      },
      {
        id: 'egalite', title: 'Égalité et inclusion', video: 'Recruter et promouvoir sans biais',
        why: 'Des critères écrits aident à décider sur les compétences, et à le montrer.',
        tasks: ['Écrire les critères avant chaque recrutement', 'Comparer les salaires à poste équivalent', 'Corriger un écart ou un obstacle repéré'],
        documents: [outline('06-022', 'Politique de non-discrimination'), outline('06-021', 'Politique égalité professionnelle', duty('Plan à partir de 50 salariés, à défaut d’accord', 50)), outline('06-027', 'Politique handicap et inclusion')],
        proof: 'Les critères de recrutement écrits.', indicator: 'Écart de rémunération entre femmes et hommes',
      },
      {
        id: 'respect', title: 'Respect au travail', video: 'Harcèlement : reconnaître, réagir, protéger',
        why: 'Chacun doit savoir ce qui est interdit et à qui parler, avant qu’un problème arrive.',
        tasks: ['Afficher les règles et les contacts utiles', 'Désigner une personne à qui parler', 'Expliquer à l’équipe comment un signalement est traité'],
        documents: [written('06-023', 'Politique de lutte contre le harcèlement', essential), outline('06-024', 'Procédure de signalement du harcèlement')],
        proof: 'L’information affichée.', indicator: 'Part de l’équipe informée',
      },
      {
        id: 'competences', title: 'Compétences', video: 'Préparer les métiers de demain dans une petite équipe',
        why: 'Si une seule personne sait faire, l’entreprise est fragile.',
        tasks: ['Lister les savoir-faire indispensables', 'Prévoir les entretiens de parcours professionnel', 'Choisir les formations de l’année'],
        documents: [written('06-034', 'Trame d’entretien de parcours professionnel', always), outline('06-032', 'Matrice de compétences'), outline('06-031', 'Plan de formation')],
        proof: 'Les entretiens signés : la première année, puis tous les quatre ans.', indicator: 'Heures de formation par salarié',
      },
      {
        id: 'accueil', title: 'Accueillir et fidéliser', video: 'Réussir les premières semaines d’un nouveau salarié',
        why: 'Les premières semaines comptent beaucoup dans l’envie de rester.',
        tasks: ['Préparer le poste avant l’arrivée', 'Prévoir un point après une semaine et après un mois', 'Demander à la personne ce qui a manqué'],
        documents: [word('13', 'Tableau de bord RH'), outline('06-002', 'Livret d’accueil'), outline('06-012', 'Liste de contrôle d’intégration')],
        proof: 'La liste d’intégration remplie.', indicator: 'Taux de départs',
      },
    ],
  },
  {
    id: 5, title: 'Achats responsables', pillar: 'Achats responsables', goal: 'Vos achats suivent des règles claires et vos fournisseurs savent ce que vous attendez.',
    themes: [
      {
        id: 'fournisseurs', title: 'Connaître ses fournisseurs', video: 'Quels fournisseurs regarder en premier ?',
        why: 'Inutile de tous les examiner. Quelques fournisseurs concentrent l’essentiel des dépenses ou des risques.',
        tasks: ['Lister vos principaux fournisseurs', 'Repérer ceux dont vous dépendez ou qui présentent un risque', 'Choisir les trois à regarder en premier'],
        documents: [template('vigilance-fournisseurs', 'Cartographie des risques fournisseurs')],
        proof: 'La cartographie datée.', indicator: 'Part des achats couverte',
      },
      {
        id: 'regles-achat', title: 'Fixer ses règles d’achat', video: 'Acheter responsable sans acheter plus cher ?',
        why: 'Le prix d’achat ne dit pas tout : l’usage, l’entretien et la durée de vie coûtent aussi.',
        tasks: ['Choisir trois règles simples', 'Les expliquer aux personnes qui achètent', 'Les appliquer au prochain achat important'],
        documents: [word('14', 'Charte achats responsables', essential), outline('05-011', 'Politique achats responsables')],
        proof: 'La charte diffusée aux acheteurs.', indicator: 'Part d’acheteurs sensibilisés',
      },
      {
        id: 'criteres-achat', title: 'Choisir avec des critères RSE', video: 'Deux questions RSE à ajouter à vos devis',
        why: 'Un critère annoncé dès le départ permet de comparer les offres équitablement.',
        tasks: ['Choisir deux questions adaptées à l’achat', 'Les ajouter à la demande de devis', 'Garder la trace du choix final'],
        documents: [outline('05-017', 'Critères RSE dans les consultations'), outline('05-018', 'Grille de sélection fournisseurs')],
        proof: 'La grille remplie pour un achat.', indicator: 'Part d’achats avec un critère RSE',
      },
      {
        id: 'attentes', title: 'Partager ses attentes', video: 'Parler RSE à un fournisseur sans le braquer',
        why: 'Un fournisseur avance mieux quand la demande est claire et réaliste.',
        tasks: ['Expliquer votre démarche en quelques phrases', 'Envoyer la charte aux fournisseurs choisis', 'Écouter leurs difficultés'],
        documents: [word('15', 'Charte fournisseurs'), outline('05-028', 'Clauses RSE contractuelles')],
        proof: 'Les chartes signées.', indicator: 'Part de fournisseurs signataires',
      },
      {
        id: 'evaluer', title: 'Évaluer et accompagner', video: 'Évaluer un petit fournisseur sans l’accabler',
        why: 'Quelques questions utiles valent mieux qu’un long formulaire sans réponse.',
        tasks: ['Envoyer un questionnaire court', 'Relire les réponses et demander les preuves utiles', 'Convenir d’une amélioration et d’une date'],
        documents: [outline('05-016', 'Questionnaire RSE fournisseurs'), outline('05-019', 'Grille de notation RSE fournisseurs'), outline('05-027', 'Plan d’actions correctives fournisseur')],
        proof: 'Les questionnaires reçus.', indicator: 'Part de fournisseurs évalués',
      },
      {
        id: 'paiement', title: 'Droits humains et paiement', video: 'Ce qui se joue derrière un prix très bas',
        why: 'Un prix trop bas peut cacher de mauvaises conditions de travail. Un paiement tardif fragilise un petit fournisseur.',
        tasks: ['Repérer les achats venant de secteurs ou de pays à risque', 'Mesurer votre délai de paiement réel', 'Corriger les retards répétés'],
        documents: [outline('05-003', 'Cartographie des risques droits humains'), outline('05-036', 'Politique délais de paiement')],
        proof: 'Le relevé des dates de paiement.', indicator: 'Délai moyen de paiement, en jours',
      },
    ],
  },
  {
    id: 6, title: 'Ancrage territorial', pillar: 'Ancrage territorial', goal: 'Votre entreprise est utile autour d’elle et peut le montrer.',
    themes: [
      {
        id: 'territoire', title: 'Connaître son territoire', video: 'Votre entreprise compte pour ses voisins',
        why: 'Beaucoup d’acteurs locaux cherchent des entreprises avec qui avancer.',
        tasks: ['Lister les acteurs proches : mairie, écoles, associations, entreprises', 'Rencontrer au moins l’un d’eux', 'Choisir un besoin auquel vous pouvez répondre'],
        documents: [outline('10-014', 'Politique engagement territorial'), soon('Carte des acteurs locaux')],
        proof: 'La carte remplie.', indicator: 'Nombre d’acteurs rencontrés',
      },
      {
        id: 'local', title: 'Acheter et recruter local', video: 'Local ne veut pas toujours dire plus cher',
        why: 'Un partenaire proche est souvent plus réactif, et les trajets sont plus courts.',
        tasks: ['Mesurer la part actuelle de vos achats locaux', 'Demander un devis à un fournisseur proche', 'Partager vos offres d’emploi avec les acteurs locaux'],
        documents: [outline('10-019', 'Plan d’action emploi et achats locaux')],
        proof: 'La liste des fournisseurs locaux.', indicator: 'Part des achats locaux',
      },
      {
        id: 'insertion', title: 'Emploi et insertion', video: 'Travailler avec une structure d’insertion',
        why: 'Une commande ou un accueil peut aider une personne à retrouver un emploi.',
        tasks: ['Repérer une structure d’insertion proche', 'Choisir une prestation ou un accueil possible', 'Faire le bilan après la première expérience'],
        documents: [soon('Fiche partenariat insertion')],
        proof: 'Le contrat ou la commande.', indicator: 'Heures d’insertion par an',
      },
      {
        id: 'partenariats', title: 'Écoles et associations', video: 'Un partenariat utile aux deux',
        why: 'Un partenariat dure quand chacun sait ce qu’il apporte et ce qu’il reçoit.',
        tasks: ['Choisir un partenaire en lien avec votre métier', 'Écrire les engagements de chacun', 'Fixer un point de bilan'],
        documents: [outline('10-018', 'Registre des partenariats associatifs'), soon('Convention de partenariat')],
        proof: 'La convention signée.', indicator: 'Nombre de partenariats actifs',
      },
      {
        id: 'mecenat', title: 'Mécénat', video: 'Donner de l’argent, du temps ou un savoir-faire',
        why: 'Un don utile répond à un besoin précis, même s’il est modeste.',
        tasks: ['Choisir la cause et le type de don', 'Vérifier les règles fiscales avec votre comptable', 'Garder les reçus et les attestations'],
        documents: [outline('10-015', 'Politique mécénat'), outline('10-016', 'Registre des dons et partenariats'), outline('10-017', 'Plan de mécénat de compétences')],
        proof: 'Les reçus et les attestations.', indicator: 'Euros ou heures donnés par an',
      },
      {
        id: 'contribution', title: 'Mesurer sa contribution', video: 'Montrer son utilité locale sans gonfler les chiffres',
        why: 'Quelques chiffres sourcés sont plus crédibles qu’une grande promesse.',
        tasks: ['Compter les emplois et les achats sur votre territoire', 'Ajouter un exemple concret', 'Noter les sources et les limites'],
        documents: [outline('10-020', 'Mesure de l’impact territorial')],
        proof: 'Le bilan annuel, avec ses sources.', indicator: 'Emplois et achats sur le territoire',
      },
    ],
  },
  {
    id: 7, title: 'Clients et marché', pillar: 'Clients & marché', goal: 'Vous répondez vite aux clients, avec des preuves et des mots justes.',
    themes: [
      {
        id: 'questionnaires', title: 'Répondre aux questionnaires', video: 'Répondre une fois, réutiliser dix fois',
        why: 'Les clients posent souvent les mêmes questions. Vos réponses validées vous font gagner du temps.',
        tasks: ['Réunir les questions déjà reçues', 'Relier chaque réponse à une preuve', 'Faire valider les réponses avant l’envoi'],
        documents: [template('csrd', 'Matrice des demandes clients'), word('16', 'Grille de réponse au questionnaire client'), word('17', 'Export de réponses validées pour le client'), soon('Sommaire du dossier de preuves')],
        proof: 'Des réponses reliées à une pièce.', indicator: 'Part de réponses prouvées', link: clients,
      },
      {
        id: 'communiquer', title: 'Communiquer honnêtement', video: 'Écoblanchiment : les mots à éviter',
        why: 'Des mots vagues comme « vert » ou « écologique » peuvent tromper et vous exposer.',
        tasks: ['Relire votre site et vos brochures', 'Retirer ou préciser les promesses vagues', 'Associer une preuve à chaque affirmation'],
        documents: [template('marketing-responsable', 'Grille de validation des allégations', essential), outline('10-011', 'Charte communication responsable')],
        proof: 'Les affirmations relues, avec leurs sources.', indicator: 'Part d’affirmations prouvées',
      },
      {
        id: 'satisfaction', title: 'Satisfaction et réclamations', video: 'Une réclamation bien traitée fidélise',
        why: 'Une réclamation montre où progresser, si elle est notée et suivie.',
        tasks: ['Dire aux clients comment vous contacter', 'Noter chaque réclamation et sa réponse', 'Corriger la cause la plus fréquente'],
        documents: [outline('10-002', 'Charte client'), outline('10-003', 'Procédure de gestion des réclamations'), outline('10-004', 'Registre des réclamations')],
        proof: 'Le registre à jour.', indicator: 'Délai moyen de réponse, en jours',
      },
      {
        id: 'offre', title: 'Offre plus durable', video: 'Améliorer un produit sans tout réinventer',
        why: 'Une petite amélioration sur une offre très vendue peut compter plus qu’un nouveau produit.',
        tasks: ['Choisir un produit ou un service', 'Repérer l’étape qui pèse le plus', 'Tester une amélioration avec un client'],
        documents: [soon('Fiche d’amélioration d’un produit ou service'), outline('09-020', 'Analyse du cycle de vie')],
        proof: 'La comparaison avant et après.', indicator: 'Part de l’offre améliorée',
      },
      {
        id: 'accessibilite', title: 'Accessibilité', video: 'Votre site et votre accueil sont-ils ouverts à tous ?',
        why: 'Un accès plus simple profite à tous vos clients. Des règles précises existent selon votre activité.',
        tasks: ['Tester l’accès à vos locaux et à votre site', 'Vérifier les règles qui vous concernent', 'Corriger un premier obstacle'],
        documents: [outline('10-013', 'Politique accessibilité des produits et services')],
        proof: 'Le contrôle du site et des locaux.', indicator: 'Part d’obstacles corrigés',
      },
      {
        id: 'donnees', title: 'Protéger les données', video: 'RGPD : les réflexes d’une petite entreprise',
        why: 'Fichiers clients, paie ou candidatures : toutes les entreprises gèrent des données personnelles.',
        tasks: ['Lister les fichiers qui contiennent des données personnelles', 'Supprimer ce qui n’est plus utile', 'Vérifier qui peut y accéder'],
        documents: [written('11-004', 'Registre des traitements RGPD', always), outline('11-001', 'Politique de protection des données personnelles'), outline('11-005', 'Procédure de violation de données')],
        proof: 'Le registre à jour.', indicator: 'Part de traitements vérifiés',
      },
      {
        id: 'cyber', title: 'Cybersécurité', video: 'Un clic de trop : éviter la panne et le vol de données',
        why: 'Une sauvegarde qui n’a jamais été testée peut manquer le jour où vous en avez besoin.',
        tasks: ['Activer la double vérification sur les comptes importants', 'Tester la restauration d’une sauvegarde', 'Expliquer à l’équipe comment repérer un message suspect'],
        documents: [written('11-020', 'Fiche des réflexes de cybersécurité', essential), outline('11-009', 'Plan de continuité informatique')],
        proof: 'Le compte rendu du test de sauvegarde.', indicator: 'Nombre de tests de restauration par an',
      },
      {
        id: 'numerique', title: 'Numérique et IA', video: 'Utiliser l’IA sans mettre ses clients en danger',
        why: 'L’équipe utilise peut-être déjà des outils d’IA. Mieux vaut fixer des règles simples.',
        tasks: ['Demander à l’équipe quels outils elle utilise', 'Dire quelles données ne doivent jamais y entrer', 'Prévoir une relecture humaine'],
        documents: [outline('11-012', 'Charte numérique responsable'), outline('11-014', 'Charte IA'), outline('11-015', 'Registre des usages IA')],
        proof: 'La liste des usages déclarés.', indicator: 'Part d’usages d’IA validés',
      },
    ],
  },
  {
    id: 8, title: 'Mesurer et valoriser', goal: 'Vous montrez vos résultats, y compris ce qui reste à faire.',
    themes: [
      {
        id: 'prouver', title: 'Prouver', video: 'Qu’est-ce qu’une bonne preuve RSE ?',
        why: 'Une action sans trace est difficile à montrer à un client. Gardez la preuve au moment où vous agissez.',
        tasks: ['Terminer une première action', 'Déposer la preuve et la relier à l’action', 'Faire vérifier la preuve par un responsable'],
        documents: [word('06', 'Registre des preuves', essential), written('12-029', 'Guide : qu’est-ce qu’une bonne preuve ?')],
        proof: 'Au moins une preuve validée dans votre espace.', indicator: 'Part d’actions prouvées', link: proofs,
      },
      {
        id: 'mesurer', title: 'Mesurer', video: 'Cinq indicateurs suffisent pour piloter',
        why: 'Peu d’indicateurs, mais suivis, valent mieux qu’un grand tableau vide.',
        tasks: ['Choisir cinq indicateurs au plus', 'Noter la source et la période de chaque chiffre', 'Comparer les résultats aux objectifs'],
        documents: [word('05', 'Tableau de bord RSE', essential), outline('12-002', 'Référentiel des indicateurs RSE')],
        proof: 'Le tableau de bord, avec ses sources.', indicator: 'Part d’indicateurs à jour', link: { label: 'Voir mes résultats', href: '/progress/' },
      },
      {
        id: 'valoriser', title: 'Valoriser', video: 'Parler de sa démarche RSE sans en faire trop',
        why: 'Dire aussi ce qui reste à faire rend votre message plus crédible.',
        tasks: ['Choisir trois résultats prouvés', 'Produire une synthèse à partager', 'La faire relire avant de la diffuser'],
        documents: [template('reporting-rse', 'Trame de synthèse RSE', essential), outline('12-005', 'Rapport RSE')],
        proof: 'La synthèse datée et validée.', indicator: 'Nombre de clients informés', link: report,
      },
      {
        id: 'reconnaissance', title: 'Viser une reconnaissance', video: 'EcoVadis, VSME, labels : que choisir ?',
        why: 'Un label demande du temps et un budget. Choisissez-le si vos clients le demandent ou s’il vous aide à progresser.',
        tasks: ['Demander à vos principaux clients ce qu’ils attendent', 'Comparer le coût, le temps et l’utilité', 'Réunir les pièces déjà disponibles'],
        documents: [template('vsme', 'Dossier VSME interne'), word('18', 'Préparation EcoVadis Ratings'), outline('12-016', 'Table de correspondance ISO 26000')],
        proof: 'Le dossier de préparation.', indicator: 'Part de pièces réunies',
      },
      {
        id: 'suite', title: 'Préparer l’année suivante', video: 'Refaire son diagnostic et mesurer le chemin',
        why: 'La démarche avance par boucles : chaque année, on mesure, on garde ce qui marche et on choisit la suite.',
        tasks: ['Refaire le diagnostic', 'Comparer les deux résultats', 'Choisir ce que vous améliorerez l’année suivante'],
        documents: [outline('12-028', 'Plan d’amélioration continue')],
        proof: 'Le nouveau diagnostic.', indicator: 'Écart de score sur un an', link: { label: 'Refaire mon diagnostic', href: '/diagnostic/' },
      },
    ],
  },
];

export const programThemes = programSteps.flatMap(step => step.themes);

/** Documents de départ : essentiels, ou obligatoires pour cet effectif. Effectif inconnu : on retient le premier salarié. */
export const isCore = (item: ProgramDocument, employees: number | null) => !!item.essential || (!!item.duty && item.duty.from <= Math.max(employees ?? 1, 1));

/** L'avancement est rangé avec les documents de l'entreprise, sous ce nom réservé. */
export const programSlug = 'ma-demarche';
export const programTitle = 'Ma démarche pas à pas';

/** Une tâche cochée garde sa date ; une tâche décochée disparaît. */
export type ProgramProgress = Record<string, string>;
export const taskKey = (theme: ProgramTheme, index: number) => `${theme.id}-${index + 1}`;
export const skipKey = (theme: ProgramTheme) => `${theme.id}-sans-objet`;
export const doneTasks = (theme: ProgramTheme, progress: ProgramProgress) => theme.tasks.filter((_, index) => progress[taskKey(theme, index)]).length;
/** Seuls les thèmes des piliers sans document de départ peuvent être écartés. */
export const canSkip = (step: ProgramStep, theme: ProgramTheme, employees: number | null) => !!step.pillar && !theme.documents.some(item => isCore(item, employees));
export const isThemeDone = (theme: ProgramTheme, progress: ProgramProgress) => !!progress[skipKey(theme)] || doneTasks(theme, progress) === theme.tasks.length;
export const doneThemes = (step: ProgramStep, progress: ProgramProgress) => step.themes.filter(theme => isThemeDone(theme, progress)).length;
export const isStepDone = (step: ProgramStep, progress: ProgramProgress) => doneThemes(step, progress) === step.themes.length;

/** Ordre conseillé : les grandes lignes, les piliers prioritaires, les autres piliers, puis la mesure. */
export function suggestedSteps(pillars: string[]): ProgramStep[] {
  const rank = (step: ProgramStep) => {
    if (step.id === 1) return -1;
    if (!step.pillar) return 100;
    const index = pillars.indexOf(step.pillar);
    return index < 0 ? 10 + step.id : index;
  };
  return [...programSteps].sort((a, b) => rank(a) - rank(b));
}

/** Bloc de contenu réservé aux vidéos d'un thème du module. */
export const programBlock = (theme: ProgramTheme) => `socle-${theme.id}`;
export const isProgramBlock = (block: string | null | undefined) => !!block?.startsWith('socle-');
export const programBlocks = programSteps.flatMap(step => step.themes.map(theme => [programBlock(theme), `Étape ${step.id} · ${theme.title}`]));
