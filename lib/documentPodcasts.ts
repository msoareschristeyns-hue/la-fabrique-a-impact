export type PodcastEpisode = {
  modelId: string;
  slug: string;
  title: string;
  modelLabel: string;
  summary: string;
  chapters: [heading: string, text: string][];
  sources: { label: string; url: string }[];
  audio?: { src: string; durationLabel: string };
};

export const documentPodcasts: readonly PodcastEpisode[] = [
  {
    "modelId": "04-01",
    "slug": "duerp",
    "title": "Évaluer les risques avec le DUERP",
    "modelLabel": "Trame DUERP",
    "summary": "Observer le travail réel, évaluer les risques et décider d’une action de prévention. Cas pratique dans un atelier de 22 salariés.",
    "chapters": [
      [
        "Partir du travail réel",
        "Bienvenue dans les podcasts de La Fabrique à Impact. Aujourd’hui, on prend dix minutes pour construire un document unique qui aide vraiment à prévenir les accidents. Imaginez un atelier de vingt-deux salariés. Un matin, un chariot recule près du quai et passe à quelques centimètres d’une personne. Personne n’est blessé. On remet les palettes en place et la réception reprend. Le lendemain, la configuration est toujours la même. Voilà le point de départ de notre épisode. Qu’est-ce que cet incident révèle sur l’organisation du travail ? Et comment le transformer en décision de prévention ? Le document unique d’évaluation des risques professionnels, que j’appellerai le document unique, sert précisément à garder une trace de cette évaluation et à décider quoi changer."
      ],
      [
        "Définir les unités de travail",
        "Commencez par choisir une unité de travail. C’est un ensemble de situations où les personnes peuvent être exposées à des risques comparables. Dans notre atelier, on pourrait distinguer la réception et l’expédition, la production, la maintenance et les bureaux. La réception couvre aussi les opérations moins visibles, par exemple la mise à quai avant l’ouverture ou les retours du vendredi. Une même personne peut travailler dans plusieurs unités. À l’inverse, un risque peut se retrouver dans plusieurs unités de travail. Pour savoir si votre découpage est assez précis, posez une question à l’équipe. Est-ce qu’on peut décrire ici les situations réelles d’exposition ? Si le périmètre est trop large pour répondre simplement, précisez-le."
      ],
      [
        "Observer et écouter les salariés",
        "Prenez vingt minutes près du quai avec les personnes qui y travaillent. Demandez-leur de décrire un jour chargé. Où attend le livreur ? Qui déplace les palettes ? À quel moment les personnes traversent-elles l’allée ? Observez les changements d’équipe, les périodes de nettoyage et les dépannages. C’est souvent dans ces moments qu’apparaissent les écarts entre la procédure et le travail réel. Ajoutez les éléments déjà disponibles, comme les signalements, les accidents ou les remarques de l’équipe. Un quasi-accident apprend où regarder. Il ne résume pas à lui seul tous les risques présents. Associez les salariés et consultez le comité social et économique quand il existe. Selon les questions, vous pouvez aussi vous appuyer sur votre service de prévention et de santé au travail."
      ],
      [
        "Décrire le risque avec précision",
        "Sur la ligne du document unique, écrivez une situation que quelqu’un d’autre peut visualiser. Dans notre exemple, le danger est le déplacement d’un chariot chargé. La situation d’exposition se produit lorsqu’un salarié traverse l’allée pour scanner une palette pendant une manœuvre. Les conséquences possibles sont un heurt ou un écrasement. Une phrase comme « Risque circulation » perd ces informations. Décrivez aussi les protections existantes. Ici, une ligne au sol est effacée près de l’angle, et des palettes masquent parfois la visibilité. Le marquage compte comme une mesure. Son efficacité dépend de son état et des conditions d’utilisation. Demandez à l’équipe ce qui se passe lorsqu’une livraison arrive plus tôt que prévu. La réponse vous aidera à vérifier si la mesure tient en pratique."
      ],
      [
        "Hiérarchiser pour décider",
        "Pour établir un ordre de traitement, choisissez des critères que l’équipe sait expliquer. Par exemple, la gravité possible d’un dommage, la fréquence d’exposition et la maîtrise actuelle. Les échelles de cotation sont des outils de discussion. Dans notre atelier, la traversée est quotidienne et les conséquences d’un heurt peuvent être graves. Les protections en place méritent donc une revue rapide. Un risque rare peut aussi être prioritaire si ses conséquences sont sévères. Comparez quelques situations avec l’équipe et conservez la justification des décisions importantes. Si vous avez peu de données, écrivez ce que vous avez constaté et ce qui reste à vérifier. Vous pourrez ajuster l’évaluation lorsque vous aurez observé le travail à un autre moment ou recueilli une nouvelle information."
      ],
      [
        "Agir d’abord sur la situation",
        "Revenons au quasi-accident. Le premier réflexe est souvent de rappeler les consignes ou de distribuer des gilets. Posez d’abord la question de l’organisation. Peut-on déplacer le point de scan pour éviter la traversée ? Peut-on séparer physiquement le chemin piéton de la circulation des chariots ? Faut-il revoir le stockage dans l’angle ou fixer des règles de séquencement pendant les réceptions ? Discutez des mesures avec les personnes qui les appliqueront. Vérifiez aussi l’effet sur les autres postes. Un point de scan déplacé peut créer un autre croisement si le nouveau trajet a été mal choisi. À court terme, l’entreprise met en place une mesure provisoire adaptée à la situation, puis elle vérifie sur le terrain que la solution durable fonctionne."
      ],
      [
        "Donner un responsable et une preuve",
        "Une action inscrite dans le document unique doit pouvoir avancer. Dans notre exemple, le responsable logistique pilote l’essai du nouveau point de scan, avec une date de revue choisie par l’équipe. Au moment du bilan, on observe une réception en période chargée. Les salariés peuvent-ils accéder à leur poste sans croiser la trajectoire du chariot ? La règle tient-elle quand plusieurs livraisons arrivent ensemble ? Si oui, on conserve la modification du plan de circulation et le compte rendu de la vérification. Si l’essai ne tient pas, l’équipe cherche la cause et révise la mesure. L’indicateur le plus utile peut être une observation simple et documentée. Compter les accidents sur une courte période renseigne peu sur la réalité des croisements évités."
      ],
      [
        "Connaître les règles de mise à jour",
        "En France, le document unique doit être établi par l’employeur dès le premier salarié. Il est notamment mis à jour lorsqu’un aménagement important modifie les conditions de santé, de sécurité ou de travail, ou lorsqu’une information nouvelle utile à l’évaluation d’un risque devient disponible. À partir de onze salariés, la mise à jour est au moins annuelle. Les versions successives sont conservées pendant quarante ans à compter de leur élaboration. Le cadre des actions de prévention dépend aussi de la taille de l’entreprise. En dessous de cinquante salariés, la liste des actions est consignée dans le document unique et ses mises à jour. À partir de cinquante salariés, le cadre prévoit un programme annuel de prévention. La fiche de cet épisode renvoie aux sources officielles pour retrouver les précisions applicables."
      ],
      [
        "Instaurer une habitude simple",
        "Gardez un endroit où l’équipe peut signaler une situation nouvelle, et décidez qui lit ces signalements. Le responsable de site peut consacrer un point régulier aux mesures qui restent à engager. Trois questions suffisent pour ce point de suivi. Qu’a-t-on changé ? Comment sait-on que cela fonctionne ? Quel changement du travail impose de réexaminer l’évaluation ? Dans une petite entreprise, ce point peut s’appuyer sur une visite de terrain plutôt que sur une réunion formelle de plus. Vous pouvez également revoir les unités de travail au fil de vos changements d’activité. L’arrivée d’une machine, l’ouverture d’une équipe de nuit ou le recours à un prestataire peuvent créer de nouvelles conditions d’exposition. Le document unique doit pouvoir refléter ces évolutions."
      ],
      [
        "Le premier pas dans La Fabrique",
        "Voici l’exercice pour cette semaine. Ouvrez la trame du document unique dans La Fabrique à Impact. Choisissez une seule unité de travail et observez une situation avec un salarié. Renseignez le danger, la situation d’exposition et les protections en place. Notez le risque que vous voulez traiter en premier. Décidez d’une action, d’une personne qui la pilote, d’une échéance et de la façon dont vous vérifierez son efficacité. Si vous n’êtes pas sûr de l’évaluation, préparez la question à poser à votre service de prévention et de santé au travail. Notre atelier a commencé avec un signalement près d’un quai. Votre point de départ peut être une autre situation, du moment qu’elle est concrète. Merci de votre écoute et à bientôt dans La Fabrique à Impact."
      ]
    ],
    "sources": [
      {
        "label": "Service Public Entreprendre — Le document unique d’évaluation des risques professionnels",
        "url": "https://entreprendre.service-public.gouv.fr/vosdroits/F35360"
      },
      {
        "label": "INRS — Le document unique d’évaluation des risques professionnels (ED 6564)",
        "url": "https://www.inrs.fr/media.html?refINRS=ED+6564"
      }
    ]
  },
  {
    "modelId": "01-04",
    "slug": "priorites-rse",
    "title": "Choisir ses trois priorités RSE",
    "modelLabel": "Grille des enjeux prioritaires",
    "summary": "À partir du cas d’une PME de mobilier, justifier ses choix et transformer chaque priorité en une première action.",
    "chapters": [
      [
        "Décider par où commencer",
        "Bienvenue dans les podcasts de La Fabrique à Impact. Aujourd’hui, choisissons trois priorités RSE que votre équipe pourra vraiment faire avancer. Imaginez une PME de vingt-huit personnes qui fabrique du mobilier d’agencement. Un client lui demande des données sur ses achats de bois. Ses équipes de pose signalent des manutentions pénibles. À l’atelier, le dirigeant remarque plusieurs bennes de chutes à la fin de chaque semaine. Trois sujets se présentent déjà. Ajoutez la consommation d’électricité, la formation, les déplacements ou les délais fournisseurs et la liste s’allonge. En dix minutes, nous allons organiser ces informations, choisir sur des raisons vérifiables et transformer les choix en premières actions. Vous pourrez reprendre cette méthode dans la grille des enjeux de La Fabrique."
      ],
      [
        "Commencer par le périmètre",
        "Avant de classer quoi que ce soit, précisez le périmètre de la discussion. Notre PME considère l’atelier, les équipes de pose et les achats qui alimentent ces activités. Elle note aussi ce qui se passe chez ses sous-traitants lorsqu’elle a un levier, par exemple dans le choix d’un fournisseur de panneaux. Prenez comme point de départ les activités réelles. Qui achète ? Qui produit ? Qui livre ? Qui utilise ce que nous vendons ? Quelles personnes doivent pouvoir parler de ces situations ? Un périmètre bien posé évite qu’un sujet important disparaisse parce qu’il se trouve hors de la porte de l’atelier. L’objectif de cette première discussion est de rendre les choix explicites et révisables si l’activité change."
      ],
      [
        "Écouter quelques interlocuteurs",
        "Parlez aux personnes qui connaissent le travail et celles qui en subissent les effets. Cela peut être deux personnes à l’atelier, le responsable des achats, un client et un fournisseur. Les bons entretiens commencent par des exemples. Quel incident récent vous a marqué ? Quelle demande revient depuis plusieurs mois ? Qu’est-ce qui a changé dans l’organisation ? Dans notre cas, l’équipe de pose remarque que les charges les plus difficiles à manipuler arrivent sur les chantiers où l’accès est étroit. Le client explique pourquoi il demande la traçabilité du bois. Notez le fait, la personne ou la source, et ce qui reste à confirmer. Un entretien utile aide à formuler les enjeux et vous donne une piste pour vérifier leur importance."
      ],
      [
        "Documenter les enjeux avant de les noter",
        "Prenez une feuille et écrivez un sujet par ligne, avec une phrase qui décrit l’effet concret. « Déchets » devient « les chutes de panneaux remplissent plusieurs bennes chaque mois et représentent du matériau acheté puis écarté ». « Fournisseurs » devient « les justificatifs sur l’origine des panneaux ne sont pas disponibles sur toutes les références demandées par nos clients ». La santé des personnes, l’environnement et les pratiques de l’entreprise restent visibles dès cette étape. Cherchez une donnée simple pour chaque enjeu qui paraît important. Une remontée de terrain, quelques factures, un bilan de déchets ou une demande écrite d’un client suffisent souvent à engager la discussion. Indiquez la période et le périmètre. Une estimation honnête est utile si ses limites sont signalées."
      ],
      [
        "Utiliser des critères compréhensibles",
        "Vous pouvez commencer avec deux regards. D’abord, les effets de l’activité sur les salariés, les clients, les fournisseurs, les riverains ou l’environnement. Ensuite, les conséquences pour l’entreprise, comme la sécurité des équipes, la continuité d’activité, les coûts ou l’accès à un marché. Sur chaque regard, utilisez par exemple une échelle courte : faible, moyen, fort. Demandez à l’équipe de justifier les appréciations avec les faits recueillis. En cas de divergence, notez ce qui explique les deux lectures. L’effort nécessaire peut guider la façon d’agir, une fois l’importance estimée. Un enjeu grave peut nécessiter un traitement même si sa résolution prend du temps. Écrivez aussi la date et les personnes présentes pour pouvoir reprendre la discussion plus tard."
      ],
      [
        "Traiter les obligations dans leur propre cadre",
        "Un sujet lié à une obligation applicable peut demander une action immédiate. Faites vérifier ce point auprès des sources ou interlocuteurs compétents lorsque la réponse dépend de votre effectif, de votre activité ou de votre situation. Dans notre entreprise de mobilier, une demande de traçabilité peut relever des attentes d’un client, d’un engagement du contrat ou d’une règle précise, selon le cas. La personne chargée des achats vérifie ce qui est effectivement demandé et les justificatifs acceptés. Cette distinction permet de choisir la bonne réponse. Vous pouvez inscrire dans votre grille une colonne « motif de priorité » avec trois formulations concrètes : prévenir un dommage, répondre à une exigence confirmée, ou saisir une opportunité repérée. Un enjeu peut relever de plusieurs motifs."
      ],
      [
        "Choisir et expliquer les trois priorités",
        "Notre PME retient la manutention sur les chantiers, la traçabilité des matériaux et la réduction des chutes de panneaux. Elle choisit la manutention parce que les situations d’exposition reviennent et qu’elles touchent directement les équipes. Elle retient la traçabilité parce qu’une demande client est déjà formalisée et que les achats peuvent améliorer les justificatifs. Elle donne une place aux chutes parce que les quantités semblent importantes et que l’atelier peut tester des réglages. Le dirigeant écrit une phrase par priorité et consigne les autres enjeux à revoir. La consommation d’énergie reste dans la liste de suivi, avec une date de revue. Les personnes consultées savent ainsi comment leur retour a été utilisé et quand les sujets restés en attente seront réexaminés."
      ],
      [
        "Transformer chaque priorité en test",
        "Une priorité sert à orienter une décision. Pour la manutention, le chef de chantier choisit avec l’équipe une configuration fréquente et teste un moyen de manutention adapté. Il note ce qui change sur un chantier représentatif. Pour la traçabilité, la personne chargée des achats sélectionne les cinq références les plus demandées et rassemble pour chacune le justificatif et sa date de validité. Pour les chutes, le responsable d’atelier suit pendant deux semaines les pertes sur une famille de panneaux et recherche les causes les plus fréquentes. Pour chaque test, fixez une date, un responsable et un résultat observable. Si une action exige un investissement, l’essai fournit une base pour décider. Les ajustements doivent rester cohérents avec les mesures de prévention et les méthodes de travail de l’entreprise."
      ],
      [
        "Prévoir la prochaine décision",
        "Planifiez une revue courte six à huit semaines plus tard. Au début de la réunion, relisez la phrase qui expliquait chaque choix. Puis regardez les faits nouveaux. L’essai de manutention a-t-il fonctionné sur les chantiers difficiles ? Les références prioritaires disposent-elles désormais d’une preuve exploitable ? Quelle cause explique le plus de chutes ? Choisissez une décision par sujet : poursuivre, ajuster ou engager un autre test. Si un nouvel événement change l’importance d’un enjeu, documentez la raison du reclassement. Réservez aussi quelques minutes aux signaux des sujets mis en attente. L’équipe garde ainsi une trace de ses choix et peut expliquer à un client ou à un salarié ce qui a conduit à une action particulière."
      ],
      [
        "Le premier pas dans La Fabrique",
        "Ouvrez la grille des enjeux prioritaires dans La Fabrique à Impact. Notez cinq sujets liés à votre activité. Pour chacun, écrivez un fait, une source et une conséquence possible. Invitez une personne de l’équipe à confronter votre lecture. Retenez trois priorités que vous pouvez expliquer en une phrase chacune. Pour celle qui part en premier, inscrivez dans le plan d’action une mesure réalisable, un responsable et une date de revue. Si une donnée vous manque, transformez ce manque en question à éclaircir et indiquez qui y répondra. Votre première grille sera déjà utile si elle débouche sur une décision claire. Au prochain épisode, nous verrons comment suivre les effets de ces décisions dans un tableau de bord. Merci de votre écoute."
      ]
    ],
    "sources": []
  },
  {
    "modelId": "08-01",
    "slug": "tableau-de-bord-rse",
    "title": "Faire vivre son tableau de bord RSE",
    "modelLabel": "Tableau de bord RSE",
    "summary": "Choisir les bons indicateurs, fiabiliser leur calcul et faire déboucher une revue sur des décisions.",
    "chapters": [
      [
        "Partir de la décision à prendre",
        "Bienvenue dans les podcasts de La Fabrique à Impact. Aujourd’hui, construisons un tableau de bord RSE qu’une petite équipe peut réellement tenir. Prenons une entreprise de service et d’installation. Elle veut réduire ses kilomètres, améliorer l’accueil sécurité des nouveaux arrivants et mieux couvrir ses achats à risque. Elle reçoit des données de trois systèmes différents et ses chefs d’équipe ont très peu de temps. La question de départ est simple. Que voulons-nous décider lorsque nous regardons nos chiffres ? Nous allons choisir quelques indicateurs, préciser comment les produire et organiser une revue qui débouche sur une action. Vous pourrez faire l’exercice dans le modèle de tableau de bord proposé dans La Fabrique à Impact."
      ],
      [
        "Choisir un indicateur relié à chaque priorité",
        "Pour les déplacements, l’entreprise cherche à organiser les interventions avec moins de trajets évitables. Elle décide de suivre les kilomètres parcourus et les kilomètres par intervention, avec le même périmètre de véhicules d’un mois à l’autre. Pour l’accueil sécurité, elle veut que les nouveaux arrivants reçoivent les informations avant leur première intervention. Elle suit la part des personnes concernées dont l’accueil est documenté avant le départ sur site. Pour les achats, elle suit la part des fournisseurs prioritaires dont les justificatifs choisis par l’entreprise sont à jour. Ce tableau tient sur quelques lignes. Chaque indicateur doit pouvoir être expliqué par quelqu’un qui connaît l’activité. Si le lien avec une action est difficile à expliquer, revenez à la question de départ."
      ],
      [
        "Décrire le calcul pour qu’un collègue puisse le refaire",
        "Prenons le calcul des kilomètres par intervention. Au numérateur, comptez les kilomètres des véhicules qui servent aux interventions dans le périmètre choisi. Au dénominateur, comptez les interventions clôturées par les équipes couvertes. Écrivez les règles. Que fait-on des trajets réalisés pour une formation ? Comment traite-t-on une intervention qui dure plusieurs jours ? Quelle date détermine le mois de rattachement ? Cette méthode peut être simple, du moment que deux personnes obtiennent le même résultat à partir des mêmes données. Indiquez aussi l’unité et la source. Pour les kilomètres, cela peut être le relevé mensuel des compteurs. Pour les interventions, le registre du logiciel métier. Conservez une preuve de l’extraction ou un emplacement stable pour la retrouver."
      ],
      [
        "Garder une référence et une cible réaliste",
        "Dans notre exemple, l’équipe calcule une moyenne de cinquante kilomètres par intervention sur le premier trimestre. Elle veut tester le regroupement des tournées et se donne une cible de quarante-cinq kilomètres au dernier trimestre. C’est une baisse de dix pour cent sur le ratio, sous réserve d’un périmètre comparable. La cible rend la discussion concrète. Inscrivez la période de référence, la valeur obtenue et la période cible. Lorsque l’équipe ne dispose pas encore de données fiables, commencez par fixer une échéance pour produire la mesure de départ. Sur un indicateur exprimé en pourcentage, affichez aussi le nombre de cas concernés. Quatre accueils sur cinq ne donnent pas la même lecture que quarante sur cinquante, même si les deux résultats valent quatre-vingts pour cent."
      ],
      [
        "Choisir la bonne fréquence",
        "La fréquence dépend du moment où une décision est possible. Les tournées peuvent être ajustées chaque semaine, mais une remontée mensuelle peut suffire pour comparer les effets. L’accueil sécurité se vérifie avant la prise de poste, puis se présente sous forme de bilan lors de la revue. Les justificatifs fournisseurs peuvent être suivis à leur échéance, avec un point périodique pour les éléments manquants. Désignez une personne qui produit la donnée et une autre, si nécessaire, qui décide de la réponse. Pour les justificatifs, l’acheteur collecte la preuve. Pour une exception sur un fournisseur prioritaire, le dirigeant peut avoir à décider avec lui. La colonne « fréquence » décrit quand le chiffre est mis à jour. La colonne « responsable » indique qui s’assure que cette mise à jour est faite."
      ],
      [
        "Séparer les résultats des données manquantes",
        "Supposons que deux véhicules n’aient pas remonté leur kilométrage en avril. Dans le tableau, indiquez « donnée incomplète » et précisez le périmètre couvert. Cette période ne doit pas être présentée comme une vraie baisse des kilomètres. Si vous devez afficher une estimation, distinguez-la d’une mesure et conservez la méthode. Lorsque la donnée devient disponible, corrigez la période et gardez une trace de la modification. Les petites entreprises peuvent tenir ce suivi dans un tableau simple avec un lien vers la preuve ou le fichier d’origine. Pour les indicateurs sociaux, veillez à ce que les informations affichées au groupe restent agrégées. Notre équipe suit le nombre d’accueils et leur couverture, sans afficher dans le tableau partagé les données personnelles des salariés."
      ],
      [
        "Lire ensemble le volume et le ratio",
        "En mai, l’entreprise compare deux situations. Le mois précédent, elle a parcouru cinq mille kilomètres pour cent interventions, soit cinquante kilomètres par intervention. Ce mois-ci, elle a parcouru cinq mille quatre cents kilomètres pour cent vingt interventions, soit quarante-cinq kilomètres par intervention. L’efficacité moyenne s’améliore. Le kilométrage total a pourtant augmenté avec l’activité. Si le sujet est l’organisation des tournées, le ratio apporte un éclairage. Si l’objectif est de réduire l’effet total des déplacements, il faut aussi suivre le volume. Demandez ensuite ce qui a changé. Un secteur nouveau, des interventions plus longues ou une zone géographique différente peuvent expliquer une partie de l’écart. Une lecture croisée donne une base pour décider quelles pratiques garder ou ajuster."
      ],
      [
        "Organiser une revue qui débouche sur une action",
        "Réunissez les responsables pendant quinze à vingt minutes. Commencez par les écarts qui appellent une décision. Pour chacun, demandez ce qui a probablement changé, quelle vérification manque et quelle action peut être engagée. Dans notre entreprise, l’accueil sécurité a été documenté pour quatre personnes sur cinq. L’équipe découvre que le nouveau collaborateur arrivé sur un site distant a échappé au circuit habituel. Le responsable ajoute une vérification avant toute première affectation et choisit une date pour revoir le résultat. Inscrivez cette décision dans le plan d’action, avec le nom du pilote et une date. À la revue suivante, demandez si l’action a été menée et si elle a réglé la situation. Le tableau de bord peut rester bref si les décisions sont suivies ailleurs."
      ],
      [
        "Faire évoluer le tableau au rythme de l’entreprise",
        "Tous les quelques mois, reprenez vos indicateurs à la lumière du travail accompli. Une source devenue trop coûteuse ou peu fiable peut être remplacée. Lorsque la définition change, documentez la date du changement et vérifiez si vous pouvez recalculer la période de référence. Dans le cas contraire, inscrivez le changement de série clairement. Vous pouvez aussi retirer un indicateur si l’équipe sait expliquer pourquoi il n’aide plus à décider. Conservez l’historique utile pour répondre aux demandes de vos clients ou partenaires. Si un client demande un format précis, cherchez d’abord quelles données de votre tableau peuvent être réutilisées. Votre système reste compatible avec vos décisions internes tout en évitant une deuxième collecte parallèle pour des données déjà bien documentées."
      ],
      [
        "Le premier pas dans La Fabrique",
        "Ouvrez le modèle de tableau de bord RSE dans La Fabrique à Impact. Choisissez une seule priorité. Formulez la décision que vous voulez pouvoir prendre. Écrivez un indicateur, son unité, sa source, sa fréquence et le nom de la personne qui l’actualise. Saisissez une première valeur, ou planifiez son calcul si la donnée manque. Fixez la prochaine revue. À cette date, notez un résultat et la décision qu’il vous inspire. Cela peut être un essai à poursuivre ou une cause à examiner sur le terrain. Revenez ensuite à vos autres priorités. Un tableau de bord commence à rendre service dès que quelqu’un peut s’appuyer sur lui pour décider et vérifier ce qui a changé. Merci de votre écoute et à bientôt."
      ]
    ],
    "sources": []
  }
];

export const podcastFor = (modelId: string) => documentPodcasts.find(episode => episode.modelId === modelId);
