export type ProgramDocumentGuide = { purpose: string; fill: string };

export const stepDocumentGuides: Partial<Record<number, string>> = {
  1: 'Commencez par le cadrage, puis rassemblez les éléments qui justifient vos priorités. Le plan d’action reprend les décisions prises à la fin de l’étape.',
  2: 'Formalisez d’abord qui décide et quels engagements s’appliquent. Complétez les procédures et les documents de suivi au rythme des décisions de votre entreprise.',
  3: 'Relevez d’abord les données et les impacts. Préparez ensuite les plans de réduction à partir des écarts et des premiers essais.',
  4: 'Commencez par les documents qui servent à prévenir les risques ou à organiser le travail. Prenez appui sur les situations observées avec l’équipe.',
  5: 'Repérez les fournisseurs et achats prioritaires avant de préparer les critères, les échanges et le suivi des améliorations.',
  6: 'Identifiez un partenaire et un besoin concret. Gardez ensuite les pièces qui décrivent l’accord, l’action menée et son résultat.',
  7: 'Rassemblez les demandes et les preuves existantes. Utilisez les trames de ce pilier pour traiter les écarts observés dans la relation client.',
  8: 'Rangez d’abord les preuves et définissez vos indicateurs. Utilisez ces éléments pour rédiger une synthèse ou préparer une évaluation demandée.',
};

export const firstDocumentByTheme: Partial<Record<string, string>> = {
  'comprendre': 'Note de cadrage RSE',
  'ecouter': 'Cartographie des parties prenantes',
  'priorites': 'Grille des enjeux prioritaires',
  'cap': 'Objectifs RSE annuels et pluriannuels',
  'plan': 'Plan d’action RSE',
  'pilotage': 'Engagement formel de la direction',
  'engagements': 'Politique RSE',
  'equipe': 'Présentation de la démarche à l’équipe',
  'ethique': 'Code éthique',
  'obligations': 'Registre de conformité',
  'revue': 'Revue de direction RSE',
  'impacts': 'Diagnostic environnemental',
  'energie': 'Suivi des consommations d’énergie',
  'carbone': 'Plan de collecte carbone',
  'climat': 'Fiche fortes chaleurs et risques climatiques',
  'deplacements': 'Plan d’amélioration logistique',
  'dechets': 'Canevas d’expérimentation circulaire',
  'eau': 'Diagnostic consommation d’eau',
  'securite': 'Trame DUERP',
  'qvct': 'Baromètre QVCT',
  'egalite': 'Politique de non-discrimination',
  'respect': 'Politique de lutte contre le harcèlement',
  'competences': 'Trame d’entretien de parcours professionnel',
  'accueil': 'Liste de contrôle d’intégration',
  'fournisseurs': 'Cartographie des risques fournisseurs',
  'regles-achat': 'Charte achats responsables',
  'criteres-achat': 'Critères RSE dans les consultations',
  'attentes': 'Charte fournisseurs',
  'evaluer': 'Questionnaire RSE fournisseurs',
  'paiement': 'Politique délais de paiement',
  'territoire': 'Carte des acteurs locaux',
  'local': 'Plan d’action emploi et achats locaux',
  'insertion': 'Fiche partenariat insertion',
  'partenariats': 'Registre des partenariats associatifs',
  'mecenat': 'Politique mécénat',
  'contribution': 'Mesure de l’impact territorial',
  'questionnaires': 'Matrice des demandes clients',
  'communiquer': 'Grille de validation des allégations',
  'satisfaction': 'Registre des réclamations',
  'offre': 'Fiche d’amélioration d’un produit ou service',
  'accessibilite': 'Politique accessibilité des produits et services',
  'donnees': 'Registre des traitements RGPD',
  'cyber': 'Fiche des réflexes de cybersécurité',
  'numerique': 'Registre des usages IA',
  'prouver': 'Registre des preuves',
  'mesurer': 'Tableau de bord RSE',
  'valoriser': 'Trame de synthèse RSE',
  'reconnaissance': 'Dossier VSME interne',
  'suite': 'Plan d’amélioration continue',
};

export const documentGuides: Partial<Record<string, ProgramDocumentGuide>> = {
  // comprendre
  'Fiche d’identité RSE': {
    purpose: 'Avoir une fiche de référence sur l’entreprise pour les autres documents RSE.',
    fill: 'Reprenez la raison sociale, les sites, l’activité, l’effectif et le contact RSE. Datez les chiffres avant de réutiliser la fiche.',
  },
  'Note de cadrage RSE': {
    purpose: 'Poser le point de départ de la démarche et garder une trace des décisions de la direction.',
    fill: 'Commencez dans « Cadrer ma démarche RSE » avec les motivations, le périmètre, le référent et les moyens. Complétez la note quand les priorités et les objectifs sont fixés.',
  },
  'Synthèse du diagnostic': {
    purpose: 'Garder une vue courte des résultats et expliquer les sujets à traiter.',
    fill: 'Relevez la date, le périmètre et les trois priorités du diagnostic. Ajoutez un constat et une décision pour chacune.',
  },
  // ecouter
  'Cartographie des parties prenantes': {
    purpose: 'Choisir qui consulter et sur quels sujets.',
    fill: 'Indiquez pour chaque groupe ses attentes, son influence, l’effet de votre activité et le mode de dialogue retenu. Commencez par trois interlocuteurs.',
  },
  'Questionnaire parties prenantes': {
    purpose: 'Poser des questions comparables aux salariés, clients et fournisseurs.',
    fill: 'Adaptez quelques questions au public interrogé. Demandez un fait concret, une difficulté et une amélioration souhaitée. Précisez comment les réponses seront utilisées.',
  },
  'Compte rendu de consultation': {
    purpose: 'Transformer les échanges en constats et décisions utiles.',
    fill: 'Datez la consultation, indiquez les groupes interrogés et synthétisez les points récurrents. Notez les décisions, puis retirez les données personnelles inutiles.',
  },
  // priorites
  'Grille des enjeux prioritaires': {
    purpose: 'Comparer les enjeux et justifier le choix de vos trois priorités.',
    fill: 'Pour chaque sujet, notez l’effet observé, les attentes, l’urgence et votre capacité à agir. Gardez une raison écrite pour les sujets retenus ou reportés.',
  },
  // cap
  'Objectifs RSE annuels et pluriannuels': {
    purpose: 'Traduire chaque priorité en objectif mesurable à court ou moyen terme.',
    fill: 'Inscrivez la situation de départ, la cible, l’échéance et le responsable. Précisez l’unité, le périmètre et la source du chiffre.',
  },
  // plan
  'Plan d’action RSE': {
    purpose: 'Transformer vos priorités en actions suivies par l’équipe.',
    fill: 'Renseignez une ligne par action avec le résultat attendu, le responsable, la date et l’indicateur. Commencez par une action par priorité.',
  },
  'Budget RSE': {
    purpose: 'Vérifier que le plan tient dans le temps et le budget disponibles.',
    fill: 'Estimez les heures internes, les achats et les prestations par action. Notez le coût prévu, la décision de financement et le réel lorsqu’il est connu.',
  },
  // pilotage
  'Engagement formel de la direction': {
    purpose: 'Formaliser le soutien de la direction et les moyens qu’elle accorde.',
    fill: 'Indiquez le périmètre, quelques engagements réalistes, le référent et les moyens choisis. Faites dater et valider l’engagement.',
  },
  'Fiche de fonction du référent RSE': {
    purpose: 'Donner au référent un rôle et du temps reconnus par l’équipe.',
    fill: 'Précisez ses missions, le temps prévu, son interlocuteur et les décisions qui lui sont déléguées. Validez la fiche avec la personne.',
  },
  'Fiche de gouvernance RSE': {
    purpose: 'Indiquer qui décide, qui coordonne et quand les sujets sont revus.',
    fill: 'Nommez le sponsor, le pilote et les contributeurs. Inscrivez les dates de suivi et les arbitrages réservés à la direction.',
  },
  'Matrice des rôles et responsabilités RSE': {
    purpose: 'Lever les doublons ou les zones sans responsable dans le plan.',
    fill: 'Listez les actions majeures. Indiquez pour chacune qui exécute, qui décide et qui est consulté ou informé.',
  },
  // engagements
  'Politique RSE': {
    purpose: 'Expliquer ce que l’entreprise s’engage à améliorer et comment elle le suivra.',
    fill: 'Reprenez les enjeux retenus. Pour chaque engagement, précisez le périmètre, un repère de suivi et la fréquence de revue. Faites valider la version.',
  },
  'Charte RSE': {
    purpose: 'Donner à l’équipe des repères simples pour appliquer les engagements.',
    fill: 'Gardez les engagements utiles à votre activité. Ajoutez un exemple concret et indiquez qui contacter en cas de difficulté.',
  },
  'Canevas raison d’être & mission': {
    purpose: 'Travailler la contribution de l’entreprise et les personnes qui en bénéficient.',
    fill: 'Décrivez son utilité en une phrase, précisez les publics concernés, puis associez un objectif et un indicateur aux contributions retenues.',
  },
  // equipe
  'Présentation de la démarche à l’équipe': {
    purpose: 'Présenter la première action RSE et lancer la discussion avec l’équipe.',
    fill: 'Insérez la situation de départ, les priorités et l’action testée. Ajoutez une question à poser à l’équipe et la date du prochain point.',
  },
  'Plan d’engagement collaborateurs': {
    purpose: 'Garder une trace des contributions de l’équipe et des suites données.',
    fill: 'Notez la priorité, le message, la façon de participer, la date et le responsable. Après l’échange, inscrivez la décision prise.',
  },
  // ethique
  'Code éthique': {
    purpose: 'Fixer des règles de conduite qui aident à décider dans les situations courantes.',
    fill: 'Retenez les situations de votre métier, donnez un exemple de comportement attendu et nommez le contact interne en cas de doute.',
  },
  'Procédure cadeaux et invitations': {
    purpose: 'Savoir comment réagir à un cadeau ou une invitation professionnelle.',
    fill: 'Décrivez les situations à signaler, qui valide et où garder la décision. Illustrez la règle par une situation d’achat ou de vente.',
  },
  'Politique conflits d’intérêts': {
    purpose: 'Repérer et gérer l’influence d’un intérêt personnel sur une décision.',
    fill: 'Définissez les cas à déclarer, le contact et la décision possible, comme confier la validation à une autre personne. Gardez une trace limitée au nécessaire.',
  },
  'Procédure d’alerte éthique': {
    purpose: 'Organiser un canal de signalement et la prise en charge d’une alerte.',
    fill: 'Indiquez les canaux, les personnes habilitées et les étapes de traitement. Faites vérifier l’adaptation du dispositif à l’entreprise avant diffusion.',
  },
  // obligations
  'Registre de conformité': {
    purpose: 'Suivre les points de conformité et retrouver les justificatifs.',
    fill: 'Commencez par les règles vérifiées et pertinentes. Notez la source, le site, le justificatif, la personne chargée du suivi et l’échéance.',
  },
  'Registre des exigences RSE': {
    purpose: 'Rassembler les demandes réglementaires, contractuelles et volontaires qui touchent la RSE.',
    fill: 'Pour chaque exigence, indiquez son origine, son applicabilité, l’action nécessaire et la personne chargée du suivi.',
  },
  'Calendrier des obligations': {
    purpose: 'Prévoir les dates de contrôle et de mise à jour.',
    fill: 'Partez des échéances confirmées dans le registre. Ajoutez une date, un rappel, un responsable et le document à renouveler.',
  },
  // revue
  'Revue de direction RSE': {
    purpose: 'Préparer une revue qui débouche sur des arbitrages.',
    fill: 'Rassemblez les actions, résultats et blocages. En réunion, notez les décisions, le responsable et la date de suivi.',
  },
  'Registre des décisions RSE': {
    purpose: 'Retrouver l’origine d’une décision et vérifier qu’elle a été appliquée.',
    fill: 'Inscrivez la date, le sujet, la décision, les personnes responsables et l’échéance. Mettez à jour le statut lors du prochain point.',
  },
  // impacts
  'Diagnostic environnemental': {
    purpose: 'Repérer les impacts environnementaux à mesurer en premier.',
    fill: 'Listez vos sites, usages et flux. Pour les trois postes les plus visibles, ajoutez une donnée de départ et une personne qui connaît la source.',
  },
  'Politique environnementale': {
    purpose: 'Fixer l’orientation environnementale de l’entreprise.',
    fill: 'Reprenez les impacts observés, choisissez deux ou trois engagements vérifiables et précisez leur périmètre et leur suivi.',
  },
  'Plan d’action environnemental': {
    purpose: 'Mettre en œuvre les premières réductions d’impact.',
    fill: 'Pour chaque impact retenu, notez l’action, la valeur de départ, l’objectif, le responsable et la date de mesure.',
  },
  // energie
  'Suivi des consommations d’énergie': {
    purpose: 'Voir évoluer les consommations d’énergie et repérer les écarts.',
    fill: 'Relevez les kWh par site et par mois. Notez les changements d’horaires, de production ou de météo qui aident à expliquer l’écart.',
  },
  'Plan de sobriété énergétique': {
    purpose: 'Organiser et mesurer les essais de sobriété.',
    fill: 'Listez quelques réglages à tester, leur période, les personnes chargées du suivi et la mesure avant/après. Validez les essais avec les responsables concernés.',
  },
  // carbone
  'Plan de collecte carbone': {
    purpose: 'Organiser la collecte de données avant de calculer les émissions.',
    fill: 'Pour chaque poste, indiquez l’unité, la période, la source et le responsable. Commencez par les données physiques déjà accessibles.',
  },
  'Bilan des émissions de gaz à effet de serre': {
    purpose: 'Structurer l’inventaire des émissions et documenter les estimations.',
    fill: 'Précisez le périmètre, les données, les facteurs d’émission et leurs sources. Identifiez les postes manquants et faites vérifier le résultat si un bilan formel est requis.',
  },
  'Trajectoire de réduction carbone': {
    purpose: 'Transformer les résultats carbone en cibles suivies dans le temps.',
    fill: 'Choisissez une année de référence, une trajectoire et des actions par poste. Précisez les hypothèses, le responsable et la fréquence de mesure.',
  },
  // climat
  'Fiche fortes chaleurs et risques climatiques': {
    purpose: 'Préparer les mesures à appliquer quand la chaleur gêne le travail.',
    fill: 'Repérez les postes et horaires exposés, puis indiquez les mesures prévues, qui les déclenche et où les consignes sont communiquées.',
  },
  // deplacements
  'Plan d’amélioration logistique': {
    purpose: 'Tester une amélioration de livraison et mesurer son effet.',
    fill: 'Choisissez un flux, relevez les kilomètres ou le taux de remplissage, puis notez le test, la cible et la mesure après l’essai.',
  },
  'Politique déplacements professionnels': {
    purpose: 'Donner des repères pour organiser les déplacements professionnels.',
    fill: 'Décrivez les trajets concernés, les options à comparer et comment arbitrer selon le délai, le coût et les contraintes de service.',
  },
  'Plan de mobilité': {
    purpose: 'Étudier les déplacements domicile-travail et les solutions accessibles.',
    fill: 'Recueillez les pratiques et contraintes de façon proportionnée. Priorisez une mesure possible, un responsable et un indicateur de suivi.',
  },
  // dechets
  'Canevas d’expérimentation circulaire': {
    purpose: 'Passer d’une idée de réemploi, de réparation ou de prévention à un essai.',
    fill: 'Choisissez un flux, décrivez le problème, le partenaire et l’essai. Fixez un repère, comme les kilos de matière évités.',
  },
  'Registre des déchets': {
    purpose: 'Retracer la collecte des déchets et retrouver les justificatifs.',
    fill: 'Relevez le type de déchet, la date, la quantité, le prestataire et la destination lorsqu’elle est connue. Associez la pièce de suivi disponible.',
  },
  'Plan de réduction des déchets': {
    purpose: 'Choisir les flux de déchets à réduire et suivre les résultats.',
    fill: 'Notez les volumes de départ, la cause, l’action testée et un indicateur. Fixez une date pour refaire la mesure.',
  },
  // eau
  'Diagnostic consommation d’eau': {
    purpose: 'Comprendre où l’eau est consommée et repérer les écarts.',
    fill: 'Rassemblez les relevés par site et comparez des périodes proches. Notez les usages importants, les écarts inexpliqués et les points à contrôler.',
  },
  'Inventaire des substances chimiques': {
    purpose: 'Savoir quels produits sont présents et où retrouver leurs informations.',
    fill: 'Listez les produits, quantités, emplacements et usages. Reliez chaque ligne à sa fiche de données de sécurité disponible et signalez les pièces à vérifier.',
  },
  'Diagnostic biodiversité': {
    purpose: 'Repérer les interactions entre le site et les milieux qui l’entourent.',
    fill: 'Décrivez les surfaces, écoulements, espaces verts et travaux prévus. Notez les observations locales et les points qui nécessitent un avis spécialisé.',
  },
  // securite
  'Trame DUERP': {
    purpose: 'Consigner les risques professionnels et orienter les mesures de prévention.',
    fill: 'Décrivez les situations par unité de travail avec les personnes concernées. Indiquez les risques, les mesures existantes et les actions à suivre.',
  },
  'Plan d’actions de prévention': {
    purpose: 'Donner une suite opérationnelle aux risques relevés dans le DUERP.',
    fill: 'Reprenez les risques prioritaires. Pour chaque mesure, précisez le responsable, le délai, les moyens nécessaires et la façon de vérifier son efficacité.',
  },
  'Registre incidents et presqu’accidents': {
    purpose: 'Repérer les situations récurrentes avant qu’un incident plus grave survienne.',
    fill: 'Notez la date, le lieu, les circonstances factuelles et la mesure immédiate. Regroupez les cas similaires lors d’une revue.',
  },
  'Fiche d’analyse d’accident': {
    purpose: 'Comprendre ce qui a conduit à un accident et choisir des mesures adaptées.',
    fill: 'Reconstituez les faits et les conditions du travail. Identifiez les causes à vérifier, puis notez une mesure, un responsable et un délai.',
  },
  // qvct
  'Baromètre QVCT': {
    purpose: 'Repérer des difficultés d’organisation ou de charge à discuter avec l’équipe.',
    fill: 'Choisissez quelques questions ciblées et regroupez les réponses. Dans une petite équipe, évitez les restitutions qui permettraient d’identifier une personne.',
  },
  'Plan d’action QVCT': {
    purpose: 'Transformer les constats sur le travail en un essai à évaluer.',
    fill: 'Notez le problème, l’action proposée avec l’équipe, le délai d’essai, l’indicateur et la date du bilan.',
  },
  'Charte droit à la déconnexion': {
    purpose: 'Clarifier les usages des outils et les attentes hors horaires habituels.',
    fill: 'Précisez les créneaux, la gestion des urgences et les personnes à contacter. Adaptez ces règles à l’organisation et aux accords applicables.',
  },
  // egalite
  'Politique de non-discrimination': {
    purpose: 'Poser des critères professionnels communs et un moyen de signaler un problème.',
    fill: 'Précisez les décisions concernées, les critères à utiliser et le contact. Ajoutez un exemple de recrutement, de promotion ou de formation.',
  },
  'Politique égalité professionnelle': {
    purpose: 'Repérer les écarts et mettre en place des actions d’égalité professionnelle.',
    fill: 'Choisissez des données comparables, documentez les écarts et proposez une action suivie. Évitez les informations nominatives dans la restitution.',
  },
  'Politique handicap et inclusion': {
    purpose: 'Organiser l’accueil et la prise en compte des besoins d’aménagement.',
    fill: 'Décrivez comment signaler un besoin, qui coordonne la réponse et comment l’équipe vérifie qu’un aménagement fonctionne, en préservant la confidentialité.',
  },
  // respect
  'Politique de lutte contre le harcèlement': {
    purpose: 'Expliquer les comportements à prévenir et les contacts accessibles.',
    fill: 'Adaptez les exemples à vos situations de travail. Désignez les contacts, précisez où trouver la procédure et datez la diffusion à l’équipe.',
  },
  'Procédure de signalement du harcèlement': {
    purpose: 'Définir comment recevoir et traiter un signalement de harcèlement.',
    fill: 'Indiquez les canaux, le contact de recours, les personnes habilitées et les étapes de traitement. Faites vérifier la procédure avant diffusion.',
  },
  // competences
  'Trame d’entretien de parcours professionnel': {
    purpose: 'Préparer un échange sur l’évolution professionnelle et les besoins de développement.',
    fill: 'Reprenez le parcours, les souhaits, les compétences à développer et les suites convenues. Datez le compte rendu et précisez qui suit chaque décision.',
  },
  'Matrice de compétences': {
    purpose: 'Repérer les compétences qui dépendent d’une seule personne.',
    fill: 'Listez les tâches clés, notez qui maîtrise chacune et qui peut apprendre. Définissez un échelon de maîtrise observable au poste.',
  },
  'Plan de formation': {
    purpose: 'Programmer les formations en fonction des besoins de l’entreprise et de l’équipe.',
    fill: 'Pour chaque besoin, indiquez l’objectif, les personnes concernées, la solution choisie, le coût et la date d’évaluation.',
  },
  // accueil
  'Tableau de bord RH': {
    purpose: 'Suivre quelques chiffres RH et donner une base aux décisions d’accueil et de fidélisation.',
    fill: 'Renseignez l’effectif, les entrées, les sorties et les chiffres que vous pouvez mettre à jour. Précisez l’unité et la période.',
  },
  'Livret d’accueil': {
    purpose: 'Donner à la personne qui arrive les informations dont elle aura besoin.',
    fill: 'Ajoutez les contacts, règles utiles, accès et consignes de travail. Demandez à une recrue de signaler les éléments difficiles à retrouver.',
  },
  'Liste de contrôle d’intégration': {
    purpose: 'Vérifier que le poste et l’accompagnement sont prêts dès l’arrivée.',
    fill: 'Listez les accès, le matériel, les consignes et les rendez-vous de suivi. Indiquez qui coche chaque tâche et à quelle date.',
  },
  // fournisseurs
  'Cartographie des risques fournisseurs': {
    purpose: 'Identifier les fournisseurs à examiner en premier au regard des risques.',
    fill: 'Pour chaque fournisseur ou famille prioritaire, indiquez l’origine, les risques sociaux, environnementaux et éthiques, puis la vérification à faire.',
  },
  // regles-achat
  'Charte achats responsables': {
    purpose: 'Traduire les engagements d’achat responsable en règles utiles aux personnes qui achètent.',
    fill: 'Retenez quelques règles applicables, par exemple comparer la réparabilité. Précisez à quels achats elles s’appliquent et comment garder la trace du choix.',
  },
  'Politique achats responsables': {
    purpose: 'Définir les objectifs d’achat responsable et les responsabilités de suivi.',
    fill: 'Délimitez les familles d’achat concernées et indiquez comment les critères sont proposés, validés et revus.',
  },
  // criteres-achat
  'Critères RSE dans les consultations': {
    purpose: 'Rendre les critères RSE annoncés dans les devis compréhensibles et vérifiables.',
    fill: 'Sélectionnez deux critères liés au besoin. Précisez pour chacun la question à poser, la preuve attendue et la façon de comparer les réponses.',
  },
  'Grille de sélection fournisseurs': {
    purpose: 'Comparer les offres selon une méthode commune et expliquer l’arbitrage.',
    fill: 'Définissez les critères et leur poids avant l’analyse. Saisissez les réponses, notez les éléments vérifiés et conservez le motif du choix.',
  },
  // attentes
  'Charte fournisseurs': {
    purpose: 'Présenter vos attentes aux fournisseurs et ouvrir un échange.',
    fill: 'Sélectionnez les engagements pertinents, indiquez le contact et le délai, puis préparez une question à discuter en entretien.',
  },
  'Clauses RSE contractuelles': {
    purpose: 'Prévoir comment une attente RSE est suivie dans une relation contractuelle.',
    fill: 'Décrivez l’attente, la preuve et la fréquence de suivi dans la trame. Faites relire la clause selon le contrat et le fournisseur concernés.',
  },
  // evaluer
  'Questionnaire RSE fournisseurs': {
    purpose: 'Recueillir quelques informations RSE auprès des fournisseurs prioritaires.',
    fill: 'Sélectionnez les questions liées au risque de l’achat, indiquez les preuves demandées et testez le questionnaire avec un fournisseur.',
  },
  'Grille de notation RSE fournisseurs': {
    purpose: 'Utiliser les réponses fournisseurs pour décider où approfondir une vérification.',
    fill: 'Choisissez une échelle courte et notez la source de chaque appréciation. Indiquez les informations inconnues et les points à discuter.',
  },
  'Plan d’actions correctives fournisseur': {
    purpose: 'Suivre une amélioration convenue avec le fournisseur.',
    fill: 'Notez l’écart, la mesure proposée, les responsables des deux côtés, la date et la preuve de clôture attendue.',
  },
  // paiement
  'Cartographie des risques droits humains': {
    purpose: 'Repérer les achats qui méritent des questions sur les conditions de production.',
    fill: 'Notez les familles, les origines connues, le niveau de traçabilité et les signaux. Associez une vérification à chaque risque prioritaire.',
  },
  'Politique délais de paiement': {
    purpose: 'Organiser la validation des factures et réduire les retards de paiement.',
    fill: 'Décrivez le circuit de réception, de validation et de règlement. Nommez le responsable des blocages et suivez le taux de paiements à échéance.',
  },
  // territoire
  'Politique engagement territorial': {
    purpose: 'Choisir à quels besoins du territoire l’entreprise veut contribuer.',
    fill: 'Précisez la zone, les acteurs, les actions que l’entreprise peut mener et les moyens qu’elle souhaite y consacrer.',
  },
  'Carte des acteurs locaux': {
    purpose: 'Repérer rapidement les partenaires à rencontrer autour de vos sites.',
    fill: 'Dans un tableau, listez cinq acteurs, leur domaine, le besoin identifié et la suite de l’échange. Datez la dernière mise à jour.',
  },
  // local
  'Plan d’action emploi et achats locaux': {
    purpose: 'Choisir des actions réalistes pour développer les achats et l’emploi locaux.',
    fill: 'Définissez le périmètre, mesurez la situation de départ, puis proposez une action d’achat et une action de recrutement, chacune avec un responsable.',
  },
  // insertion
  'Fiche partenariat insertion': {
    purpose: 'Cadrer une première prestation ou un premier accueil avec une structure d’insertion.',
    fill: 'Écrivez le besoin, le rôle de chacun, la durée, la personne référente et la manière de faire le bilan après l’essai.',
  },
  // partenariats
  'Registre des partenariats associatifs': {
    purpose: 'Garder une vue des actions menées avec les associations et de leur résultat.',
    fill: 'Pour chaque partenariat, notez le contact, l’action, les contributions, les dates et le résultat observé.',
  },
  'Convention de partenariat': {
    purpose: 'Formaliser les engagements des partenaires avant une action commune.',
    fill: 'Précisez le projet, les apports, le calendrier, le contact de chaque partie et les modalités de bilan. Faites relire la version avant signature.',
  },
  // mecenat
  'Politique mécénat': {
    purpose: 'Définir les projets que l’entreprise soutient et les critères de choix.',
    fill: 'Précisez les types de soutien, l’enveloppe ou le temps disponible, les personnes qui valident et les justificatifs attendus.',
  },
  'Registre des dons et partenariats': {
    purpose: 'Retrouver les contributions versées ou réalisées et les pièces associées.',
    fill: 'Notez la date, le bénéficiaire, la nature du soutien et son montant ou son volume. Joignez le justificatif disponible.',
  },
  'Plan de mécénat de compétences': {
    purpose: 'Organiser une mission de mécénat de compétences et suivre sa réalisation.',
    fill: 'Décrivez le besoin de l’association, les compétences mobilisées, les heures prévues, la personne référente et le résultat à livrer.',
  },
  // contribution
  'Mesure de l’impact territorial': {
    purpose: 'Rendre votre contribution locale lisible à partir de chiffres et de faits.',
    fill: 'Définissez le périmètre et la période. Relevez les achats, les emplois ou les actions suivies et indiquez la source et les limites de chaque chiffre.',
  },
  // questionnaires
  'Matrice des demandes clients': {
    purpose: 'Regrouper les demandes RSE déjà reçues et anticiper les prochaines.',
    fill: 'Indiquez le client, la demande, sa fréquence et la preuve disponible. Notez l’information manquante ou la prochaine mise à jour.',
  },
  'Grille de réponse au questionnaire client': {
    purpose: 'Préparer une réponse traçable pour chaque question d’un client.',
    fill: 'Reprenez la formulation exacte, indiquez la réponse, sa période, le site concerné et la preuve. Faites relire les points sensibles.',
  },
  'Export de réponses validées pour le client': {
    purpose: 'Préparer une version des réponses validées que le client peut recevoir.',
    fill: 'Reprenez uniquement les réponses relues. Vérifiez le périmètre, la date et les pièces partageables, puis conservez la version envoyée.',
  },
  'Sommaire du dossier de preuves': {
    purpose: 'Aider à retrouver les pièces qui accompagnent les réponses au client.',
    fill: 'Listez chaque pièce avec son titre, sa date, son périmètre et la réponse correspondante. Vérifiez la version et les droits de partage.',
  },
  // communiquer
  'Grille de validation des allégations': {
    purpose: 'Vérifier une affirmation RSE avant de la publier.',
    fill: 'Inscrivez la phrase proposée, le fait démontré, le périmètre et la preuve. Rédigez la formulation validée en fonction de ces éléments.',
  },
  'Charte communication responsable': {
    purpose: 'Donner des règles communes à ceux qui rédigent des messages RSE.',
    fill: 'Précisez la façon de contrôler les chiffres, les photographies et les affirmations. Désignez la personne qui valide les messages avant diffusion.',
  },
  // satisfaction
  'Charte client': {
    purpose: 'Expliquer aux clients à quoi ils peuvent s’attendre dans la relation commerciale.',
    fill: 'Indiquez les engagements de service réalistes, les contacts, les modalités de retour et les délais que l’équipe peut tenir.',
  },
  'Procédure de gestion des réclamations': {
    purpose: 'Faire traiter les réclamations de manière cohérente.',
    fill: 'Décrivez les étapes de réception, de réponse, de résolution et de clôture. Précisez qui prend le relais quand le premier contact est absent.',
  },
  'Registre des réclamations': {
    purpose: 'Suivre les réclamations ouvertes et repérer celles qui reviennent.',
    fill: 'Notez la date, le motif, le responsable, la réponse et le statut. Limitez les données personnelles et regroupez les cas similaires.',
  },
  // offre
  'Fiche d’amélioration d’un produit ou service': {
    purpose: 'Préparer un essai d’amélioration ciblé sur une offre existante.',
    fill: 'Décrivez le produit ou service, le problème principal, l’amélioration à tester, le client volontaire et la mesure avant/après.',
  },
  'Analyse du cycle de vie': {
    purpose: 'Examiner l’impact d’une offre de la matière première à la fin d’usage.',
    fill: 'Définissez l’usage de référence, le périmètre et les données par étape. Notez les hypothèses et recourez à un appui compétent pour une analyse complète.',
  },
  // accessibilite
  'Politique accessibilité des produits et services': {
    purpose: 'Relier les obstacles d’accessibilité à des corrections concrètes.',
    fill: 'Décrivez les parcours testés, les obstacles observés, le résultat recherché et le responsable. Refaites le parcours après la correction.',
  },
  // donnees
  'Registre des traitements RGPD': {
    purpose: 'Recenser les traitements de données personnelles et retrouver les informations qui les décrivent.',
    fill: 'Pour chaque traitement, indiquez sa finalité, les données, les destinataires, la conservation et les mesures de protection. Commencez par les fichiers principaux.',
  },
  'Politique de protection des données personnelles': {
    purpose: 'Expliquer comment l’entreprise gère et protège les données selon les usages.',
    fill: 'Partez du registre, précisez les usages, les contacts, les accès et les règles de conservation à vérifier. Faites relire le document adapté au public visé.',
  },
  'Procédure de violation de données': {
    purpose: 'Savoir qui alerter et comment garder les faits d’un incident de données.',
    fill: 'Identifiez les contacts, les informations à relever et les décisions à tracer. Faites vérifier les étapes d’évaluation et de notification applicables.',
  },
  // cyber
  'Fiche des réflexes de cybersécurité': {
    purpose: 'Donner à l’équipe des réflexes simples pour protéger les comptes et réagir en cas de doute.',
    fill: 'Indiquez les comptes prioritaires, le contact interne et les réflexes liés à l’authentification, aux sauvegardes et aux demandes inhabituelles.',
  },
  'Plan de continuité informatique': {
    purpose: 'Préparer la reprise des outils informatiques essentiels après une interruption.',
    fill: 'Listez les outils vitaux, les dépendances, les interlocuteurs et l’ordre de reprise. Notez la date et le résultat d’un essai de restauration.',
  },
  // numerique
  'Charte numérique responsable': {
    purpose: 'Fixer des pratiques communes pour l’usage et la durée de vie des équipements numériques.',
    fill: 'Identifiez les pratiques utiles à votre activité, comme l’entretien ou le réemploi. Choisissez un responsable et un repère de suivi.',
  },
  'Charte IA': {
    purpose: 'Donner à l’équipe des règles claires sur les outils et usages d’IA.',
    fill: 'Indiquez les outils autorisés, les données à protéger, les usages à encadrer et la relecture attendue avant diffusion.',
  },
  'Registre des usages IA': {
    purpose: 'Avoir une vue des usages d’IA et des contrôles associés.',
    fill: 'Pour chaque usage, notez l’équipe, l’outil, les données utilisées, le résultat attendu et la personne chargée de vérifier son utilisation.',
  },
  // prouver
  'Registre des preuves': {
    purpose: 'Relier une action à un justificatif que l’équipe pourra retrouver.',
    fill: 'Indiquez l’action, le document, sa date, son périmètre et son emplacement. Ajoutez la personne qui a vérifié la pièce.',
  },
  'Guide : qu’est-ce qu’une bonne preuve ?': {
    purpose: 'Reconnaître les pièces qui permettent de vérifier une action ou un résultat.',
    fill: 'Appliquez le guide à une première pièce. Vérifiez son origine, sa date, le fait qu’elle prouve et le lien avec l’action, puis notez ce qui manque.',
  },
  // mesurer
  'Tableau de bord RSE': {
    purpose: 'Suivre les résultats RSE et préparer les décisions de revue.',
    fill: 'Choisissez quelques indicateurs et renseignez leur unité, leur source, la valeur de départ, la cible, la dernière valeur et la période.',
  },
  'Référentiel des indicateurs RSE': {
    purpose: 'Garantir que différentes personnes calculent les chiffres de la même façon.',
    fill: 'Pour chaque indicateur, précisez la définition, le calcul, le périmètre, la source, la fréquence et le responsable de la mise à jour.',
  },
  // valoriser
  'Trame de synthèse RSE': {
    purpose: 'Présenter des résultats vérifiables en quelques points à un lecteur identifié.',
    fill: 'Reprenez les priorités, les objectifs, les actions réalisées et les résultats mesurés. Associez la preuve et indiquez la prochaine étape.',
  },
  'Rapport RSE': {
    purpose: 'Assembler une présentation plus complète de la démarche et de ses résultats.',
    fill: 'Décrivez le périmètre et la période, puis regroupez engagements, actions, indicateurs, preuves et limites. Faites valider la version destinée au public choisi.',
  },
  // reconnaissance
  'Dossier VSME interne': {
    purpose: 'Constituer un dossier de données de durabilité PME réutilisable.',
    fill: 'Renseignez les informations disponibles avec leur période, la source, la preuve et le statut. Listez les données à compléter selon la demande.',
  },
  'Préparation EcoVadis Ratings': {
    purpose: 'Préparer une évaluation EcoVadis lorsque le client ou l’entreprise la souhaite.',
    fill: 'Relevez les questions applicables, associez vos pièces datées, puis listez les informations manquantes et qui les prépare.',
  },
  'Table de correspondance ISO 26000': {
    purpose: 'Relier vos pratiques aux sujets d’ISO 26000 et repérer les sujets à traiter.',
    fill: 'Pour chaque sujet retenu, notez une pratique, une preuve, un écart et une action possible. Utilisez la table comme repère de travail.',
  },
  // suite
  'Plan d’amélioration continue': {
    purpose: 'Préparer la prochaine boucle d’amélioration à partir des résultats observés.',
    fill: 'Comparez les résultats et les objectifs. Inscrivez ce que vous poursuivez, ajustez ou arrêtez, puis fixez les prochaines échéances et responsabilités.',
  },
};
