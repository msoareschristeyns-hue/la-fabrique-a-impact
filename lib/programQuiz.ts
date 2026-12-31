export const quizVersion = 1;

export type QuizQuestion = { prompt: string; choices: string[]; feedback: string };

export const programQuizzes: Record<string, QuizQuestion[]> = {
  "comprendre": [
    {
      "prompt": "Que doit permettre la relecture du diagnostic ?",
      "choices": [
        "Choisir un label dès le départ.",
        "Identifier les points forts, les écarts et les sujets à approfondir.",
        "Décider du budget de chaque service sans autre échange."
      ],
      "feedback": "Le diagnostic donne un état de départ pour cadrer la démarche."
    },
    {
      "prompt": "Quel contenu rend la note de cadrage utilisable ?",
      "choices": [
        "Les raisons d’agir, le périmètre, le temps et les moyens retenus.",
        "Uniquement les résultats du questionnaire.",
        "Une liste de bonnes pratiques à diffuser."
      ],
      "feedback": "Le cadrage traduit l’état des lieux en décisions et moyens."
    },
    {
      "prompt": "Quelle preuve confirme que le cadrage a été acté ?",
      "choices": [
        "Une invitation à une réunion future.",
        "Une capture de l’écran du diagnostic.",
        "La note de cadrage datée et validée par la direction."
      ],
      "feedback": "La validation de la note matérialise la décision de départ."
    }
  ],
  "ecouter": [
    {
      "prompt": "Quels interlocuteurs consulter pour croiser les points de vue ?",
      "choices": [
        "Uniquement les salariés.",
        "Le client le plus ancien et deux autres clients.",
        "Des salariés, des clients et des fournisseurs."
      ],
      "feedback": "Croiser les points de vue internes et externes révèle des attentes différentes."
    },
    {
      "prompt": "Deux interlocuteurs évoquent le même sujet. Qu’en faire ?",
      "choices": [
        "Le noter dans la synthèse, avec sa fréquence et le contexte.",
        "Supprimer les réponses en double.",
        "Le transformer directement en engagement public."
      ],
      "feedback": "La synthèse montre ce qui revient et conserve le contexte."
    },
    {
      "prompt": "Que partager avec l’équipe après la consultation ?",
      "choices": [
        "Les verbatims attribués à chaque personne.",
        "Les attentes récurrentes et les divergences, sans citer les noms.",
        "Seulement le nombre de personnes contactées."
      ],
      "feedback": "Une synthèse anonymisée conserve les enseignements utiles."
    }
  ],
  "priorites": [
    {
      "prompt": "Comment vérifier que les priorités du diagnostic sont pertinentes ?",
      "choices": [
        "Les comparer aux attentes recueillies et aux impacts de l’entreprise.",
        "Garder uniquement les sujets les moins coûteux.",
        "Reprendre les priorités d’une autre entreprise du secteur."
      ],
      "feedback": "Les priorités se déterminent à partir du diagnostic, du contexte et des attentes."
    },
    {
      "prompt": "Deux enjeux ressortent fortement. Que doit garder la grille ?",
      "choices": [
        "Un classement sans justification.",
        "La comparaison et les raisons de l’arbitrage.",
        "Uniquement les sujets retenus."
      ],
      "feedback": "L’argumentaire aide la direction à expliquer et à revoir son choix."
    },
    {
      "prompt": "Quand le choix des trois priorités est-il formalisé ?",
      "choices": [
        "À l’envoi de la synthèse de consultation.",
        "Quand le référent a commencé une action.",
        "Quand la direction valide une grille datée."
      ],
      "feedback": "La grille datée et validée donne un point de départ commun."
    }
  ],
  "cap": [
    {
      "prompt": "Quelle formulation permet de suivre le résultat ?",
      "choices": [
        "Mieux gérer l’énergie.",
        "Réduire la consommation de 10 % d’ici décembre, par rapport à l’année de référence.",
        "Informer tout le monde sur l’énergie."
      ],
      "feedback": "Une cible se suit avec une base de comparaison et une date."
    },
    {
      "prompt": "Que renseigner avec la valeur de départ ?",
      "choices": [
        "La cible seule.",
        "Les chiffres de concurrents.",
        "La période, l’unité et la source du chiffre."
      ],
      "feedback": "Ces éléments permettent de refaire la mesure et de la comparer."
    },
    {
      "prompt": "Si la donnée initiale manque, que faire ?",
      "choices": [
        "Planifier sa collecte avant de juger les progrès.",
        "Fixer la donnée de départ au niveau de la cible.",
        "Choisir la valeur la plus courante du secteur."
      ],
      "feedback": "La première mesure établit le point de départ réel."
    }
  ],
  "plan": [
    {
      "prompt": "Que doit préciser chaque première action ?",
      "choices": [
        "Les services qui pourraient être intéressés.",
        "Le coût maximal, même sans responsable.",
        "La priorité liée, le responsable, l’échéance et les ressources."
      ],
      "feedback": "Ces informations rendent l’action exécutable et suivable."
    },
    {
      "prompt": "Comment arbitrer deux actions pour une même priorité ?",
      "choices": [
        "Comparer l’effet attendu, le temps et le coût.",
        "Retenir celle qui produit le plus de pages.",
        "Les lancer toutes les deux sans arbitrage."
      ],
      "feedback": "L’arbitrage tient compte de l’effet et de la capacité à agir."
    },
    {
      "prompt": "Comment mesurer la part d’actions menées dans les délais ?",
      "choices": [
        "Compter toutes les actions ouvertes.",
        "Comparer les actions terminées à temps aux actions arrivées à échéance.",
        "Diviser le budget prévu par le budget dépensé."
      ],
      "feedback": "Il faut un périmètre cohérent pour le numérateur et le dénominateur."
    }
  ],
  "pilotage": [
    {
      "prompt": "Que doit préciser la mission du référent RSE ?",
      "choices": [
        "Son rôle, le temps réservé et ses points avec la direction.",
        "Le nom de tous les fournisseurs.",
        "Uniquement son intitulé de poste."
      ],
      "feedback": "Le rôle et les moyens permettent au référent de tenir sa mission."
    },
    {
      "prompt": "Qui arbitre si les moyens manquent ?",
      "choices": [
        "Le référent seul, même sans délégation.",
        "La direction, avec les informations remontées par le référent.",
        "Le premier salarié disponible."
      ],
      "feedback": "Le référent remonte les blocages et la direction tranche les moyens."
    },
    {
      "prompt": "Quelle preuve matérialise l’engagement de la direction ?",
      "choices": [
        "Le nombre de points réalisés par le référent.",
        "Un organigramme provisoire.",
        "L’engagement daté et signé."
      ],
      "feedback": "Le document signé rend l’engagement identifiable dans le temps."
    }
  ],
  "engagements": [
    {
      "prompt": "Quel engagement est le plus exploitable dans une politique RSE ?",
      "choices": [
        "Figurer parmi les entreprises les plus responsables.",
        "Suivre la consommation de chaque site et examiner les écarts chaque trimestre.",
        "Inspirer tous les acteurs du secteur."
      ],
      "feedback": "Une pratique concrète permet de suivre ce qui est promis."
    },
    {
      "prompt": "Que faire une fois la politique approuvée ?",
      "choices": [
        "La diffuser auprès des personnes concernées et tracer la diffusion.",
        "Attendre le premier audit externe.",
        "La conserver uniquement chez son rédacteur."
      ],
      "feedback": "La diffusion permet aux personnes concernées de l’appliquer."
    },
    {
      "prompt": "Quelle pièce garder pour montrer l’approbation et la diffusion ?",
      "choices": [
        "Un brouillon sans date.",
        "Le nombre de pages de la politique.",
        "La politique signée et sa date de diffusion."
      ],
      "feedback": "Ces deux éléments établissent la version approuvée et sa communication."
    }
  ],
  "equipe": [
    {
      "prompt": "Qu’est-ce qui aide une équipe à s’approprier la première action ?",
      "choices": [
        "Un rappel général de la définition de la RSE.",
        "La liste exhaustive des référentiels du marché.",
        "Un exemple lié au travail, avec un temps pour réagir."
      ],
      "feedback": "Les exemples concrets et les échanges rendent l’action compréhensible."
    },
    {
      "prompt": "Comment traiter une idée proposée pendant la réunion ?",
      "choices": [
        "Noter la décision et expliquer la suite, même si l’idée est reportée.",
        "La promettre à l’équipe avant arbitrage.",
        "La transmettre sans retour."
      ],
      "feedback": "Une réponse visible montre comment les idées influencent la démarche."
    },
    {
      "prompt": "Que conserver après l’échange ?",
      "choices": [
        "Uniquement le support avant réunion.",
        "La participation, les idées retenues et les suites convenues.",
        "La liste des absents en diffusion publique."
      ],
      "feedback": "Ces traces rendent compte des échanges et des décisions."
    }
  ],
  "ethique": [
    {
      "prompt": "Un fournisseur offre une invitation pendant une consultation. Quel réflexe adopter ?",
      "choices": [
        "Accepter si les autres fournisseurs font de même.",
        "Consulter la règle interne et le contact désigné avant de décider.",
        "Accepter puis attendre la fin de la consultation pour en parler."
      ],
      "feedback": "Le contexte crée un risque de conflit d’intérêts à examiner."
    },
    {
      "prompt": "Par quoi commencer pour écrire des règles d’éthique utiles ?",
      "choices": [
        "Repérer les situations concrètes rencontrées dans l’activité.",
        "Reprendre les seuils d’un concurrent.",
        "Écrire un texte général sans exemple."
      ],
      "feedback": "Les règles répondent mieux aux risques lorsqu’elles partent de situations réelles."
    },
    {
      "prompt": "Que doit connaître l’équipe en cas de doute ?",
      "choices": [
        "La moyenne annuelle des invitations reçues.",
        "Le nom de tous les fournisseurs.",
        "La personne ou le canal à contacter et la marche à suivre."
      ],
      "feedback": "Un contact et une procédure claire permettent d’agir tôt."
    }
  ],
  "obligations": [
    {
      "prompt": "Comment déterminer les règles à examiner en premier ?",
      "choices": [
        "Partir de l’activité, de l’effectif et du périmètre concernés.",
        "Utiliser les règles de la plus grande entreprise du secteur.",
        "Prendre uniquement les obligations déjà connues."
      ],
      "feedback": "L’applicabilité dépend de la situation propre à l’entreprise."
    },
    {
      "prompt": "Que doit contenir le registre pour permettre le suivi ?",
      "choices": [
        "Un lien par thème sans date.",
        "L’exigence, son applicabilité, l’écart éventuel et l’action à mener.",
        "La liste des textes les plus consultés."
      ],
      "feedback": "Le registre sert à suivre les vérifications et les écarts."
    },
    {
      "prompt": "Une exigence reste incertaine. Quel traitement retenir ?",
      "choices": [
        "La déclarer applicable sans la vérifier.",
        "La supprimer du registre.",
        "Signaler l’incertitude et prévoir une vérification par une personne compétente."
      ],
      "feedback": "L’incertitude doit rester visible jusqu’à la vérification."
    }
  ],
  "revue": [
    {
      "prompt": "Quels éléments examiner lors d’une revue RSE ?",
      "choices": [
        "Uniquement les actions achevées.",
        "Le nombre de documents en circulation.",
        "Actions, résultats, écarts et décisions nécessaires."
      ],
      "feedback": "La revue compare les engagements aux résultats et permet d’arbitrer."
    },
    {
      "prompt": "Un indicateur se dégrade. Quelle décision doit apparaître au compte rendu ?",
      "choices": [
        "Un renvoi à la prochaine réunion sans autre précision.",
        "L’action retenue, son responsable et son échéance.",
        "Une modification du chiffre pour rester dans la cible."
      ],
      "feedback": "Une décision traçable permet de suivre la correction."
    },
    {
      "prompt": "Que garder après chaque revue ?",
      "choices": [
        "Le compte rendu daté avec les décisions prises.",
        "Seulement le calendrier annuel.",
        "La présentation utilisée, même si les décisions n’y figurent pas."
      ],
      "feedback": "Le compte rendu fait foi des décisions et des suites."
    }
  ],
  "impacts": [
    {
      "prompt": "Sur quel périmètre commencer le diagnostic environnemental ?",
      "choices": [
        "Les locaux, les principaux achats et les déplacements liés à l’activité.",
        "Uniquement les déchets de bureau.",
        "Le registre des clients."
      ],
      "feedback": "Plusieurs postes peuvent porter l’essentiel des impacts."
    },
    {
      "prompt": "Comment retenir les impacts à traiter d’abord ?",
      "choices": [
        "Les classer selon la facilité de rédaction.",
        "Comparer leur importance à partir des données et observations disponibles.",
        "Choisir un seul impact pour tout le secteur."
      ],
      "feedback": "La priorisation s’appuie sur la réalité observée."
    },
    {
      "prompt": "Que documenter après le diagnostic ?",
      "choices": [
        "Une liste de gestes sans responsable.",
        "Un objectif de neutralité sans base.",
        "Le périmètre examiné, les impacts retenus et la première action."
      ],
      "feedback": "Cette trace relie l’analyse à une décision concrète."
    }
  ],
  "energie": [
    {
      "prompt": "Quelle donnée des factures aide à comparer les consommations ?",
      "choices": [
        "Le montant en euros seul.",
        "Les kWh sur une période définie.",
        "Le nombre de factures reçues."
      ],
      "feedback": "Le prix de l’énergie peut évoluer indépendamment de la consommation."
    },
    {
      "prompt": "Après un réglage, comment évaluer l’effet ?",
      "choices": [
        "Comparer avec une période comparable et tenir compte de l’activité.",
        "Comparer les deux dernières factures sans lire les périodes.",
        "Compter le nombre de personnes informées."
      ],
      "feedback": "Des conditions comparables évitent de confondre effet du réglage et variation d’activité."
    },
    {
      "prompt": "Quelle preuve facilite le contrôle des données ?",
      "choices": [
        "Une estimation orale.",
        "Une photo du compteur sans date.",
        "Les factures ou relevés datés utilisés pour le calcul."
      ],
      "feedback": "La source et la période permettent de vérifier le suivi."
    }
  ],
  "carbone": [
    {
      "prompt": "Quelle paire de données est nécessaire pour estimer un poste d’émissions ?",
      "choices": [
        "Le prix d’achat et le nombre de factures.",
        "Le nom du fournisseur et le mois.",
        "Une donnée d’activité et un facteur d’émission adapté."
      ],
      "feedback": "Le calcul relie une quantité d’activité à une estimation d’émissions."
    },
    {
      "prompt": "Comment traiter une donnée manquante dans un premier calcul ?",
      "choices": [
        "Documenter l’estimation retenue et sa limite.",
        "La remplacer par zéro sans l’indiquer.",
        "Retirer le poste sans expliquer son absence."
      ],
      "feedback": "Une hypothèse tracée rend le résultat interprétable."
    },
    {
      "prompt": "Quelles pièces rendent le résultat réutilisable ?",
      "choices": [
        "Le total en tonnes seul.",
        "Les données, les facteurs avec leurs sources et le périmètre.",
        "Un tableau de dépenses sans période."
      ],
      "feedback": "Les sources et le périmètre permettent de recalculer et comparer."
    }
  ],
  "climat": [
    {
      "prompt": "Quel niveau d’observation permet de choisir des mesures contre la chaleur ?",
      "choices": [
        "Chaque poste et ses conditions réelles d’exposition.",
        "La température moyenne nationale.",
        "Le nombre de salariés sur la paie."
      ],
      "feedback": "L’exposition dépend des lieux, des tâches et des horaires."
    },
    {
      "prompt": "Face à une forte chaleur annoncée, quelle réponse est adaptée ?",
      "choices": [
        "Distribuer une affiche et garder toutes les conditions de travail identiques.",
        "Prévoir de l’eau, des pauses et adapter les horaires ou l’organisation selon le poste.",
        "Attendre un incident avant d’ajuster le travail."
      ],
      "feedback": "La prévention se prépare en fonction de l’exposition."
    },
    {
      "prompt": "Comment assurer le suivi des mesures ?",
      "choices": [
        "Les annoncer sans les dater.",
        "Les intégrer au budget sans préciser les postes concernés.",
        "Les consigner dans l’évaluation des risques et vérifier leur mise en œuvre."
      ],
      "feedback": "La trace relie les postes, les mesures et leur suivi."
    }
  ],
  "deplacements": [
    {
      "prompt": "Quel relevé aide à repérer les trajets à regrouper ?",
      "choices": [
        "Seulement le nombre de véhicules.",
        "Les trajets, distances et motifs sur un mois représentatif.",
        "Les frais d’assurance annuels."
      ],
      "feedback": "Le relevé montre les doublons, les fréquences et les distances."
    },
    {
      "prompt": "Que comparer après une réorganisation des tournées ?",
      "choices": [
        "La couleur des véhicules.",
        "Le prix des véhicules.",
        "Les kilomètres ou litres à volume d’activité comparable."
      ],
      "feedback": "La comparaison à service comparable montre l’effet du changement."
    },
    {
      "prompt": "Un client exige une livraison rapide. Quel arbitrage documenter ?",
      "choices": [
        "Les délais nécessaires, les possibilités de regroupement et l’impact attendu.",
        "Le type de carburant seul.",
        "Les tournées du concurrent le plus proche."
      ],
      "feedback": "L’arbitrage relie impact et service attendu."
    }
  ],
  "dechets": [
    {
      "prompt": "Que relever pour construire un état des lieux des déchets ?",
      "choices": [
        "L’emplacement des bennes uniquement.",
        "Le coût global des enlèvements.",
        "Les types de déchets, les quantités disponibles et leur destination."
      ],
      "feedback": "Ces informations permettent de repérer les priorités de tri et de prévention."
    },
    {
      "prompt": "Quelle action relève de la prévention ?",
      "choices": [
        "Éviter l’emballage jetable en utilisant un contenant réemployable.",
        "Augmenter la fréquence des enlèvements.",
        "Changer uniquement la couleur des bacs."
      ],
      "feedback": "La prévention réduit le déchet produit à la source."
    },
    {
      "prompt": "Comment vérifier la destination d’un déchet confié à un prestataire ?",
      "choices": [
        "Demander le devis initial.",
        "Rapprocher le registre des bons d’enlèvement ou bordereaux applicables.",
        "Relever le nom du camion."
      ],
      "feedback": "Les pièces de suivi documentent la prise en charge."
    }
  ],
  "eau": [
    {
      "prompt": "Quelle observation oriente une recherche de fuite ?",
      "choices": [
        "Un relevé de compteur qui progresse à l’arrêt de l’activité.",
        "Un changement de prix du mètre cube.",
        "La couleur de la facture."
      ],
      "feedback": "Une consommation hors activité peut signaler une fuite ou un usage continu."
    },
    {
      "prompt": "Que vérifier dans l’inventaire des produits dangereux ?",
      "choices": [
        "Le logo du fournisseur.",
        "Le stockage, les risques de fuite et les protections du site.",
        "Le prix public conseillé."
      ],
      "feedback": "Le stockage conditionne le risque de pollution du sol et de l’eau."
    },
    {
      "prompt": "Comment aborder la biodiversité du site ?",
      "choices": [
        "Compter les employés présents.",
        "Mesurer seulement les volumes d’eau facturés.",
        "Observer les milieux proches et les pressions liées au site."
      ],
      "feedback": "Le diagnostic part du lieu et des impacts qu’il peut générer."
    }
  ],
  "securite": [
    {
      "prompt": "Que faire pour identifier les risques d’un poste ?",
      "choices": [
        "Reprendre la liste d’un autre site sans la vérifier.",
        "Observer le travail réel avec les personnes qui l’exécutent.",
        "Se limiter aux accidents déjà déclarés."
      ],
      "feedback": "Le travail réel révèle aussi les risques qui n’ont pas encore provoqué d’accident."
    },
    {
      "prompt": "Que doit relier le document unique ?",
      "choices": [
        "Chaque situation de travail, son risque et les mesures de prévention.",
        "Uniquement des numéros d’urgence.",
        "Les dépenses engagées et la taille de l’équipe."
      ],
      "feedback": "L’évaluation des risques sert à structurer la prévention."
    },
    {
      "prompt": "Quelle suite donner à un risque prioritaire ?",
      "choices": [
        "Le noter sans échéance.",
        "Attendre le bilan annuel.",
        "Décider d’une mesure, d’un responsable et d’une date."
      ],
      "feedback": "L’action datée permet de suivre le traitement du risque."
    }
  ],
  "qvct": [
    {
      "prompt": "Que garantit l’anonymat du baromètre ?",
      "choices": [
        "Un score forcément positif.",
        "La possibilité d’identifier la personne la plus critique.",
        "Une expression plus libre et un partage des résultats sans exposer les personnes."
      ],
      "feedback": "L’anonymat favorise les retours sincères, en particulier dans une petite équipe."
    },
    {
      "prompt": "Après le baromètre, quelle suite est utile ?",
      "choices": [
        "Partager les résultats et choisir une amélioration à tester.",
        "Archiver les résultats sans en parler.",
        "Diffuser les réponses brutes avec les services d’origine."
      ],
      "feedback": "L’action et le retour à l’équipe donnent une suite au recueil."
    },
    {
      "prompt": "Comment savoir si le test a aidé ?",
      "choices": [
        "Compter le nombre de messages envoyés.",
        "Comparer les retours ou un indicateur pertinent avant et après le test.",
        "Comparer le nombre de pages du baromètre."
      ],
      "feedback": "Un suivi ciblé mesure l’effet de l’amélioration."
    }
  ],
  "egalite": [
    {
      "prompt": "À quel moment fixer les critères de recrutement ?",
      "choices": [
        "Après le dernier entretien.",
        "En fonction de la première candidature reçue.",
        "Avant la sélection, à partir des exigences du poste."
      ],
      "feedback": "Des critères communs permettent une comparaison équitable."
    },
    {
      "prompt": "Pour examiner un écart de rémunération, que comparer ?",
      "choices": [
        "Uniquement les salaires les plus élevés.",
        "Les rémunérations à poste et situation comparables.",
        "La masse salariale de deux services différents."
      ],
      "feedback": "La comparaison tient compte des éléments qui expliquent réellement l’écart."
    },
    {
      "prompt": "Un obstacle à l’inclusion est identifié. Quelle suite retenir ?",
      "choices": [
        "Prévoir une correction précise et vérifier son effet.",
        "Changer seulement la formulation de la charte.",
        "Le reporter au prochain recrutement sans action."
      ],
      "feedback": "Le suivi vérifie que l’obstacle a effectivement reculé."
    }
  ],
  "respect": [
    {
      "prompt": "Que doit savoir une personne qui souhaite signaler une situation ?",
      "choices": [
        "À qui s’adresser et comment son signalement sera traité.",
        "Quels collègues ont déjà signalé un cas.",
        "Combien de dossiers sont archivés."
      ],
      "feedback": "Un canal identifié et des modalités claires facilitent le signalement."
    },
    {
      "prompt": "Comment partager l’existence du dispositif ?",
      "choices": [
        "Uniquement lors d’une réunion de direction.",
        "En rendant visibles les règles et les contacts utiles.",
        "En donnant les noms des personnes qui ont signalé un cas."
      ],
      "feedback": "Le dispositif doit être connu sans divulguer les personnes concernées."
    },
    {
      "prompt": "Un signalement arrive. Quelle première réaction est adaptée ?",
      "choices": [
        "Le relayer dans la messagerie collective.",
        "Attendre la prochaine enquête de climat social.",
        "Le prendre en compte, appliquer la procédure et limiter l’accès aux personnes habilitées."
      ],
      "feedback": "La prise en charge et la confidentialité protègent les personnes."
    }
  ],
  "competences": [
    {
      "prompt": "Comment choisir une formation prioritaire ?",
      "choices": [
        "Prendre la moins chère.",
        "Relier une compétence manquante à une activité ou à un besoin identifié.",
        "Choisir systématiquement la plus longue."
      ],
      "feedback": "La formation répond à un écart concret de compétences."
    },
    {
      "prompt": "Quel résultat conserver après un entretien de parcours ?",
      "choices": [
        "Les besoins et les suites convenues, datés.",
        "Une liste générale d’organismes.",
        "Une note sans lien avec les souhaits de la personne."
      ],
      "feedback": "Les suites doivent pouvoir être retrouvées et suivies."
    },
    {
      "prompt": "Comment vérifier l’utilité d’une formation ?",
      "choices": [
        "Compter le nombre de pages du support.",
        "Vérifier uniquement sa durée.",
        "Observer si la compétence est mobilisée dans le travail."
      ],
      "feedback": "La mise en pratique complète le suivi des heures."
    }
  ],
  "accueil": [
    {
      "prompt": "Que préparer avant l’arrivée ?",
      "choices": [
        "Uniquement la prochaine date de réunion.",
        "Le bilan de fin de période.",
        "Le poste, les accès et les personnes ressources."
      ],
      "feedback": "La préparation rend la prise de poste possible dès le premier jour."
    },
    {
      "prompt": "À quoi servent les points après l’arrivée ?",
      "choices": [
        "À repérer les blocages et à ajuster l’accompagnement.",
        "À remplacer la préparation du poste.",
        "À répéter le contrat sans écouter les retours."
      ],
      "feedback": "Les points permettent d’agir sur les difficultés au moment où elles apparaissent."
    },
    {
      "prompt": "Quelle trace montre que le parcours d’intégration a été suivi ?",
      "choices": [
        "La liste des formations à prévoir pour l’année.",
        "La liste d’intégration remplie avec les écarts et les suites.",
        "Une invitation à la réunion d’accueil."
      ],
      "feedback": "Le suivi rempli distingue ce qui est prévu de ce qui a été fait."
    }
  ],
  "fournisseurs": [
    {
      "prompt": "Quels critères font ressortir un fournisseur à examiner rapidement ?",
      "choices": [
        "Le niveau de dépendance et les risques de l’achat.",
        "Le nom le plus connu du secteur.",
        "Uniquement la fréquence des commandes."
      ],
      "feedback": "La dépense seule ne rend pas compte d’une dépendance ou d’un risque."
    },
    {
      "prompt": "Quel document synthétise ce premier tri ?",
      "choices": [
        "Une charte générale sans noms.",
        "Une cartographie datée avec les risques et les priorités.",
        "Le modèle de contrat d’un unique fournisseur."
      ],
      "feedback": "La cartographie permet de choisir les fournisseurs à approfondir."
    },
    {
      "prompt": "Que veut dire la part des achats couverte ?",
      "choices": [
        "Le pourcentage de factures par carte bancaire.",
        "Le nombre de fournisseurs évalués sans rapport avec la dépense.",
        "La part des dépenses représentée par le périmètre cartographié."
      ],
      "feedback": "Le périmètre couvert se mesure sur un volume d’achats défini."
    }
  ],
  "regles-achat": [
    {
      "prompt": "Qu’est-ce qui rend une règle d’achat utilisable ?",
      "choices": [
        "Un principe très large en introduction.",
        "Une consigne claire sur ce qu’il faut vérifier et quand.",
        "Un texte repris intégralement d’un référentiel."
      ],
      "feedback": "Un acheteur doit pouvoir appliquer la règle au moment du choix."
    },
    {
      "prompt": "Comment vérifier une règle après diffusion ?",
      "choices": [
        "La tester sur un achat important et documenter le résultat.",
        "Attendre une réclamation d’un fournisseur.",
        "Mesurer seulement le nombre de pages diffusées."
      ],
      "feedback": "L’essai sur un cas réel montre si la règle fonctionne."
    },
    {
      "prompt": "Quelle preuve garder côté interne ?",
      "choices": [
        "Un modèle de charte sans validation ni date.",
        "Une conversation sans participants identifiés.",
        "La charte et la trace de sa diffusion aux personnes qui achètent."
      ],
      "feedback": "La preuve associe la règle à sa communication."
    }
  ],
  "criteres-achat": [
    {
      "prompt": "Quel critère convient à une consultation de transport ?",
      "choices": [
        "Le nombre de pages de la politique du candidat.",
        "Les heures de formation de n’importe quel service.",
        "Des données sur les trajets ou émissions liées à la prestation."
      ],
      "feedback": "Le critère doit porter sur l’achat et être vérifiable."
    },
    {
      "prompt": "Quand communiquer les critères aux fournisseurs ?",
      "choices": [
        "Au moment de la demande de devis.",
        "Après la sélection du fournisseur.",
        "Uniquement si les prix sont identiques."
      ],
      "feedback": "La communication au départ permet des réponses comparables."
    },
    {
      "prompt": "Que conserver après le choix ?",
      "choices": [
        "Le devis retenu sans justification.",
        "La grille remplie et les éléments qui motivent la décision.",
        "Le nom de chaque interlocuteur sans ses réponses."
      ],
      "feedback": "La grille documente l’application des critères."
    }
  ],
  "attentes": [
    {
      "prompt": "Comment présenter la charte à un fournisseur ?",
      "choices": [
        "Expliquer les attentes prioritaires et à quoi elles s’appliquent.",
        "L’envoyer sans explication avec une date limite arbitraire.",
        "Demander une confirmation sans préciser les engagements."
      ],
      "feedback": "Une discussion concrète favorise des engagements compris et applicables."
    },
    {
      "prompt": "Un fournisseur signale une difficulté d’application. Que faire ?",
      "choices": [
        "Considérer la difficulté comme un refus définitif.",
        "Clarifier le blocage et convenir d’une amélioration réaliste.",
        "Conserver le sujet jusqu’à la prochaine mise en concurrence."
      ],
      "feedback": "Une réponse adaptée aide à transformer l’attente en progrès."
    },
    {
      "prompt": "Quelle distinction est utile après réception d’une signature ?",
      "choices": [
        "La signature valide automatiquement tous les résultats du fournisseur.",
        "La signature remplace le suivi des écarts.",
        "La signature atteste l’engagement. Les pratiques se vérifient ensuite."
      ],
      "feedback": "La signature et la mise en œuvre sont deux éléments du suivi."
    }
  ],
  "evaluer": [
    {
      "prompt": "Un questionnaire indique que tout est conforme. Que faire ensuite ?",
      "choices": [
        "Clôturer l’évaluation sans contrôle.",
        "Demander des éléments ciblés sur les points importants.",
        "Redemander exactement les mêmes réponses par un autre canal."
      ],
      "feedback": "Un échantillon de preuves aide à vérifier les déclarations."
    },
    {
      "prompt": "Que prévoir pour un écart significatif ?",
      "choices": [
        "Une amélioration, une échéance et un point de suivi.",
        "Une relance sans objectif.",
        "Un dossier d’archives sans décision."
      ],
      "feedback": "Un écart évalué doit déboucher sur une décision suivie."
    },
    {
      "prompt": "Quelles traces conserver ?",
      "choices": [
        "Un score sans réponses ni sources.",
        "Seulement le modèle vierge.",
        "Les réponses, les éléments examinés et le plan de progrès convenu."
      ],
      "feedback": "Ces traces rendent l’évaluation et la suite vérifiables."
    }
  ],
  "paiement": [
    {
      "prompt": "Comment repérer une exposition aux risques de droits humains ?",
      "choices": [
        "En regardant uniquement le montant de la facture.",
        "En classant selon la distance de livraison.",
        "En croisant les secteurs, origines et conditions de production connues."
      ],
      "feedback": "L’exposition dépend du contexte d’achat et de production."
    },
    {
      "prompt": "Comment mesurer le délai de paiement réellement pratiqué ?",
      "choices": [
        "Comparer les dates de facture et de paiement selon une règle définie.",
        "Recopier le délai mentionné au contrat.",
        "Compter les factures âgées d’une semaine sans autre donnée."
      ],
      "feedback": "Les dates observées rendent le comportement réel mesurable."
    },
    {
      "prompt": "Que faire si des retards reviennent souvent ?",
      "choices": [
        "Allonger le délai interne sans vérifier pourquoi.",
        "Identifier la cause et suivre les corrections sur les factures suivantes.",
        "Modifier uniquement la présentation de l’indicateur."
      ],
      "feedback": "Le suivi doit vérifier que le processus de paiement s’améliore."
    }
  ],
  "territoire": [
    {
      "prompt": "Comment construire une première carte d’acteurs ?",
      "choices": [
        "Identifier collectivités, associations, écoles et entreprises utiles sur le territoire.",
        "Reporter seulement la liste des clients.",
        "Lister les organismes nationaux par taille."
      ],
      "feedback": "Une carte diversifiée aide à trouver les bons interlocuteurs de proximité."
    },
    {
      "prompt": "Que faire après cette cartographie ?",
      "choices": [
        "Choisir une cause sans rencontrer personne.",
        "Échanger avec au moins un acteur pour comprendre les besoins locaux.",
        "Diffuser la carte en communiquant sur un engagement déjà réalisé."
      ],
      "feedback": "L’échange confronte les idées de l’entreprise aux besoins du terrain."
    },
    {
      "prompt": "Quel besoin retenir en premier ?",
      "choices": [
        "Celui qui offre le plus de visibilité.",
        "Tous les besoins repérés simultanément.",
        "Celui sur lequel l’entreprise a la capacité d’apporter une contribution utile."
      ],
      "feedback": "La contribution doit être pertinente pour le territoire et faisable."
    }
  ],
  "local": [
    {
      "prompt": "Avant de fixer un objectif d’achats locaux, que définir ?",
      "choices": [
        "La couleur de l’étiquette territoriale.",
        "Le périmètre du territoire et la base de dépenses utilisée.",
        "Le nombre de sites des fournisseurs du marché."
      ],
      "feedback": "Une définition commune rend la part des achats comparable."
    },
    {
      "prompt": "Quel test permet d’élargir concrètement le sourcing local ?",
      "choices": [
        "Demander un devis à un fournisseur de proximité sur un besoin réel.",
        "Changer seulement le texte de la charte achats.",
        "Reprendre la dernière liste de fournisseurs sans échange."
      ],
      "feedback": "Un devis réel permet d’apprécier les contraintes et la capacité du fournisseur."
    },
    {
      "prompt": "Comment appuyer un recrutement local ?",
      "choices": [
        "Limiter la sélection à une seule adresse postale.",
        "Diffuser uniquement sur le réseau personnel du dirigeant.",
        "Partager l’offre avec les acteurs locaux de l’emploi et garder des critères liés au poste."
      ],
      "feedback": "La visibilité locale peut être élargie avec des critères de sélection équitables."
    }
  ],
  "insertion": [
    {
      "prompt": "Comment démarrer une démarche avec une structure d’insertion ?",
      "choices": [
        "Promettre un volume annuel avant de connaître ses capacités.",
        "Publier une annonce de partenariat avant l’échange.",
        "Choisir avec la structure une prestation ou un accueil réalisable."
      ],
      "feedback": "Le premier essai doit correspondre aux capacités des deux parties."
    },
    {
      "prompt": "Quelle pièce rend le démarrage traçable ?",
      "choices": [
        "Une commande ou une convention qui précise l’intervention.",
        "Un échange oral sans suivi.",
        "Un compte rendu d’une autre année."
      ],
      "feedback": "La pièce indique le contenu et le cadre de l’intervention."
    },
    {
      "prompt": "Que vérifier au bilan du premier essai ?",
      "choices": [
        "Seulement le nombre de personnes informées.",
        "Le déroulement, les heures réalisées et les ajustements utiles.",
        "Le nombre de logos sur la communication."
      ],
      "feedback": "Le bilan aide à décider de poursuivre et à mieux organiser la suite."
    }
  ],
  "partenariats": [
    {
      "prompt": "Que préciser dans une convention avec une école ou une association ?",
      "choices": [
        "Le rôle de chacun, les moyens, la durée et le bilan prévu.",
        "Le nom du partenaire et un titre.",
        "Les coordonnées de l’entreprise uniquement."
      ],
      "feedback": "La convention fixe des engagements réciproques et suivables."
    },
    {
      "prompt": "Comment choisir un premier partenaire ?",
      "choices": [
        "Retenir l’organisme le plus visible.",
        "Chercher un besoin partagé en lien avec l’activité ou les ressources disponibles.",
        "Envoyer une convention identique à tous sans échange."
      ],
      "feedback": "Un partenariat utile part d’un objectif commun."
    },
    {
      "prompt": "Quand vérifier si le partenariat reste pertinent ?",
      "choices": [
        "Après l’expiration de la convention seulement, sans aucun échange.",
        "Au moment de modifier le logo de la communication.",
        "Lors d’un point de bilan prévu avec le partenaire."
      ],
      "feedback": "Un bilan commun permet de décider des suites."
    }
  ],
  "mecenat": [
    {
      "prompt": "Quel élément distinguer quand on définit une contribution ?",
      "choices": [
        "Uniquement sa visibilité publique.",
        "La nature du don, le bénéficiaire et les éventuelles contreparties.",
        "La longueur du futur communiqué."
      ],
      "feedback": "La nature de la contribution et ses contreparties orientent son traitement."
    },
    {
      "prompt": "Quand vérifier les points fiscaux avec le comptable ?",
      "choices": [
        "Avant de présenter un avantage fiscal comme acquis.",
        "Uniquement après publication de la communication.",
        "Une fois le reçu supprimé du dossier."
      ],
      "feedback": "L’éligibilité se vérifie avant d’utiliser une affirmation fiscale."
    },
    {
      "prompt": "Quelles pièces garder ?",
      "choices": [
        "La page web de l’association seule.",
        "Une photo sans date.",
        "Le justificatif du don et les reçus ou attestations disponibles."
      ],
      "feedback": "Les pièces documentent la nature et la réalité de la contribution."
    }
  ],
  "contribution": [
    {
      "prompt": "Quel résultat peut figurer dans le bilan territorial ?",
      "choices": [
        "Un jugement général sur l’attractivité.",
        "Le nombre d’abonnés sur les réseaux.",
        "Les emplois et les achats sur le périmètre défini."
      ],
      "feedback": "Le bilan décrit des contributions identifiables et mesurables."
    },
    {
      "prompt": "Que préciser côté données ?",
      "choices": [
        "La période, les sources et les limites du calcul.",
        "Le logo de chaque partenaire.",
        "Le nombre total de documents produits."
      ],
      "feedback": "Sources et limites évitent de surinterpréter un résultat."
    },
    {
      "prompt": "Comment illustrer les chiffres ?",
      "choices": [
        "Préparer une promesse pour l’année suivante.",
        "Ajouter un exemple concret et documenté de contribution.",
        "Présenter un exemple d’une entreprise voisine."
      ],
      "feedback": "L’exemple rattache l’indicateur à une réalisation de l’entreprise."
    }
  ],
  "questionnaires": [
    {
      "prompt": "Un client demande si une politique a été appliquée. Quelle réponse préparer ?",
      "choices": [
        "Une réponse factuelle liée aux pièces d’application disponibles.",
        "Le fichier du modèle vierge.",
        "L’engagement oral du rédacteur."
      ],
      "feedback": "La réponse distingue la politique écrite de sa mise en œuvre."
    },
    {
      "prompt": "Si une preuve manque, que faire ?",
      "choices": [
        "Répondre positivement et promettre la pièce plus tard.",
        "Indiquer l’écart et les éléments déjà disponibles.",
        "Ajouter une pièce sans lien avec la question."
      ],
      "feedback": "Une réponse transparente résiste à la vérification."
    },
    {
      "prompt": "Avant l’envoi, que vérifier ?",
      "choices": [
        "Le nombre de réponses positives seulement.",
        "Le style visuel avant de lire les données.",
        "La cohérence entre réponse, preuve, version et validation interne."
      ],
      "feedback": "Ce contrôle limite les erreurs et les affirmations excessives."
    }
  ],
  "communiquer": [
    {
      "prompt": "Quelle affirmation est la plus facile à justifier ?",
      "choices": [
        "Nos produits sont entièrement écologiques.",
        "Notre site a réduit ses kWh de 8 % entre deux périodes identifiées.",
        "Nous sommes les plus responsables de notre secteur."
      ],
      "feedback": "Une affirmation précise définit le résultat et la période."
    },
    {
      "prompt": "Une promesse du site est trop vague. Que faire ?",
      "choices": [
        "La préciser avec une donnée vérifiable ou la retirer.",
        "La déplacer dans un autre document.",
        "La remplacer par une promesse encore plus générale."
      ],
      "feedback": "Une affirmation doit pouvoir être vérifiée sur le périmètre annoncé."
    },
    {
      "prompt": "Qu’associer à une allégation publiée ?",
      "choices": [
        "Un nombre de visites du site.",
        "Une citation commerciale.",
        "La source, son périmètre et la date de vérification."
      ],
      "feedback": "La preuve doit être retrouvable et cohérente avec l’allégation."
    }
  ],
  "satisfaction": [
    {
      "prompt": "Que doit contenir un registre des réclamations utile ?",
      "choices": [
        "Une liste de clients sans la demande.",
        "Le total annuel sans détail.",
        "Le signalement, la réponse, le responsable et les dates."
      ],
      "feedback": "Le registre permet de traiter le cas et de retrouver son historique."
    },
    {
      "prompt": "Que faire si une même réclamation revient ?",
      "choices": [
        "Analyser la cause et tester une correction.",
        "Répondre avec le même message sans autre suite.",
        "Retirer les cas répétés du registre."
      ],
      "feedback": "La correction doit réduire la cause, au-delà de la réponse individuelle."
    },
    {
      "prompt": "Comment suivre le délai de réponse ?",
      "choices": [
        "Mesurer le temps avant publication du bilan.",
        "Comparer les dates de réception et de réponse dans un périmètre défini.",
        "Compter la longueur des réponses."
      ],
      "feedback": "Les deux dates permettent un indicateur comparable."
    }
  ],
  "offre": [
    {
      "prompt": "Pour commencer à améliorer une offre, que regarder ?",
      "choices": [
        "Les étapes du cycle de vie ou du service et les impacts dominants.",
        "La page de couverture du catalogue.",
        "Uniquement le prix de vente."
      ],
      "feedback": "L’analyse identifie l’étape sur laquelle un changement peut le plus compter."
    },
    {
      "prompt": "Comment vérifier une amélioration avec un client ?",
      "choices": [
        "Comparer uniquement la date de livraison.",
        "Tester une solution et comparer la situation avant et après à service comparable.",
        "Changer de produit sans conserver la référence initiale."
      ],
      "feedback": "Une comparaison équivalente montre l’effet et les éventuels transferts d’impact."
    },
    {
      "prompt": "Quelle trace garder du test ?",
      "choices": [
        "Une photographie seule.",
        "La fiche commerciale avant mise à jour.",
        "Les mesures comparées, le périmètre et les retours utiles du client."
      ],
      "feedback": "Le dossier doit permettre de comprendre et de reproduire la comparaison."
    }
  ],
  "accessibilite": [
    {
      "prompt": "Comment repérer un obstacle d’accessibilité ?",
      "choices": [
        "Vérifier uniquement la taille du logo.",
        "Tester un parcours réel vers le local ou sur le site, selon le besoin.",
        "Attendre uniquement des réclamations."
      ],
      "feedback": "Un parcours concret révèle les obstacles avant qu’ils ne bloquent un usage."
    },
    {
      "prompt": "Quel premier obstacle traiter ?",
      "choices": [
        "Celui qui bloque un accès important, avec une correction suivie.",
        "Celui qui modifie le plus le design.",
        "Celui qui ne demande aucune vérification."
      ],
      "feedback": "La priorité dépend de l’effet sur l’accès au service."
    },
    {
      "prompt": "Que garder après correction ?",
      "choices": [
        "Le plan marketing.",
        "La capture d’un autre site.",
        "Le contrôle avant et après, et les points restant à corriger."
      ],
      "feedback": "Le contrôle documente l’amélioration et les limites."
    }
  ],
  "donnees": [
    {
      "prompt": "Que recenser dans un inventaire de données personnelles ?",
      "choices": [
        "Les logiciels les plus chers.",
        "Les noms des seuls administrateurs.",
        "Les fichiers et traitements, leur usage et leurs accès."
      ],
      "feedback": "L’inventaire montre où se trouvent les données et pourquoi elles sont utilisées."
    },
    {
      "prompt": "Que faire d’un fichier devenu inutile ?",
      "choices": [
        "Vérifier la durée de conservation applicable, puis le supprimer si elle est échue.",
        "Le conserver par précaution sans limite.",
        "Le déplacer dans une archive ouverte à l’équipe."
      ],
      "feedback": "La conservation doit rester justifiée et encadrée."
    },
    {
      "prompt": "Comment organiser les accès à un fichier RH ?",
      "choices": [
        "Partager le même compte pour toute l’équipe.",
        "Limiter les accès aux fonctions qui en ont besoin.",
        "Adapter les droits en fonction de l’ancienneté uniquement."
      ],
      "feedback": "Les accès se déterminent par le besoin de travail."
    }
  ],
  "cyber": [
    {
      "prompt": "Que prouve un test de restauration ?",
      "choices": [
        "Que l’équipe peut récupérer un fichier ou un service depuis une sauvegarde.",
        "Que tous les incidents futurs seront évités.",
        "Que les sauvegardes sont stockées sans vérifier leur contenu."
      ],
      "feedback": "La restauration montre que la sauvegarde est exploitable."
    },
    {
      "prompt": "Quels comptes sécuriser en priorité avec une seconde vérification ?",
      "choices": [
        "Uniquement les comptes tout juste créés.",
        "Les comptes sensibles, notamment ceux qui administrent les systèmes.",
        "Seulement les comptes qui n’ont pas de données."
      ],
      "feedback": "Les comptes à fort impact méritent la protection en premier."
    },
    {
      "prompt": "Que doit faire l’équipe face à un message suspect ?",
      "choices": [
        "Le transférer comme pièce jointe à toute l’équipe.",
        "Répondre à l’expéditeur pour lui demander son identité.",
        "Éviter d’interagir et le signaler par le canal prévu."
      ],
      "feedback": "Le signalement rapide facilite une réponse défensive."
    }
  ],
  "numerique": [
    {
      "prompt": "Avant d’utiliser un outil d’IA avec des données d’entreprise, que vérifier ?",
      "choices": [
        "Son nombre d’utilisateurs.",
        "Les règles internes, les données autorisées et l’usage prévu.",
        "La taille du document uniquement."
      ],
      "feedback": "L’usage et les données déterminent les précautions nécessaires."
    },
    {
      "prompt": "Pourquoi prévoir une relecture humaine ?",
      "choices": [
        "Pour vérifier les faits, les erreurs et le contexte avant usage.",
        "Pour remplacer la décision humaine par un autre outil.",
        "Pour augmenter le nombre de versions."
      ],
      "feedback": "La personne qui utilise la sortie reste responsable de sa vérification."
    },
    {
      "prompt": "Que garder pour suivre les usages numériques et IA ?",
      "choices": [
        "Une liste de marques appréciées.",
        "Le coût global du matériel.",
        "Le registre des usages, des responsables et des validations."
      ],
      "feedback": "Les usages déclarés peuvent être suivis et révisés."
    }
  ],
  "prouver": [
    {
      "prompt": "Qu’est-ce qui rend une pièce probante pour une action ?",
      "choices": [
        "Sa taille de fichier.",
        "Sa présentation commerciale.",
        "Son lien avec l’action, son périmètre et la période couverte."
      ],
      "feedback": "Une pièce probante permet d’établir ce qui a été fait et quand."
    },
    {
      "prompt": "Quelle est la dernière étape après dépôt dans le coffre ?",
      "choices": [
        "Faire vérifier la pièce et la valider si elle est pertinente.",
        "Changer son nom pour indiquer qu’elle est validée.",
        "Passer directement au bilan annuel."
      ],
      "feedback": "La validation confirme que la pièce correspond à l’attendu."
    },
    {
      "prompt": "Quel indicateur mesure la couverture en preuves ?",
      "choices": [
        "Le nombre total de fichiers téléchargés.",
        "La part d’actions auxquelles une preuve pertinente est rattachée.",
        "La taille moyenne du coffre."
      ],
      "feedback": "Le taux de couverture se calcule sur les actions concernées."
    }
  ],
  "mesurer": [
    {
      "prompt": "Que doit comporter la définition d’un indicateur ?",
      "choices": [
        "Une unité, une source, une période et une règle de calcul.",
        "Un nom et une couleur seulement.",
        "Uniquement la dernière valeur connue."
      ],
      "feedback": "Une définition explicite permet de refaire le calcul."
    },
    {
      "prompt": "Comment interpréter un écart à la cible ?",
      "choices": [
        "Modifier la cible avant de lire le résultat.",
        "Comparer des données de même périmètre et expliquer l’écart.",
        "Restituer uniquement le chiffre le plus favorable."
      ],
      "feedback": "La comparabilité et l’explication permettent de décider."
    },
    {
      "prompt": "Comment choisir les indicateurs du tableau de bord ?",
      "choices": [
        "En garder le plus possible pour couvrir les tableaux existants.",
        "Choisir ceux qui sont déjà demandés par un seul partenaire.",
        "Retenir quelques indicateurs utiles aux objectifs et aux décisions."
      ],
      "feedback": "Un suivi limité aux mesures utiles est plus facile à tenir à jour."
    }
  ],
  "valoriser": [
    {
      "prompt": "Quel résultat peut être repris dans la synthèse ?",
      "choices": [
        "Une action annoncée pour le trimestre suivant.",
        "Un résultat daté, documenté et vérifiable.",
        "Un objectif dont la valeur de départ est inconnue."
      ],
      "feedback": "La synthèse doit s’appuyer sur des résultats démontrés."
    },
    {
      "prompt": "Que vérifier avant diffusion ?",
      "choices": [
        "Les chiffres, les sources et ce qui peut être partagé.",
        "Le nombre de pages uniquement.",
        "L’identité de toutes les personnes citées dans les preuves."
      ],
      "feedback": "La relecture vérifie l’exactitude et le périmètre de diffusion."
    },
    {
      "prompt": "Comment présenter un résultat encore partiel ?",
      "choices": [
        "Le généraliser à tous les sites.",
        "Le présenter comme acquis à long terme.",
        "Préciser le périmètre, la période et la limite observée."
      ],
      "feedback": "Décrire les limites évite d’étendre un constat local."
    }
  ],
  "reconnaissance": [
    {
      "prompt": "Que faut-il clarifier avant de choisir une reconnaissance ?",
      "choices": [
        "Le modèle de logo à utiliser dans les documents.",
        "Le choix du concurrent le plus visible.",
        "Les attentes des clients, l’utilité pour l’entreprise, le temps et le coût."
      ],
      "feedback": "Le choix d’une reconnaissance se décide en fonction des besoins et des moyens."
    },
    {
      "prompt": "Comment préparer le dossier ?",
      "choices": [
        "Faire l’inventaire des pièces utiles et des écarts par rapport aux attentes.",
        "Remplir tous les modèles disponibles sans vérifier leur pertinence.",
        "Recopier un dossier type sans données de l’entreprise."
      ],
      "feedback": "L’inventaire oriente la préparation vers les éléments réellement attendus."
    },
    {
      "prompt": "Si une reconnaissance n’apporte pas de valeur immédiate, quelle décision est raisonnable ?",
      "choices": [
        "Engager quand même la dépense pour avoir un logo.",
        "Reporter la décision en documentant le motif et la date de réexamen.",
        "Arrêter le suivi des preuves."
      ],
      "feedback": "On peut différer une reconnaissance tout en continuant la démarche."
    }
  ],
  "suite": [
    {
      "prompt": "Comment comparer les deux diagnostics ?",
      "choices": [
        "Utiliser des méthodes et des périmètres comparables ou expliquer les changements.",
        "Comparer seulement le dernier score à la moyenne du secteur.",
        "Additionner les deux scores."
      ],
      "feedback": "Les changements de méthode ou de périmètre influencent le résultat."
    },
    {
      "prompt": "Que faire si une action n’a pas donné le résultat attendu ?",
      "choices": [
        "La supprimer du bilan.",
        "Expliquer l’écart et décider si elle doit être ajustée, reconduite ou arrêtée.",
        "Changer la valeur de référence pour conserver la même cible."
      ],
      "feedback": "Le bilan sert à décider de la suite à partir de ce qui a été observé."
    },
    {
      "prompt": "Quel livrable oriente le cycle suivant ?",
      "choices": [
        "Un dossier d’archives sans décisions.",
        "Le diagnostic seul.",
        "Une feuille de route révisée avec priorités, actions et responsables."
      ],
      "feedback": "Le cycle suivant s’appuie sur des décisions concrètes."
    }
  ]
};
