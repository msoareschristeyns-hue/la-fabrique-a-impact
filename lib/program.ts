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
  videoBrief: string;
  why: string;
  understand: { explanation: string; example: string };
  /** L'ordre sert de clé d'enregistrement : ajouter une tâche à la fin, ne jamais les déplacer. */
  tasks: string[];
  /** Les précisions suivent l’ordre des tâches enregistrées. */
  actionGuidance: readonly [string, string, string];
  documents: ProgramDocument[];
  proof: string;
  indicator: string;
  link?: { label: string; href: string };
};

export type ProgramStep = {
  id: number;
  title: string;
  goal: string;
  understand: string;
  actionGoal: string;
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
    understand: 'Transformez les résultats du diagnostic en décisions. Écoutez les personnes concernées, choisissez trois priorités, puis donnez à chacune un objectif et une première action.',
    actionGoal: 'À la fin de cette étape, gardez une note de cadrage, trois priorités validées et une première action datée par priorité.',
    themes: [
      {
        id: 'comprendre', title: 'Comprendre la démarche', video: 'Pourquoi se lancer dans la RSE quand on est une petite entreprise ?',
        videoBrief: 'À partir d’une demande client et d’un exemple d’atelier, la vidéo montrera comment définir un premier périmètre, nommer un référent et doser l’effort de départ.',
        why: 'Savoir pourquoi vous vous lancez évite que la RSE passe après les urgences.',
        understand: {
          explanation: 'La responsabilité sociétale des entreprises (RSE) se traduit dans vos décisions de tous les jours, comme les achats, les conditions de travail ou la consommation d’énergie. Pour démarrer, précisez ce qui motive l’entreprise, où elle va agir, qui suivra la démarche et quels moyens seront disponibles.',
          example: 'Un client demande des preuves RSE à une PME industrielle. La direction désigne la responsable qualité comme référente et lui réserve deux heures par mois pour réunir les documents déjà disponibles. Elle commence par l’atelier et les achats, les deux activités visées par la demande du client.',
        },
        tasks: ['Relire les résultats du diagnostic', 'Écrire les deux ou trois raisons de lancer la démarche', 'Décider du temps et des moyens que vous pouvez y consacrer'],
        actionGuidance: [
          'Ouvrez votre diagnostic. Relevez les trois priorités affichées et notez celle qui mérite une décision rapide.',
          'Dans « Cadrer ma démarche RSE », indiquez vos motivations et les activités ou sites par lesquels vous commencez.',
          'Dans le même formulaire, nommez le référent et notez le créneau, l’équipe ou le budget dont il dispose.',
        ],
        documents: [word('01', 'Fiche d’identité RSE'), template('comprendre-rse', 'Note de cadrage RSE', essential), soon('Synthèse du diagnostic')],
        proof: 'La note de cadrage validée par la direction.', indicator: 'Taux de réponse au diagnostic', link: { label: 'Voir mon diagnostic', href: '/diagnostic/' },
      },
      {
        id: 'ecouter', title: 'Écouter son entourage', video: 'Écouter ses parties prenantes sans y passer des semaines',
        videoBrief: 'La vidéo proposera trois questions réutilisables pour un échange court avec un salarié, un client et un fournisseur, puis une méthode pour regrouper les réponses.',
        why: 'Vos salariés, clients et fournisseurs voient des sujets que vous ne voyez pas.',
        understand: {
          explanation: 'Les parties prenantes sont les personnes qui influencent votre activité ou en ressentent les effets. Demandez-leur ce qui fonctionne, ce qui pose problème et ce qu’elles changeraient en priorité. Notez aussi les avis qui divergent.',
          example: 'Dans un atelier de menuiserie, les salariés signalent une gêne liée aux poussières, un client demande la provenance du bois et le fournisseur propose une solution de traçabilité. La direction dispose de trois informations pour préparer ses décisions.',
        },
        tasks: ['Lister les personnes et groupes qui comptent pour l’entreprise', 'Interroger au moins un salarié, un client et un fournisseur', 'Noter ce qui revient le plus souvent'],
        actionGuidance: [
          'Dans un tableau, notez qui est touché par votre activité et qui peut aider à la faire évoluer. Choisissez trois personnes à contacter en premier.',
          'Prévoyez dix minutes par échange. Demandez ce qui fonctionne, ce qui gêne et quelle amélioration la personne ferait en premier.',
          'Regroupez les observations par sujet. Séparez les demandes qui reviennent et les signaux isolés qui méritent quand même une vérification.',
        ],
        documents: [template('parties-prenantes', 'Cartographie des parties prenantes'), written('03-006', 'Questionnaire parties prenantes'), outline('03-007', 'Compte rendu de consultation')],
        proof: 'La synthèse des réponses, sans citer de nom.', indicator: 'Nombre de personnes consultées', link: clients,
      },
      {
        id: 'priorites', title: 'Choisir ses priorités', video: 'Choisir trois priorités RSE, et accepter de laisser le reste pour plus tard',
        videoBrief: 'La vidéo montrera comment croiser le diagnostic et les retours du terrain, puis justifier le choix de trois sujets et la mise en attente des autres.',
        why: 'Le diagnostic propose trois priorités. Vos échanges permettent de les confirmer ou d’en discuter.',
        understand: {
          explanation: 'Croisez ce que le diagnostic révèle avec ce que les personnes consultées observent. Pour départager deux sujets, regardez la gravité des conséquences, le nombre de personnes touchées et votre capacité à agir. Consignez la raison du choix.',
          example: 'Une imprimerie retient les risques de manutention, les chutes de papier et la traçabilité des matières. Elle reporte son projet de nouveaux emballages, dont l’impact est moins important à ce stade.',
        },
        tasks: ['Relire les trois priorités du diagnostic', 'Les comparer aux attentes entendues', 'Valider les trois sujets avec la direction'],
        actionGuidance: [
          'Copiez les trois priorités proposées dans la grille. Pour chacune, ajoutez un fait précis qui explique son classement.',
          'Comparez chaque sujet aux retours recueillis. Donnez plus de poids à un enjeu grave ou très fréquent, même s’il est difficile à traiter.',
          'Faites arbitrer les trois sujets par la direction. Notez la décision et fixez une date pour revoir les sujets reportés.',
        ],
        documents: [word('03', 'Grille des enjeux prioritaires', essential)],
        proof: 'La grille datée et validée.', indicator: 'Trois priorités retenues', link: priorities,
      },
      {
        id: 'cap', title: 'Fixer le cap', video: 'Écrire un objectif RSE simple et vérifiable',
        videoBrief: 'La vidéo transformera un objectif vague en cible vérifiable, avec un point de départ, une unité, une date et une source.',
        why: 'Un objectif chiffré permet de savoir si vous avancez. « Faire mieux » ne se vérifie pas.',
        understand: {
          explanation: 'Un objectif relie une situation mesurée à un résultat attendu, avec une date et un périmètre. Précisez l’unité et la source du chiffre. Si l’activité varie, choisissez un indicateur qui en tient compte.',
          example: 'Une imprimerie passe de « réduire les chutes » à « passer de 8 kg à 6 kg de chutes pour 100 kg de papier utilisé d’ici fin juin », en s’appuyant sur les pesées de l’atelier.',
        },
        tasks: ['Mesurer la situation de départ pour chaque priorité', 'Fixer une cible réaliste et une date', 'Noter d’où viennent les chiffres'],
        actionGuidance: [
          'Prenez une donnée existante pour chaque sujet, par exemple une facture, un relevé de pesée ou un registre. Précisez le mois et le site.',
          'Écrivez une cible par priorité sous la forme « passer de … à … d’ici … ». Vérifiez avec le responsable qu’elle est réaliste.',
          'Dans votre tableau, ajoutez la source, la méthode de calcul et la personne qui pourra reproduire la mesure.',
        ],
        documents: [written('02-016', 'Objectifs RSE annuels et pluriannuels', essential)],
        proof: 'Les objectifs signés par la direction.', indicator: 'Part d’objectifs chiffrés et datés', link: priorities,
      },
      {
        id: 'plan', title: 'Bâtir le plan', video: 'Construire un plan d’action RSE qui tient dans l’agenda',
        videoBrief: 'La vidéo montrera comment remplir un plan simple avec une action, un responsable, une échéance, des moyens et un résultat observable.',
        why: 'Un plan court et suivi vaut mieux qu’une longue liste oubliée.',
        understand: {
          explanation: 'Une action se pilote quand on sait qui la mène, ce qu’elle doit produire et quand elle sera revue. Estimez l’effort au départ et prévoyez un résultat observable qui vous dira si l’action peut être étendue.',
          example: 'Une entreprise de nettoyage confie à sa cheffe d’équipe un essai de dosage sur deux sites pendant un mois. Elle prévoit de comparer la consommation de produit et les retours des agents avant de généraliser.',
        },
        tasks: ['Choisir une première action pour chaque priorité', 'Désigner un responsable et une date', 'Estimer le temps et le coût'],
        actionGuidance: [
          'Choisissez une action qui peut commencer avec les moyens disponibles. Décrivez le résultat attendu en une phrase.',
          'Demandez au responsable pressenti d’accepter la mission et fixez un rendez-vous court pour regarder le résultat.',
          'Notez les heures à prévoir, les achats éventuels et ce qui pourrait bloquer. Décidez ce qui doit être arbitré avant le démarrage.',
        ],
        documents: [word('04', 'Plan d’action RSE', essential), written('02-017', 'Budget RSE')],
        proof: 'Le plan daté, avec un responsable pour chaque action.', indicator: 'Part d’actions menées dans les délais', link: { label: 'Ouvrir mon plan', href: '/actions/' },
      },
    ],
  },
  {
    id: 2, title: 'Stratégie et gouvernance', pillar: 'Stratégie & gouvernance', goal: 'Chacun sait qui décide, qui pilote et quelles règles l’entreprise se donne.',
    understand: 'Donnez à la démarche une place dans les décisions courantes. La direction fixe les règles et arbitre les moyens. Le référent suit les engagements et lui remonte les points à trancher.',
    actionGoal: 'À la fin de cette étape, chacun doit pouvoir retrouver les engagements, le référent et la date du prochain point de suivi.',
    themes: [
      {
        id: 'pilotage', title: 'Organiser le pilotage', video: 'Le référent RSE : son rôle, son temps et ses limites',
        videoBrief: 'La vidéo précisera les décisions que la direction garde, celles que le référent prépare et la manière dont un responsable d’action rend compte.',
        why: 'Quand tout le monde est responsable, personne ne relance. Une personne coordonne, avec l’appui de la direction.',
        understand: {
          explanation: 'La direction décide des priorités et des moyens. Le référent prépare les points de suivi, recueille les preuves et signale les blocages. Les responsables de terrain restent chargés des actions qui relèvent de leur travail.',
          example: 'Dans une PME de maintenance, l’assistante qualité tient le tableau des actions. Le chef d’atelier suit les actions de sécurité et la direction tranche chaque mois les demandes de temps ou de budget.',
        },
        tasks: ['Signer l’engagement de la direction', 'Choisir une personne volontaire pour suivre la démarche', 'Convenir de sa mission, de son temps et d’un point régulier'],
        actionGuidance: [
          'Préparez une page datée avec le périmètre, les priorités et les moyens accordés. Présentez-la à la direction pour validation.',
          'Choisissez avec l’équipe une personne qui connaît l’activité et peut dégager du temps. Confirmez à qui elle remonte les décisions à prendre.',
          'Inscrivez dans son agenda un créneau régulier et définissez ce qu’elle suit chaque mois. Faites un premier point après le démarrage.',
        ],
        documents: [written('02-007', 'Engagement formel de la direction', essential), written('02-013', 'Fiche de fonction du référent RSE'), template('gouvernance-rse', 'Fiche de gouvernance RSE'), outline('02-012', 'Matrice des rôles et responsabilités RSE')],
        proof: 'L’engagement daté et signé.', indicator: 'Temps réservé au référent, en heures par mois',
      },
      {
        id: 'engagements', title: 'Affirmer ses engagements', video: 'Politique ou charte RSE : laquelle écrire, et que mettre dedans ?',
        videoBrief: 'La vidéo distinguera politique et charte RSE, puis montrera comment transformer une intention générale en engagement applicable et vérifiable.',
        why: 'Clients et salariés doivent pouvoir lire ce que vous promettez. N’écrivez que ce que vous pouvez tenir.',
        understand: {
          explanation: 'Une politique RSE fixe vos orientations. Une charte les rend concrètes pour les personnes qui doivent s’en servir. Formulez chaque engagement de façon à pouvoir dire où il s’applique et montrer comment il est tenu.',
          example: 'Une agence s’engage à proposer une solution de réparation avant de remplacer son parc informatique. Son registre de demandes permet de retrouver les équipements concernés et la décision prise.',
        },
        tasks: ['Choisir les engagements que vous pouvez tenir', 'Ajouter un exemple concret pour chacun', 'Faire signer et diffuser le document'],
        actionGuidance: [
          'Retenez deux ou trois engagements liés à vos priorités. Pour chacun, indiquez où il s’applique et qui peut en suivre la mise en œuvre.',
          'Ajoutez une situation de travail et une trace possible, comme un contrôle d’achat, une tournée réorganisée ou un relevé de suivi.',
          'Faites valider la version datée, puis déposez-la à un endroit connu de l’équipe. Présentez les changements lors du prochain point.',
        ],
        documents: [word('07', 'Politique RSE', essential), written('02-002', 'Charte RSE'), template('entreprise-mission', 'Canevas raison d’être & mission')],
        proof: 'La politique signée, avec sa date de diffusion.', indicator: 'Part de l’équipe informée',
      },
      {
        id: 'equipe', title: 'Embarquer l’équipe', video: 'Présenter la RSE à son équipe en quinze minutes',
        videoBrief: 'La vidéo proposera un déroulé de point d’équipe en quinze minutes pour présenter une priorité, faire émerger une idée et convenir de la suite.',
        why: 'Les bonnes idées viennent souvent du terrain. Une courte présentation suffit pour ouvrir la discussion.',
        understand: {
          explanation: 'Une équipe s’approprie la démarche si elle voit ce qui va changer dans son travail et peut influencer le premier essai. Après la discussion, expliquez quelles idées seront testées et quelles décisions demandent encore du temps.',
          example: 'Lors d’un point d’équipe, un grossiste demande où les cartons s’accumulent. Les préparateurs proposent de rapprocher le matériel de réemploi du poste d’emballage. L’équipe teste leur idée pendant deux semaines.',
        },
        tasks: ['Présenter les priorités et la première action', 'Recueillir les questions et les idées', 'Répondre aux idées et annoncer la suite'],
        actionGuidance: [
          'Au prochain point d’équipe, présentez la situation de départ, l’action proposée et la raison de son choix en cinq minutes.',
          'Demandez ce qui faciliterait l’action et ce qui pourrait la bloquer. Notez les réponses sur un support partagé.',
          'Annoncez l’idée retenue, qui l’essaiera et quand vous en parlerez à nouveau. Expliquez le sort des autres propositions.',
        ],
        documents: [written('02-021', 'Présentation de la démarche à l’équipe', essential), template('engager-collaborateurs', 'Plan d’engagement collaborateurs')],
        proof: 'La feuille de présence et les idées retenues.', indicator: 'Taux de participation', link: actions,
      },
      {
        id: 'ethique', title: 'Éthique et anticorruption', video: 'Cadeaux, conflits d’intérêts : où est la limite ?',
        videoBrief: 'La vidéo mettra en situation une invitation et un intérêt personnel dans un achat, puis montrera comment signaler le doute et documenter la décision.',
        why: 'Une règle simple, connue à l’avance, protège l’entreprise et les personnes.',
        understand: {
          explanation: 'Un conflit d’intérêts apparaît quand un intérêt personnel peut peser sur une décision professionnelle. Donnez des repères simples sur les cadeaux, les invitations et les liens avec un fournisseur, ainsi qu’un contact à consulter en cas de doute.',
          example: 'Un fournisseur invite la personne qui prépare un appel d’offres à un événement. Elle signale l’invitation avant de répondre et confie la validation du choix à son responsable.',
        },
        tasks: ['Repérer les situations à risque dans votre activité', 'Écrire la règle pour les cadeaux et les invitations', 'Dire à qui parler en cas de doute'],
        actionGuidance: [
          'Avec les personnes qui achètent ou vendent, repérez les moments exposés, par exemple la sélection d’un fournisseur, les cadeaux ou les invitations.',
          'Écrivez quand déclarer ou faire valider une proposition et comment garder une trace de la décision. Illustrez la règle par deux cas de votre activité.',
          'Indiquez un interlocuteur et une solution de recours si cette personne est concernée. Vérifiez que l’équipe sait où retrouver l’information.',
        ],
        documents: [word('08', 'Code éthique'), outline('04-005', 'Procédure cadeaux et invitations'), outline('04-007', 'Politique conflits d’intérêts'), outline('04-015', 'Procédure d’alerte éthique', duty('Obligatoire dès 50 salariés', 50))],
        proof: 'Le code remis à l’équipe.', indicator: 'Part de salariés sensibilisés',
      },
      {
        id: 'obligations', title: 'Risques et obligations', video: 'Repérer les règles qui vous concernent vraiment',
        videoBrief: 'La vidéo montrera comment distinguer une règle applicable, une exigence client et un engagement volontaire dans un registre simple.',
        why: 'Les règles dépendent de votre taille et de votre métier. Une liste à jour évite les oublis.',
        understand: {
          explanation: 'Distinguez les règles applicables à votre entreprise, les engagements pris auprès de clients et les pratiques que vous adoptez volontairement. Pour chaque point, indiquez la source, la personne qui le suit et la date de la prochaine vérification.',
          example: 'Un atelier crée trois lignes distinctes pour le suivi des déchets, les justificatifs demandés par un donneur d’ordre et son objectif volontaire de réemploi des palettes.',
        },
        tasks: ['Lister les règles liées à votre effectif et à votre activité', 'Noter ce qui est fait et ce qui manque', 'Faire vérifier les points incertains par un spécialiste'],
        actionGuidance: [
          'Ouvrez un tableau par site ou activité. Pour chaque point recensé, indiquez sa source et le périmètre auquel il semble s’appliquer.',
          'Ajoutez la preuve disponible, la prochaine échéance et un responsable. Marquez les points qui restent à vérifier.',
          'Regroupez vos questions et adressez-les au spécialiste compétent. Datez la réponse et mettez à jour le tableau avec la conclusion.',
        ],
        documents: [word('09', 'Registre de conformité', essential), template('cadre-rse', 'Registre des exigences RSE'), soon('Calendrier des obligations')],
        proof: 'Le registre à jour.', indicator: 'Part d’exigences vérifiées',
      },
      {
        id: 'revue', title: 'Suivre et décider', video: 'Faire le point RSE en trente minutes par trimestre',
        videoBrief: 'La vidéo montrera un ordre du jour de revue en trente minutes, avec un résultat, un écart, une décision et une personne chargée du suivi.',
        why: 'Un rendez-vous court et régulier garde la démarche vivante.',
        understand: {
          explanation: 'Une revue RSE sert à prendre des décisions. Comparez les résultats à la cible, identifiez le blocage principal et décidez si l’action doit être poursuivie, ajustée ou remplacée.',
          example: 'Une PME constate que son essai de réemploi a réduit les achats de cartons, mais créé un encombrement au quai. La direction maintient l’essai sur un seul format et désigne un responsable pour la zone de stockage.',
        },
        tasks: ['Fixer les quatre dates de l’année', 'Regarder les actions, les résultats et les blocages', 'Écrire les décisions prises'],
        actionGuidance: [
          'Bloquez un court rendez-vous par trimestre avec le référent et la direction. Partagez l’ordre du jour avant la réunion.',
          'Apportez le plan d’action et les derniers chiffres. Identifiez les actions qui avancent, les écarts et le principal obstacle à lever.',
          'Pour chaque décision, notez qui fait quoi et pour quand. En début de réunion suivante, vérifiez l’exécution.',
        ],
        documents: [outline('02-018', 'Revue de direction RSE'), outline('02-015', 'Registre des décisions RSE')],
        proof: 'Le compte rendu de la revue.', indicator: 'Nombre de revues par an', link: actions,
      },
    ],
  },
  {
    id: 3, title: 'Environnement', pillar: 'Environnement', goal: 'Vous connaissez vos principaux impacts et vous réduisez ceux qui comptent le plus.',
    understand: 'Repérez les principales pressions liées à votre activité, de vos achats à vos livraisons. Choisissez où agir à partir de vos données de terrain, puis mesurez l’effet du premier changement.',
    actionGoal: 'À la fin de cette étape, ayez au moins un impact mesuré et un premier essai dont vous pourrez comparer les résultats.',
    themes: [
      {
        id: 'impacts', title: 'Connaître ses impacts', video: 'Où se cache l’impact de votre activité ?',
        videoBrief: 'La vidéo suivra une activité de l’achat à la sortie du produit pour repérer les principaux flux et choisir celui à mesurer en premier.',
        why: 'L’impact principal n’est pas toujours celui qu’on imagine. Regardez avant d’agir.',
        understand: {
          explanation: 'Un impact environnemental est un effet de l’activité sur les ressources, les milieux ou le climat. Suivez les flux de matières et d’énergie de vos achats jusqu’aux déchets et au transport pour repérer les postes qui justifient un examen plus précis.',
          example: 'Une menuiserie pensait commencer par l’éclairage. En regardant ses achats et ses bennes, elle repère surtout des chutes importantes dues aux formats commandés. Elle examine d’abord le découpage et le choix des panneaux.',
        },
        tasks: ['Faire le tour des locaux, des achats et des déplacements', 'Repérer les trois impacts les plus importants', 'Choisir une première action'],
        actionGuidance: [
          'Parcourez un site avec la personne qui connaît les flux. Relevez l’énergie, l’eau, les matières, les déchets et le transport qui reviennent le plus.',
          'Indiquez pour chaque impact une donnée accessible et un ordre de grandeur. Classez les trois principaux postes à partir de ces observations.',
          'Sur le premier poste retenu, définissez un test d’amélioration et une mesure avant/après, avec un responsable et une date.',
        ],
        documents: [word('10', 'Diagnostic environnemental', essential), outline('08-001', 'Politique environnementale'), outline('08-005', 'Plan d’action environnemental')],
        proof: 'Le diagnostic rempli et daté.', indicator: 'Part d’impacts suivis par une action', link: actions,
      },
      {
        id: 'energie', title: 'Énergie', video: 'Réduire sa facture avant d’investir',
        videoBrief: 'La vidéo montrera comment lire des kilowattheures sur une facture, repérer un usage hors production et mesurer l’effet d’un réglage.',
        why: 'Les premiers gains viennent souvent des réglages et des habitudes.',
        understand: {
          explanation: 'Distinguez les euros facturés des kilowattheures consommés. Comparez des périodes proches en tenant compte des horaires d’ouverture, de la météo et du volume produit. Vous pourrez mieux juger l’effet d’un réglage.',
          example: 'Une boulangerie suit la consommation de son four en dehors des heures de production. Elle teste une plage de préchauffage plus courte et compare les kilowattheures par lot, avec le même produit.',
        },
        tasks: ['Réunir douze mois de factures', 'Repérer les appareils et les horaires qui consomment le plus', 'Tester un réglage pendant un mois et comparer'],
        actionGuidance: [
          'Relevez par mois les kilowattheures et le site concerné. Repérez les mois atypiques et notez les événements qui les expliquent.',
          'Pendant une semaine, notez les horaires de fonctionnement de deux appareils importants. Regardez s’ils tournent hors des périodes utiles.',
          'Avec le responsable de l’équipement, retenez un réglage compatible avec le service attendu. Comparez les kilowattheures sur des périodes similaires.',
        ],
        documents: [word('11', 'Suivi des consommations d’énergie', essential), outline('08-021', 'Plan de sobriété énergétique')],
        proof: 'Les factures d’énergie.', indicator: 'Consommation en kWh par an',
      },
      {
        id: 'carbone', title: 'Carbone', video: 'Le bilan carbone expliqué simplement',
        videoBrief: 'La vidéo montrera un calcul simple à partir d’une donnée d’activité, puis comment consigner le périmètre, le facteur et les limites de l’estimation.',
        why: 'Un ordre de grandeur suffit pour savoir où agir en premier.',
        understand: {
          explanation: 'Un premier bilan estime les émissions à partir de données d’activité, comme des litres de carburant, des kilowattheures ou des quantités achetées. Pour chaque estimation, gardez la source, l’année et le facteur utilisé afin de pouvoir la vérifier ou l’améliorer.',
          example: 'Une entreprise de services commence par ses déplacements. Elle rassemble les kilomètres des véhicules et les trajets en train, puis documente les données qu’elle devra préciser pour élargir le calcul.',
        },
        tasks: ['Lister vos sources d’émissions', 'Réunir les données déjà disponibles', 'Calculer un premier résultat en notant vos sources'],
        actionGuidance: [
          'Listez les postes liés à l’énergie, au transport et aux achats. Précisez les sites et la période que vous souhaitez couvrir.',
          'Pour vos postes principaux, collectez des données physiques, par exemple des litres de carburant, des kilowattheures ou des kilos achetés.',
          'Utilisez des facteurs documentés adaptés à vos données. Indiquez la version des facteurs, les hypothèses et les postes encore manquants.',
        ],
        documents: [template('carbone', 'Plan de collecte carbone'), outline('08-010', 'Bilan des émissions de gaz à effet de serre', duty('Obligatoire au-delà de 500 salariés', 501)), outline('08-017', 'Trajectoire de réduction carbone')],
        proof: 'Les données et le calcul, avec leurs sources.', indicator: 'Tonnes de CO₂ équivalent par an',
      },
      {
        id: 'climat', title: 'Chaleur et climat', video: 'Fortes chaleurs : protéger l’équipe et l’activité',
        videoBrief: 'La vidéo montrera comment repérer les postes exposés à la chaleur et préparer avec l’équipe l’organisation des journées les plus chaudes.',
        why: 'Les épisodes de chaleur touchent aussi les bureaux, les ateliers et les livraisons.',
        understand: {
          explanation: 'Votre exposition à la chaleur dépend des locaux, du poste et du moment de la journée. Repérez aussi les conséquences sur l’activité, notamment les interruptions de production ou les tournées décalées. Préparez avec l’équipe la manière de s’organiser quand un épisode est annoncé.',
          example: 'Un atelier constate que la zone de préparation est la plus chaude en fin d’après-midi. Avec l’équipe, il planifie les opérations exigeantes plus tôt et désigne qui adapte l’organisation lorsque la chaleur augmente.',
        },
        tasks: ['Évaluer le risque de chaleur pour chaque poste', 'Prévoir l’eau, les pauses et l’adaptation des horaires', 'Reporter ces mesures dans le document unique'],
        actionGuidance: [
          'Avec les personnes concernées, repérez les zones, heures et tâches où la chaleur gêne le travail. Notez aussi les contraintes des tournées.',
          'Préparez avec l’équipe les adaptations possibles par poste. Précisez qui ajuste l’organisation et comment prévenir les personnes concernées.',
          'Consignez les mesures et la personne chargée de leur mise en œuvre dans le document unique. Revoyez-les après un épisode chaud.',
        ],
        documents: [written('08-029', 'Fiche fortes chaleurs et risques climatiques', duty('Risque à évaluer dans le document unique'))],
        proof: 'Le risque évalué et les mesures affichées.', indicator: 'Part de postes exposés équipés',
      },
      {
        id: 'deplacements', title: 'Déplacements et livraisons', video: 'Rouler moins, livrer mieux',
        videoBrief: 'La vidéo montrera comment relever les trajets, repérer les regroupements possibles et vérifier que le service client reste satisfaisant.',
        why: 'Regrouper les trajets fait gagner du temps, du carburant et de l’argent.',
        understand: {
          explanation: 'Les trajets ne répondent pas tous au même besoin. Séparez les livraisons, les déplacements professionnels et les trajets domicile-travail. Regardez pour chacun la fréquence, le taux de remplissage et les contraintes horaires avant de changer l’organisation.',
          example: 'Un distributeur regroupe les livraisons d’un secteur sur deux jours et garde un créneau pour les urgences. Il compare le kilométrage et le taux de livraison à l’heure pendant quatre semaines.',
        },
        tasks: ['Relever les trajets d’un mois ordinaire', 'Repérer ceux à regrouper ou à éviter', 'Tester une nouvelle organisation'],
        actionGuidance: [
          'Sur quatre semaines, relevez les kilomètres, le motif des trajets et la fréquence des livraisons, sans collecter de détails personnels inutiles.',
          'Sur une carte ou dans un tableau, repérez deux tournées proches. Vérifiez les créneaux clients et la capacité du véhicule.',
          'Testez le regroupement sur un secteur. Comparez les kilomètres, le remplissage et les retards avec les semaines précédentes.',
        ],
        documents: [template('logistique-responsable', 'Plan d’amélioration logistique'), outline('08-025', 'Politique déplacements professionnels'), outline('08-024', 'Plan de mobilité', duty('Parfois obligatoire dès 50 salariés', 50))],
        proof: 'Le relevé des trajets.', indicator: 'Kilomètres ou litres de carburant par an',
      },
      {
        id: 'dechets', title: 'Déchets et réemploi', video: 'Le meilleur déchet est celui qu’on évite',
        videoBrief: 'La vidéo prendra un flux de déchets d’une PME et montrera comment choisir entre prévention, réemploi et tri, puis mesurer l’effet d’un essai.',
        why: 'Trier est utile, mais acheter moins et réutiliser l’est davantage.',
        understand: {
          explanation: 'Cherchez d’abord où la matière pourrait être économisée ou réutilisée. Pour le reste, identifiez le flux et sa destination. Une pesée ponctuelle sur une semaine représentative suffit souvent pour choisir le premier essai.',
          example: 'Une entreprise d’assemblage fait reprendre les bacs de livraison par son fournisseur et conserve un relevé des retours. Elle suit ensuite le nombre de cartons jetables commandés.',
        },
        tasks: ['Lister vos déchets et leur destination', 'Vérifier les règles de tri et de suivi qui vous concernent', 'Choisir un déchet à éviter ou à réemployer'],
        actionGuidance: [
          'Pour chaque bac, notez le contenu, le volume approximatif, le site et le prestataire. Prenez comme point de départ une semaine ordinaire.',
          'Avec votre prestataire, vérifiez où vont les flux et quels justificatifs sont disponibles. Consignez les points à faire vérifier.',
          'Choisissez un flux récurrent à réduire. Comparez les quantités avant et après le test, par exemple les cartons achetés ou les kilos jetés.',
        ],
        documents: [template('economie-circulaire', 'Canevas d’expérimentation circulaire'), outline('09-008', 'Registre des déchets', duty('Obligatoire selon vos déchets', Infinity)), outline('09-011', 'Plan de réduction des déchets')],
        proof: 'Le registre et les bons d’enlèvement.', indicator: 'Kilos de déchets et part valorisée',
      },
      {
        id: 'eau', title: 'Eau, pollution et biodiversité', video: 'Trois sujets oubliés, même au bureau',
        videoBrief: 'La vidéo montrera comment lire un relevé d’eau et faire un tour du site pour repérer une fuite, un stockage exposé ou un écoulement à examiner.',
        why: 'Produits d’entretien, fuites ou espaces verts : de petits gestes comptent aussi.',
        understand: {
          explanation: 'Regardez à la fois les volumes d’eau et les risques pour le milieu autour du site. Les relevés aident à repérer une fuite. L’observation des zones de stockage, des écoulements et des espaces verts révèle d’autres points de vigilance.',
          example: 'Un garagiste repère une consommation d’eau en dehors des heures d’ouverture. En parallèle, il fait vérifier le rangement des bidons et le chemin de l’eau de pluie autour de la zone de stockage.',
        },
        tasks: ['Relever la consommation d’eau et chercher les fuites', 'Lister les produits dangereux et leur stockage', 'Regarder ce que vos sites changent pour la nature'],
        actionGuidance: [
          'Comparez les derniers relevés et vérifiez si le compteur tourne hors activité. Signalez une consommation inexpliquée pour diagnostic.',
          'Passez en revue les zones de stockage avec le responsable du site. Notez les contenants, l’emplacement et les points nécessitant une vérification.',
          'Marchez autour du site et repérez où l’eau s’écoule et où les espaces verts sont entretenus. Retenez un point à améliorer ou à faire diagnostiquer.',
        ],
        documents: [outline('09-002', 'Diagnostic consommation d’eau'), outline('09-024', 'Inventaire des substances chimiques'), outline('09-030', 'Diagnostic biodiversité')],
        proof: 'Les factures d’eau et l’inventaire à jour.', indicator: 'Mètres cubes d’eau par an',
      },
    ],
  },
  {
    id: 4, title: 'Social et conditions de travail', pillar: 'Social & conditions de travail', goal: 'L’équipe travaille en sécurité, elle est écoutée et elle peut évoluer.',
    understand: 'Examinez le travail tel qu’il se fait au quotidien. Les échanges avec l’équipe vous aident à choisir des améliorations de sécurité, d’organisation ou de compétences adaptées aux postes.',
    actionGoal: 'À la fin de cette étape, choisissez avec l’équipe une amélioration du travail à tester et fixez une date pour en faire le bilan.',
    themes: [
      {
        id: 'securite', title: 'Santé et sécurité', video: 'Le document unique : un outil utile, pas un classeur',
        videoBrief: 'La vidéo montrera comment passer de l’observation d’une situation de travail à une action de prévention suivie dans le document unique.',
        why: 'Les personnes qui font le travail connaissent les risques. Partez de leur quotidien.',
        understand: {
          explanation: 'Un danger est ce qui peut causer un dommage. Le risque dépend de la manière dont les personnes y sont exposées. Observez aussi les tâches rares, les pannes et les pics d’activité pour repérer les situations qui échappent à la routine.',
          example: 'Dans un atelier, les opérateurs déplacent des pièces lourdes à la main lorsque le chariot est pris. L’équipe prévoit une zone d’attente et teste une aide à la manutention sur les commandes les plus lourdes.',
        },
        tasks: ['Observer chaque poste avec la personne concernée', 'Noter les risques et les mesures dans le document unique', 'Choisir les premières actions et les dater'],
        actionGuidance: [
          'Choisissez des situations représentatives, y compris les pannes ou les pics de charge. Demandez à l’équipe où elle doit improviser.',
          'Pour chaque situation, notez le danger, les personnes exposées et les moyens existants. Faites vérifier les points que vous maîtrisez mal.',
          'Commencez par les situations les plus préoccupantes. Attribuez une action, une échéance et un moyen de vérifier son efficacité.',
        ],
        documents: [word('12', 'Trame DUERP', always), written('07-003', 'Plan d’actions de prévention', duty('Obligatoire dès le premier salarié, programme annuel dès 50')), outline('07-007', 'Registre incidents et presqu’accidents'), outline('07-008', 'Fiche d’analyse d’accident')],
        proof: 'Le document unique daté.', indicator: 'Nombre d’accidents et de jours d’arrêt',
      },
      {
        id: 'qvct', title: 'Qualité de vie au travail', video: 'Repérer la surcharge avant l’arrêt de travail',
        videoBrief: 'La vidéo montrera comment ouvrir une discussion sur la charge de travail, choisir un essai d’organisation et comparer la situation après cet essai.',
        why: 'La fatigue et la surcharge se voient souvent avant l’arrêt, à condition d’en parler.',
        understand: {
          explanation: 'La qualité de vie et des conditions de travail (QVCT) porte sur les moyens de bien faire son travail. Regardez la charge, les interruptions, la clarté des priorités et la possibilité d’exprimer un problème. Un essai sur l’organisation permet d’évaluer une amélioration.',
          example: 'Dans un service client, les urgences arrivent sur trois canaux. L’équipe essaie une file commune et une permanence tournante, puis compare les interruptions et les demandes en attente.',
        },
        tasks: ['Interroger l’équipe de façon anonyme', 'Partager les résultats avec elle', 'Choisir une amélioration à essayer'],
        actionGuidance: [
          'Posez quelques questions sur la charge, les interruptions et les moyens. Dans une petite équipe, regroupez les réponses pour limiter l’identification.',
          'Présentez deux ou trois constats au collectif. Demandez quelles situations les expliquent et faites valider les sujets à traiter.',
          'Testez un changement d’organisation pendant deux semaines. Fixez à l’avance un repère de suivi, par exemple le nombre d’interruptions.',
        ],
        documents: [outline('07-021', 'Baromètre QVCT'), outline('07-020', 'Plan d’action QVCT'), outline('06-009', 'Charte droit à la déconnexion', duty('À partir de 50 salariés, à défaut d’accord', 50))],
        proof: 'Les résultats anonymes du baromètre.', indicator: 'Taux d’absentéisme',
      },
      {
        id: 'egalite', title: 'Égalité et inclusion', video: 'Recruter et promouvoir sans biais',
        videoBrief: 'La vidéo illustrera une grille de recrutement fondée sur les compétences et une méthode pour examiner un écart entre situations comparables.',
        why: 'Des critères écrits aident à décider sur les compétences, et à le montrer.',
        understand: {
          explanation: 'L’égalité se travaille dans les décisions de recrutement, d’évolution, de rémunération et d’accès à la formation. Définissez les critères à l’avance et comparez des situations similaires pour repérer les différences à expliquer ou à corriger.',
          example: 'Une PME recrute un responsable d’atelier. Elle propose le même exercice et les mêmes questions à chaque candidature, puis note les décisions d’après les compétences observées.',
        },
        tasks: ['Écrire les critères avant chaque recrutement', 'Comparer les salaires à poste équivalent', 'Corriger un écart ou un obstacle repéré'],
        actionGuidance: [
          'Préparez les compétences attendues, les questions communes et les critères de décision avant de voir les candidatures.',
          'Avec les personnes habilitées, comparez des postes similaires en tenant compte des responsabilités et de l’ancienneté. Évitez les données nominatives dans la restitution.',
          'Choisissez une cause à examiner ou un obstacle concret à lever. Attribuez l’action et mesurez son effet lors de la prochaine revue.',
        ],
        documents: [outline('06-022', 'Politique de non-discrimination'), outline('06-021', 'Politique égalité professionnelle', duty('Plan à partir de 50 salariés, à défaut d’accord', 50)), outline('06-027', 'Politique handicap et inclusion')],
        proof: 'Les critères de recrutement écrits.', indicator: 'Écart de rémunération entre femmes et hommes',
      },
      {
        id: 'respect', title: 'Respect au travail', video: 'Harcèlement : reconnaître, réagir, protéger',
        videoBrief: 'La vidéo expliquera comment réagir à un signalement, identifier le bon interlocuteur et limiter l’accès aux informations communiquées.',
        why: 'Chacun doit savoir ce qui est interdit et à qui parler, avant qu’un problème arrive.',
        understand: {
          explanation: 'Les règles de respect doivent se traduire dans les situations de travail. Expliquez quels comportements doivent être signalés, à qui parler et comment l’information sera traitée. Prévoyez un autre contact si le responsable direct est concerné.',
          example: 'Une entreprise de services présente deux interlocuteurs à l’équipe et précise qui reçoit le signalement. Elle illustre la procédure par un exemple de remarques humiliantes répétées devant des collègues.',
        },
        tasks: ['Afficher les règles et les contacts utiles', 'Désigner une personne à qui parler', 'Expliquer à l’équipe comment un signalement est traité'],
        actionGuidance: [
          'Publiez une page interne qui précise les comportements à signaler et les contacts. Montrez où la retrouver à chaque nouvelle arrivée.',
          'Identifiez un contact principal et une autre personne si le premier contact est impliqué. Clarifiez leur rôle et l’accès aux informations.',
          'Expliquez comment l’alerte est reçue, orientée et suivie. Gardez les échanges confidentiels et sollicitez un appui compétent si nécessaire.',
        ],
        documents: [written('06-023', 'Politique de lutte contre le harcèlement', essential), outline('06-024', 'Procédure de signalement du harcèlement')],
        proof: 'L’information affichée.', indicator: 'Part de l’équipe informée',
      },
      {
        id: 'competences', title: 'Compétences', video: 'Préparer les métiers de demain dans une petite équipe',
        videoBrief: 'La vidéo montrera comment repérer un savoir-faire détenu par une seule personne, organiser son transfert et vérifier l’autonomie acquise.',
        why: 'Si une seule personne sait faire, l’entreprise est fragile.',
        understand: {
          explanation: 'Repérez les tâches où l’absence d’une seule personne pourrait désorganiser l’activité. Demandez quels gestes ou connaissances sont difficiles à transmettre, puis prévoyez un apprentissage en situation de travail.',
          example: 'Une seule personne sait régler la machine principale d’un atelier. Elle rédige une fiche simple et accompagne deux collègues jusqu’à ce qu’ils puissent effectuer le réglage de manière autonome.',
        },
        tasks: ['Lister les savoir-faire indispensables', 'Prévoir les entretiens de parcours professionnel', 'Choisir les formations de l’année'],
        actionGuidance: [
          'Dressez la liste des tâches qui bloqueraient l’activité si une personne s’absentait. Inscrivez qui sait faire et qui pourrait apprendre.',
          'Préparez un calendrier d’entretiens et quelques questions sur les souhaits d’évolution, les besoins du poste et l’apprentissage sur le terrain.',
          'Choisissez une formation ou un binôme de transmission pour un besoin prioritaire. Fixez un exercice qui permettra de vérifier l’autonomie.',
        ],
        documents: [written('06-034', 'Trame d’entretien de parcours professionnel', always), outline('06-032', 'Matrice de compétences'), outline('06-031', 'Plan de formation')],
        proof: 'Les entretiens signés : la première année, puis tous les quatre ans.', indicator: 'Heures de formation par salarié',
      },
      {
        id: 'accueil', title: 'Accueillir et fidéliser', video: 'Réussir les premières semaines d’un nouveau salarié',
        videoBrief: 'La vidéo proposera un parcours d’intégration court, avec un référent, les consignes utiles et deux points de suivi.',
        why: 'Les premières semaines comptent beaucoup dans l’envie de rester.',
        understand: {
          explanation: 'L’accueil prépare la personne à travailler en sécurité, à trouver de l’aide et à comprendre les attentes du poste. Les premiers points de suivi servent à repérer ce qui manque avant que cela ne devienne une difficulté durable.',
          example: 'Un transporteur remet un planning d’intégration à sa nouvelle recrue, désigne un collègue référent et vérifie au bout d’une semaine que les consignes, le matériel et les contacts sont accessibles.',
        },
        tasks: ['Préparer le poste avant l’arrivée', 'Prévoir un point après une semaine et après un mois', 'Demander à la personne ce qui a manqué'],
        actionGuidance: [
          'Préparez avant l’arrivée les accès, le matériel et les consignes utiles. Donnez le nom du collègue qui accompagnera la personne.',
          'Mettez deux créneaux dans l’agenda. Au premier, vérifiez les repères et les moyens. Au second, regardez la prise en main du poste.',
          'Demandez ce qui aurait facilité la première semaine. Corrigez un point dans le guide d’accueil ou dans la préparation du poste.',
        ],
        documents: [word('13', 'Tableau de bord RH'), outline('06-002', 'Livret d’accueil'), outline('06-012', 'Liste de contrôle d’intégration')],
        proof: 'La liste d’intégration remplie.', indicator: 'Taux de départs',
      },
    ],
  },
  {
    id: 5, title: 'Achats responsables', pillar: 'Achats responsables', goal: 'Vos achats suivent des règles claires et vos fournisseurs savent ce que vous attendez.',
    understand: 'Concentrez vos efforts sur les achats qui vous engagent le plus. Définissez des critères utiles avant la commande, puis discutez des améliorations possibles avec les fournisseurs concernés.',
    actionGoal: 'À la fin de cette étape, disposez d’une liste de fournisseurs prioritaires et gardez la trace d’un achat comparé selon vos nouveaux critères.',
    themes: [
      {
        id: 'fournisseurs', title: 'Connaître ses fournisseurs', video: 'Quels fournisseurs regarder en premier ?',
        videoBrief: 'La vidéo montrera comment croiser dépense, dépendance et risque pour sélectionner les trois fournisseurs à examiner en premier.',
        why: 'Inutile de tous les examiner. Quelques fournisseurs concentrent l’essentiel des dépenses ou des risques.',
        understand: {
          explanation: 'La dépense est un premier repère. Regardez aussi si le fournisseur est remplaçable, ce qui se passerait en cas d’arrêt et s’il existe un risque pour les personnes ou l’environnement. Certains fournisseurs à faible dépense méritent ainsi un suivi rapproché.',
          example: 'Une entreprise agroalimentaire dépense peu pour un emballage spécifique, mais ne peut pas expédier sans lui. Elle le place parmi ses trois achats à examiner en premier.',
        },
        tasks: ['Lister vos principaux fournisseurs', 'Repérer ceux dont vous dépendez ou qui présentent un risque', 'Choisir les trois à regarder en premier'],
        actionGuidance: [
          'Exportez les achats des douze derniers mois. Notez le fournisseur, la famille achetée, la dépense et le site concerné.',
          'Ajoutez les fournisseurs sans alternative rapide et les achats qui posent une question sociale ou environnementale particulière.',
          'Retenez trois fournisseurs et notez pourquoi chacun est prioritaire. Fixez la première question à poser lors du prochain échange.',
        ],
        documents: [template('vigilance-fournisseurs', 'Cartographie des risques fournisseurs')],
        proof: 'La cartographie datée.', indicator: 'Part des achats couverte',
      },
      {
        id: 'regles-achat', title: 'Fixer ses règles d’achat', video: 'Acheter responsable sans acheter plus cher ?',
        videoBrief: 'La vidéo comparera deux offres selon leur coût d’usage, leur durée de vie et le service disponible, puis proposera une règle à réutiliser.',
        why: 'Le prix d’achat ne dit pas tout : l’usage, l’entretien et la durée de vie coûtent aussi.',
        understand: {
          explanation: 'Les règles d’achat facilitent les décisions répétées, depuis la définition du besoin jusqu’à la fin de vie du produit. Le coût total peut inclure l’entretien, le temps perdu en cas de panne, les consommables et le remplacement.',
          example: 'Avant d’acheter un équipement, une PME compare l’achat, la location et le matériel reconditionné. Elle demande pour chaque option la durée de garantie, la disponibilité des pièces et le coût de maintenance.',
        },
        tasks: ['Choisir trois règles simples', 'Les expliquer aux personnes qui achètent', 'Les appliquer au prochain achat important'],
        actionGuidance: [
          'Retenez des règles applicables à votre activité, par exemple vérifier le besoin, demander une option réparée et comparer le coût d’usage.',
          'Préparez une fiche courte et testez-la sur un devis déjà reçu avec les collègues qui passent les commandes.',
          'Joignez la fiche à la prochaine demande de devis. Après la commande, notez ce qui a aidé la décision et ce que vous simplifierez.',
        ],
        documents: [word('14', 'Charte achats responsables', essential), outline('05-011', 'Politique achats responsables')],
        proof: 'La charte diffusée aux acheteurs.', indicator: 'Part d’acheteurs sensibilisés',
      },
      {
        id: 'criteres-achat', title: 'Choisir avec des critères RSE', video: 'Deux questions RSE à ajouter à vos devis',
        videoBrief: 'La vidéo proposera deux critères vérifiables pour un devis et une méthode pour justifier l’arbitrage final.',
        why: 'Un critère annoncé dès le départ permet de comparer les offres équitablement.',
        understand: {
          explanation: 'Choisissez des critères précis et liés à ce que vous achetez. Expliquez aux fournisseurs comment ils seront comparés et quelle preuve est attendue. Posez les mêmes questions aux candidats pour garder une trace claire de la décision.',
          example: 'Pour des vêtements de travail, une entreprise demande la durée de disponibilité des pièces de remplacement et le prix d’une réparation type. Elle compare ces réponses au prix d’achat et à la durée d’usage estimée.',
        },
        tasks: ['Choisir deux questions adaptées à l’achat', 'Les ajouter à la demande de devis', 'Garder la trace du choix final'],
        actionGuidance: [
          'Pour l’achat à venir, choisissez deux critères que le fournisseur peut prouver, par exemple la disponibilité des pièces ou le poids de l’emballage.',
          'Posez les mêmes questions aux candidats. Indiquez la preuve attendue et la place du critère dans la comparaison.',
          'Conservez le tableau des réponses et la raison du choix. Notez les preuves obtenues et les critères impossibles à départager.',
        ],
        documents: [outline('05-017', 'Critères RSE dans les consultations'), outline('05-018', 'Grille de sélection fournisseurs')],
        proof: 'La grille remplie pour un achat.', indicator: 'Part d’achats avec un critère RSE',
      },
      {
        id: 'attentes', title: 'Partager ses attentes', video: 'Parler RSE à un fournisseur sans le braquer',
        videoBrief: 'La vidéo donnera un exemple d’échange fournisseur pour formuler une attente prioritaire, demander une preuve utile et convenir d’une suite réaliste.',
        why: 'Un fournisseur avance mieux quand la demande est claire et réaliste.',
        understand: {
          explanation: 'Une charte fournisseur ouvre une discussion sur ce qui compte dans la relation commerciale. Expliquez l’attente prioritaire, le délai dont vous disposez et les éléments que le fournisseur produit déjà. Vous pourrez calibrer la demande avec lui.',
          example: 'Une PME demande à son transporteur comment il suit les kilomètres et le remplissage des véhicules. Ils conviennent de partager les chiffres dont il dispose déjà et de revoir les tournées ensemble.',
        },
        tasks: ['Expliquer votre démarche en quelques phrases', 'Envoyer la charte aux fournisseurs choisis', 'Écouter leurs difficultés'],
        actionGuidance: [
          'Écrivez un message court avec le sujet prioritaire, la raison de votre demande et le résultat que vous attendez.',
          'Envoyez la charte aux fournisseurs prioritaires avec les points directement liés à leur prestation. Donnez un contact et une date de retour.',
          'Lors du point de suivi, demandez ce qui est déjà disponible et ce qui bloque. Convenez d’une première réponse acceptable pour les deux parties.',
        ],
        documents: [word('15', 'Charte fournisseurs'), outline('05-028', 'Clauses RSE contractuelles')],
        proof: 'Les chartes signées.', indicator: 'Part de fournisseurs signataires',
      },
      {
        id: 'evaluer', title: 'Évaluer et accompagner', video: 'Évaluer un petit fournisseur sans l’accabler',
        videoBrief: 'La vidéo montrera comment exploiter un questionnaire court, vérifier un point important et suivre une amélioration convenue avec le fournisseur.',
        why: 'Quelques questions utiles valent mieux qu’un long formulaire sans réponse.',
        understand: {
          explanation: 'Adaptez l’évaluation à la criticité de l’achat et à la taille du fournisseur. Vérifiez une réponse par un document utile ou un échange de terrain, puis suivez une amélioration convenue pour savoir si elle a été mise en œuvre.',
          example: 'Un acheteur demande à un sous-traitant comment il suit les déchets de l’atelier. Ensemble, ils choisissent de vérifier la traçabilité d’un flux prioritaire au prochain point fournisseurs.',
        },
        tasks: ['Envoyer un questionnaire court', 'Relire les réponses et demander les preuves utiles', 'Convenir d’une amélioration et d’une date'],
        actionGuidance: [
          'Préparez quelques questions adaptées au risque de l’achat, puis testez le questionnaire avec un fournisseur avant de l’étendre.',
          'Identifiez une réponse qui mérite d’être vérifiée. Demandez la pièce correspondante ou proposez un échange quand elle n’existe pas encore.',
          'Inscrivez l’amélioration convenue, le responsable et la date du point suivant dans votre tableau fournisseurs.',
        ],
        documents: [outline('05-016', 'Questionnaire RSE fournisseurs'), outline('05-019', 'Grille de notation RSE fournisseurs'), outline('05-027', 'Plan d’actions correctives fournisseur')],
        proof: 'Les questionnaires reçus.', indicator: 'Part de fournisseurs évalués',
      },
      {
        id: 'paiement', title: 'Droits humains et paiement', video: 'Ce qui se joue derrière un prix très bas',
        videoBrief: 'La vidéo montrera comment repérer un achat qui appelle des questions sur les conditions de production et mesurer les retards de paiement de l’entreprise.',
        why: 'Un prix trop bas peut cacher de mauvaises conditions de travail. Un paiement tardif fragilise un petit fournisseur.',
        understand: {
          explanation: 'Des prix, délais ou volumes difficiles à tenir peuvent accroître la pression chez un fournisseur. Examinez les conditions de production et vos propres pratiques de commande, de paiement et de modification des délais lorsqu’un signal appelle un échange.',
          example: 'Après plusieurs paiements tardifs, une PME constate que ses factures attendent la validation du bon de livraison. Elle clarifie la responsabilité à la réception et suit les factures effectivement payées à échéance.',
        },
        tasks: ['Repérer les achats venant de secteurs ou de pays à risque', 'Mesurer votre délai de paiement réel', 'Corriger les retards répétés'],
        actionGuidance: [
          'Pour vos achats prioritaires, notez ce que vous connaissez de la production et de la sous-traitance. Demandez une précision sur les situations mal documentées.',
          'Comparez un échantillon de dates d’échéance et de paiement. Repérez les retards et l’étape à laquelle les factures se bloquent.',
          'Choisissez une cause récurrente, comme une réception non confirmée. Désignez la personne qui la traite et suivez le taux de paiements à l’échéance.',
        ],
        documents: [outline('05-003', 'Cartographie des risques droits humains'), outline('05-036', 'Politique délais de paiement')],
        proof: 'Le relevé des dates de paiement.', indicator: 'Délai moyen de paiement, en jours',
      },
    ],
  },
  {
    id: 6, title: 'Ancrage territorial', pillar: 'Ancrage territorial', goal: 'Votre entreprise est utile autour d’elle et peut le montrer.',
    understand: 'Identifiez un besoin près de chez vous auquel votre entreprise peut répondre avec ses compétences, ses achats ou sa capacité d’accueil. Donnez au partenariat un résultat attendu et un moment pour en faire le bilan.',
    actionGoal: 'À la fin de cette étape, fixez avec un partenaire local une contribution réalisable et conservez une trace de ce qui a été fait.',
    themes: [
      {
        id: 'territoire', title: 'Connaître son territoire', video: 'Votre entreprise compte pour ses voisins',
        videoBrief: 'La vidéo montrera comment cartographier les acteurs locaux autour d’un site et identifier un besoin commun qui débouche sur une action.',
        why: 'Beaucoup d’acteurs locaux cherchent des entreprises avec qui avancer.',
        understand: {
          explanation: 'Votre territoire dépend de l’endroit où vous recrutez, achetez, livrez ou exercez vos activités. Commencez par un périmètre que vous pouvez expliquer. Identifiez ensuite les acteurs qui partagent un besoin avec l’entreprise.',
          example: 'Une entreprise de maintenance cartographie les centres de formation et les employeurs proches de ses sites. Les premiers échanges font ressortir un besoin commun de faire connaître les métiers techniques.',
        },
        tasks: ['Lister les acteurs proches : mairie, écoles, associations, entreprises', 'Rencontrer au moins l’un d’eux', 'Choisir un besoin auquel vous pouvez répondre'],
        actionGuidance: [
          'Définissez votre périmètre, par exemple le bassin d’emploi. Listez cinq acteurs proches et notez leur domaine d’activité.',
          'Contactez un interlocuteur et demandez quel besoin concret il rencontre et quelle contribution une PME pourrait apporter.',
          'Retenez une action compatible avec vos moyens et convenez d’un premier rendez-vous pour préciser la contribution.',
        ],
        documents: [outline('10-014', 'Politique engagement territorial'), soon('Carte des acteurs locaux')],
        proof: 'La carte remplie.', indicator: 'Nombre d’acteurs rencontrés',
      },
      {
        id: 'local', title: 'Acheter et recruter local', video: 'Local ne veut pas toujours dire plus cher',
        videoBrief: 'La vidéo montrera comment définir un périmètre local, mesurer une part d’achats et comparer un fournisseur proche sur le service autant que sur le prix.',
        why: 'Un partenaire proche est souvent plus réactif, et les trajets sont plus courts.',
        understand: {
          explanation: 'Définissez ce que vous comptez comme local et utilisez la même définition pour suivre d’une année à l’autre. Pour vos achats, examinez les avantages concrets d’un partenaire proche, comme le délai de dépannage ou la possibilité de reprendre des emballages.',
          example: 'Une PME élargit ses demandes de devis à deux spécialistes proches de son atelier. Pour choisir, elle compare le prix, le délai d’intervention et la disponibilité des pièces.',
        },
        tasks: ['Mesurer la part actuelle de vos achats locaux', 'Demander un devis à un fournisseur proche', 'Partager vos offres d’emploi avec les acteurs locaux'],
        actionGuidance: [
          'Définissez le périmètre local et calculez le montant des achats correspondants sur une période donnée. Utilisez la même base de calcul à la prochaine mesure.',
          'Invitez un fournisseur qui peut répondre à un besoin réel. Comparez délai, dépannage et conditions sur les mêmes critères que les autres offres.',
          'Partagez une offre pertinente avec un acteur local de l’emploi et notez le nombre de candidatures reçues via ce canal.',
        ],
        documents: [outline('10-019', 'Plan d’action emploi et achats locaux')],
        proof: 'La liste des fournisseurs locaux.', indicator: 'Part des achats locaux',
      },
      {
        id: 'insertion', title: 'Emploi et insertion', video: 'Travailler avec une structure d’insertion',
        videoBrief: 'La vidéo présentera les points à cadrer avec une structure d’insertion avant une première prestation ou un premier accueil.',
        why: 'Une commande ou un accueil peut aider une personne à retrouver un emploi.',
        understand: {
          explanation: 'Un partenariat d’insertion fonctionne quand l’activité confiée est adaptée et que l’accompagnement est organisé. Discutez du rythme, des besoins de formation, du rôle du tuteur et du résultat attendu avec la structure partenaire.',
          example: 'Une PME confie un premier lot de reconditionnement de caisses à une structure d’insertion. Les équipes définissent ensemble les critères de contrôle et font le bilan avant d’élargir la prestation.',
        },
        tasks: ['Repérer une structure d’insertion proche', 'Choisir une prestation ou un accueil possible', 'Faire le bilan après la première expérience'],
        actionGuidance: [
          'Contactez une structure du bassin d’emploi et demandez quelles prestations ou modalités d’accueil elle peut accompagner.',
          'Décrivez un premier lot simple, les critères qualité, le calendrier et la personne qui assurera le suivi côté entreprise.',
          'Faites le bilan avec la structure sur le résultat, l’organisation et les retours des personnes. Décidez ce qu’il faut ajuster avant une suite.',
        ],
        documents: [soon('Fiche partenariat insertion')],
        proof: 'Le contrat ou la commande.', indicator: 'Heures d’insertion par an',
      },
      {
        id: 'partenariats', title: 'Écoles et associations', video: 'Un partenariat utile aux deux',
        videoBrief: 'La vidéo montrera comment définir un besoin partagé, l’apport de chaque partenaire et un résultat à vérifier après l’action.',
        why: 'Un partenariat dure quand chacun sait ce qu’il apporte et ce qu’il reçoit.',
        understand: {
          explanation: 'Partez d’un besoin partagé et précisez l’apport de chacun. Une école peut apporter une expertise ou un regard neuf. L’entreprise peut fournir un terrain d’étude, du matériel ou des situations de travail à découvrir.',
          example: 'Un lycée professionnel et un atelier de mécanique organisent une demi-journée de découverte. Ils se mettent d’accord sur le programme, l’encadrement et le retour des élèves.',
        },
        tasks: ['Choisir un partenaire en lien avec votre métier', 'Écrire les engagements de chacun', 'Fixer un point de bilan'],
        actionGuidance: [
          'Choisissez une école ou une association dont le besoin correspond à votre savoir-faire. Proposez un premier échange sur une action précise.',
          'Écrivez sur une page le résultat attendu, les personnes disponibles, le matériel éventuel et le calendrier.',
          'Prévoyez un point court après l’action. Recueillez les retours de chaque partie avant de reconduire ou d’ajuster le partenariat.',
        ],
        documents: [outline('10-018', 'Registre des partenariats associatifs'), soon('Convention de partenariat')],
        proof: 'La convention signée.', indicator: 'Nombre de partenariats actifs',
      },
      {
        id: 'mecenat', title: 'Mécénat', video: 'Donner de l’argent, du temps ou un savoir-faire',
        videoBrief: 'La vidéo illustrera plusieurs formes de soutien et expliquera quoi convenir avec l’association et quoi vérifier avant de s’engager.',
        why: 'Un don utile répond à un besoin précis, même s’il est modeste.',
        understand: {
          explanation: 'Identifiez avec l’association ce qui lui serait réellement utile. Le soutien peut prendre la forme de matériel, de temps ou d’un apport financier. Si vous envisagez un traitement fiscal, faites vérifier la situation avant d’annoncer un avantage.',
          example: 'Un bureau d’études consacre deux demi-journées à aider une association à organiser ses données. Ils conviennent d’un résultat concret et gardent une trace datée du temps consacré.',
        },
        tasks: ['Choisir la cause et le type de don', 'Vérifier les règles fiscales avec votre comptable', 'Garder les reçus et les attestations'],
        actionGuidance: [
          'Demandez à l’association ce dont elle a besoin. Estimez le temps, la quantité de matériel ou le montant que vous pouvez engager.',
          'Transmettez les informations sur l’association et le soutien envisagé à votre comptable avant de retenir un traitement fiscal.',
          'Rangez l’accord, les justificatifs et une trace de la contribution dans le même dossier. Notez la date et la période concernée.',
        ],
        documents: [outline('10-015', 'Politique mécénat'), outline('10-016', 'Registre des dons et partenariats'), outline('10-017', 'Plan de mécénat de compétences')],
        proof: 'Les reçus et les attestations.', indicator: 'Euros ou heures donnés par an',
      },
      {
        id: 'contribution', title: 'Mesurer sa contribution', video: 'Montrer son utilité locale sans gonfler les chiffres',
        videoBrief: 'La vidéo montrera comment chiffrer ses achats et ses actions locales à partir de sources identifiables, en précisant ce que les chiffres représentent.',
        why: 'Quelques chiffres sourcés sont plus crédibles qu’une grande promesse.',
        understand: {
          explanation: 'Décrivez ensemble les moyens engagés et les résultats observés, avec un périmètre et une période. Une somme dépensée auprès d’entreprises proches décrit un flux d’achat. Pour montrer un effet sur l’emploi ou la formation, il faut une observation distincte.',
          example: 'Une PME indique ses achats auprès de fournisseurs de son département et le nombre de jeunes accueillis en découverte métier sur l’année. Son tableau précise les sources de chaque chiffre.',
        },
        tasks: ['Compter les emplois et les achats sur votre territoire', 'Ajouter un exemple concret', 'Noter les sources et les limites'],
        actionGuidance: [
          'Fixez un périmètre géographique. Relevez les emplois et les achats auprès de fournisseurs locaux sur la période choisie.',
          'Choisissez un partenariat ou une action d’accueil. Décrivez le résultat observé et ce que le partenaire en retient.',
          'Joignez la source de chaque chiffre. Précisez le périmètre, l’année et les données manquantes avant d’utiliser le résultat.',
        ],
        documents: [outline('10-020', 'Mesure de l’impact territorial')],
        proof: 'Le bilan annuel, avec ses sources.', indicator: 'Emplois et achats sur le territoire',
      },
    ],
  },
  {
    id: 7, title: 'Clients et marché', pillar: 'Clients & marché', goal: 'Vous répondez vite aux clients, avec des preuves et des mots justes.',
    understand: 'Préparez des réponses que vos clients peuvent vérifier. Appuyez-vous sur leurs retours pour améliorer l’offre, l’accueil et la manière dont vous protégez les informations qu’ils vous confient.',
    actionGoal: 'À la fin de cette étape, préparez des réponses clients justifiées et corrigez au moins un obstacle dans l’offre ou le parcours client.',
    themes: [
      {
        id: 'questionnaires', title: 'Répondre aux questionnaires', video: 'Répondre une fois, réutiliser dix fois',
        videoBrief: 'La vidéo montrera comment préparer une réponse réutilisable en reliant une question client, une preuve et un périmètre.',
        why: 'Les clients posent souvent les mêmes questions. Vos réponses validées vous font gagner du temps.',
        understand: {
          explanation: 'Préparez une réserve de réponses datées et vérifiées. Gardez pour chaque réponse le sujet, le périmètre concerné, la preuve et sa date. Au moment de répondre, relisez la question exacte et vérifiez que le document est toujours à jour.',
          example: 'Deux clients demandent des informations sur les déchets. L’entreprise reprend ses données de collecte, puis précise pour l’un les déchets de l’atelier et pour l’autre les seuls emballages du site demandé.',
        },
        tasks: ['Réunir les questions déjà reçues', 'Relier chaque réponse à une preuve', 'Faire valider les réponses avant l’envoi'],
        actionGuidance: [
          'Rassemblez les derniers questionnaires et regroupez les questions qui se répètent. Identifiez celles qui demandent un périmètre différent.',
          'Pour chaque réponse réutilisable, ajoutez le document source, l’année, le site concerné et la personne qui suit la donnée.',
          'Faites relire les réponses sensibles ou ambiguës par leur responsable. Conservez un exemplaire daté de la version envoyée.',
        ],
        documents: [template('csrd', 'Matrice des demandes clients'), word('16', 'Grille de réponse au questionnaire client'), word('17', 'Export de réponses validées pour le client'), soon('Sommaire du dossier de preuves')],
        proof: 'Des réponses reliées à une pièce.', indicator: 'Part de réponses prouvées', link: clients,
      },
      {
        id: 'communiquer', title: 'Communiquer honnêtement', video: 'Écoblanchiment : les mots à éviter',
        videoBrief: 'La vidéo prendra une affirmation vague et montrera comment la réécrire en précisant le périmètre, la période et la preuve disponible.',
        why: 'Des mots vagues comme « vert » ou « écologique » peuvent tromper et vous exposer.',
        understand: {
          explanation: 'Une affirmation environnementale est plus facile à vérifier si elle précise le produit, le site, la période et la méthode de comparaison. Appuyez chaque phrase sur la preuve correspondante et relisez ce que le public peut raisonnablement en déduire.',
          example: 'Après un changement de conditionnement, une entreprise publie le poids d’emballage économisé par colis sur sa gamme standard, comparé à l’emballage précédent. Elle conserve les fiches techniques utilisées pour calculer l’écart.',
        },
        tasks: ['Relire votre site et vos brochures', 'Retirer ou préciser les promesses vagues', 'Associer une preuve à chaque affirmation'],
        actionGuidance: [
          'Relevez les messages qui emploient par exemple « vert », « durable » ou « neutre ». Notez où ils sont affichés.',
          'Pour chaque message, indiquez ce qui a concrètement changé, sur quel produit ou site et à quelle date. Reformulez selon les preuves disponibles.',
          'Associez la méthode ou le justificatif à la formulation retenue et faites-la relire avant la mise à jour des supports.',
        ],
        documents: [template('marketing-responsable', 'Grille de validation des allégations', essential), outline('10-011', 'Charte communication responsable')],
        proof: 'Les affirmations relues, avec leurs sources.', indicator: 'Part d’affirmations prouvées',
      },
      {
        id: 'satisfaction', title: 'Satisfaction et réclamations', video: 'Une réclamation bien traitée fidélise',
        videoBrief: 'La vidéo suivra une réclamation du signalement jusqu’à la correction de sa cause et au contrôle que le problème recule.',
        why: 'Une réclamation montre où progresser, si elle est notée et suivie.',
        understand: {
          explanation: 'Une réclamation sert à résoudre un problème pour le client et à comprendre sa cause. Gardez la trace du type de problème, de la réponse et de la correction. Regroupez les cas similaires pour vérifier si la solution agit dans la durée.',
          example: 'Un distributeur reçoit trois réclamations sur des colis incomplets. Il teste un contrôle en fin de préparation et suit les erreurs sur les commandes suivantes.',
        },
        tasks: ['Dire aux clients comment vous contacter', 'Noter chaque réclamation et sa réponse', 'Corriger la cause la plus fréquente'],
        actionGuidance: [
          'Vérifiez que le contact est facile à trouver sur un devis ou en ligne. Identifiez la personne qui répond et celle qui la remplace.',
          'Dans un registre, indiquez la date, le motif, la réponse, le responsable et le délai. Limitez les données personnelles au nécessaire.',
          'Regroupez les motifs sur une période. Testez une correction sur la cause la plus fréquente et comparez la fréquence des nouveaux cas.',
        ],
        documents: [outline('10-002', 'Charte client'), outline('10-003', 'Procédure de gestion des réclamations'), outline('10-004', 'Registre des réclamations')],
        proof: 'Le registre à jour.', indicator: 'Délai moyen de réponse, en jours',
      },
      {
        id: 'offre', title: 'Offre plus durable', video: 'Améliorer un produit sans tout réinventer',
        videoBrief: 'La vidéo montrera comment repérer une étape qui pèse dans la vie d’un produit et tester une amélioration compatible avec l’usage du client.',
        why: 'Une petite amélioration sur une offre très vendue peut compter plus qu’un nouveau produit.',
        understand: {
          explanation: 'Examinez les étapes de la vie de votre offre, de l’approvisionnement à la fin d’usage. Une amélioration mérite un essai si elle réduit un effet important tout en répondant au besoin du client. Vérifiez que le changement ne déplace pas la difficulté ailleurs.',
          example: 'Un fabricant rend une pièce d’usure remplaçable. Il mesure le temps de réparation et demande à deux clients si elle prolonge réellement l’usage du produit.',
        },
        tasks: ['Choisir un produit ou un service', 'Repérer l’étape qui pèse le plus', 'Tester une amélioration avec un client'],
        actionGuidance: [
          'Choisissez une offre régulièrement vendue et prenez une commande type pour examiner ce que le client utilise réellement.',
          'Parcourez matière, fabrication, transport, usage et fin de vie. Retenez un poste important pour lequel vous avez une piste étayée.',
          'Conduisez un petit essai auprès d’un client. Comparez la facilité d’usage, les coûts et le résultat sur le poste visé.',
        ],
        documents: [soon('Fiche d’amélioration d’un produit ou service'), outline('09-020', 'Analyse du cycle de vie')],
        proof: 'La comparaison avant et après.', indicator: 'Part de l’offre améliorée',
      },
      {
        id: 'accessibilite', title: 'Accessibilité', video: 'Votre site et votre accueil sont-ils ouverts à tous ?',
        videoBrief: 'La vidéo présentera un parcours client à tester, de la prise de contact à l’accueil, puis une méthode pour prioriser une correction.',
        why: 'Un accès plus simple profite à tous vos clients. Des règles précises existent selon votre activité.',
        understand: {
          explanation: 'Testez un parcours complet du point de vue d’un client, depuis la recherche d’information jusqu’à l’accueil ou au paiement. Observez les obstacles rencontrés et demandez à des utilisateurs concernés de préciser ce qui les gêne.',
          example: 'Une entreprise teste son formulaire de contact au clavier et sa prise de rendez-vous par téléphone. Elle corrige d’abord un champ dont l’intitulé n’est pas annoncé correctement.',
        },
        tasks: ['Tester l’accès à vos locaux et à votre site', 'Vérifier les règles qui vous concernent', 'Corriger un premier obstacle'],
        actionGuidance: [
          'Essayez une prise de rendez-vous au clavier et parcourez l’entrée de vos locaux. Si possible, demandez à une personne concernée de donner son retour.',
          'Notez les sujets à vérifier selon votre activité, vos locaux et vos services en ligne. Confiez les vérifications incertaines à une personne compétente.',
          'Retenez un obstacle qui empêche ou complique un usage courant. Fixez une date de correction et refaites le parcours après la mise à jour.',
        ],
        documents: [outline('10-013', 'Politique accessibilité des produits et services')],
        proof: 'Le contrôle du site et des locaux.', indicator: 'Part d’obstacles corrigés',
      },
      {
        id: 'donnees', title: 'Protéger les données', video: 'RGPD : les réflexes d’une petite entreprise',
        videoBrief: 'La vidéo montrera comment faire un relevé simple des traitements et vérifier qui utilise les données, pourquoi et combien de temps.',
        why: 'Fichiers clients, paie ou candidatures : toutes les entreprises gèrent des données personnelles.',
        understand: {
          explanation: 'Commencez par identifier les données personnelles que vous détenez, ce à quoi elles servent et qui y accède. Fixez la durée de conservation selon l’usage et les exigences applicables. Prévoyez comment revoir régulièrement les accès et les données devenues inutiles.',
          example: 'Un cabinet sépare les candidatures en cours de son historique de recrutement. Il réserve l’accès aux personnes chargées du recrutement et vérifie quand chaque dossier doit être revu.',
        },
        tasks: ['Lister les fichiers qui contiennent des données personnelles', 'Supprimer ce qui n’est plus utile', 'Vérifier qui peut y accéder'],
        actionGuidance: [
          'Recensez les principaux fichiers clients, salariés ou candidats. Indiquez les données, le but et les personnes qui gèrent chaque fichier.',
          'Pour les données anciennes, vérifiez l’utilité et les règles de conservation qui s’appliquent. Identifiez celles à supprimer ou à archiver selon votre procédure.',
          'Vérifiez les droits d’accès avec le responsable de l’outil. Corrigez les droits devenus inutiles et prévoyez un point régulier.',
        ],
        documents: [written('11-004', 'Registre des traitements RGPD', always), outline('11-001', 'Politique de protection des données personnelles'), outline('11-005', 'Procédure de violation de données')],
        proof: 'Le registre à jour.', indicator: 'Part de traitements vérifiés',
      },
      {
        id: 'cyber', title: 'Cybersécurité', video: 'Un clic de trop : éviter la panne et le vol de données',
        videoBrief: 'La vidéo expliquera comment sécuriser les comptes essentiels, organiser un essai de restauration et vérifier une demande inhabituelle.',
        why: 'Une sauvegarde qui n’a jamais été testée peut manquer le jour où vous en avez besoin.',
        understand: {
          explanation: 'Commencez par les comptes et les outils dont l’arrêt ou la perte bloquerait votre activité. Protégez ces accès, préparez une restauration des données et convenez d’un moyen de vérifier une demande inhabituelle en dehors du canal qui l’a portée.',
          example: 'Une PME vérifie qu’elle peut restaurer un dossier depuis une sauvegarde dans un espace prévu à cet effet. L’équipe comptable applique aussi une vérification par téléphone, avec un numéro connu, pour une demande de changement de coordonnées bancaires.',
        },
        tasks: ['Activer la double vérification sur les comptes importants', 'Tester la restauration d’une sauvegarde', 'Expliquer à l’équipe comment repérer un message suspect'],
        actionGuidance: [
          'Commencez par la messagerie et les comptes d’administration. Activez l’authentification multifacteur avec le responsable informatique.',
          'Avec votre prestataire ou référent, restaurez un fichier d’essai dans un emplacement séparé et notez la date et le temps nécessaire.',
          'Présentez un exemple de demande inhabituelle. Convenez de vérifier par un canal connu et d’avertir le contact interne désigné.',
        ],
        documents: [written('11-020', 'Fiche des réflexes de cybersécurité', essential), outline('11-009', 'Plan de continuité informatique')],
        proof: 'Le compte rendu du test de sauvegarde.', indicator: 'Nombre de tests de restauration par an',
      },
      {
        id: 'numerique', title: 'Numérique et IA', video: 'Utiliser l’IA sans mettre ses clients en danger',
        videoBrief: 'La vidéo proposera des règles d’usage de l’IA pour une petite équipe et un exemple de relecture avant de transmettre une réponse à un client.',
        why: 'L’équipe utilise peut-être déjà des outils d’IA. Mieux vaut fixer des règles simples.',
        understand: {
          explanation: 'Définissez les usages de l’IA autorisés, les informations à garder dans vos outils approuvés et la personne chargée de relire les résultats. Vérifiez les chiffres, les références et les affirmations avant de les utiliser dans une décision ou un document client.',
          example: 'Une équipe commerciale utilise un outil d’IA pour préparer une trame de réponse à partir d’un exemple fictif. Elle vérifie les chiffres et les conditions en interne avant d’envoyer sa réponse au client.',
        },
        tasks: ['Demander à l’équipe quels outils elle utilise', 'Dire quelles données ne doivent jamais y entrer', 'Prévoir une relecture humaine'],
        actionGuidance: [
          'Demandez aux équipes quels outils elles utilisent, pour quelles tâches et avec quel type de données. Regroupez deux ou trois usages réellement utiles.',
          'Faites valider une règle sur les informations à garder dans les outils approuvés. Donnez des exemples de données clients et de documents internes.',
          'Pour un premier usage, désignez la personne qui vérifie les chiffres, les sources et les engagements avant réutilisation.',
        ],
        documents: [outline('11-012', 'Charte numérique responsable'), outline('11-014', 'Charte IA'), outline('11-015', 'Registre des usages IA')],
        proof: 'La liste des usages déclarés.', indicator: 'Part d’usages d’IA validés',
      },
    ],
  },
  {
    id: 8, title: 'Mesurer et valoriser', goal: 'Vous montrez vos résultats, y compris ce qui reste à faire.',
    understand: 'Reliez les actions réalisées à des preuves datées et à quelques chiffres comparables. Vous pourrez expliquer vos progrès, reconnaître les écarts et décider quoi poursuivre l’année suivante.',
    actionGoal: 'À la fin de cette étape, rassemblez vos preuves et vos résultats dans une synthèse qui aide à choisir les priorités de l’année suivante.',
    themes: [
      {
        id: 'prouver', title: 'Prouver', video: 'Qu’est-ce qu’une bonne preuve RSE ?',
        videoBrief: 'La vidéo montrera comment relier une action à une preuve datée et vérifier qu’elle permet de comprendre le résultat observé.',
        why: 'Une action sans trace est difficile à montrer à un client. Gardez la preuve au moment où vous agissez.',
        understand: {
          explanation: 'Une preuve permet à une autre personne de vérifier un fait précis. Elle doit pouvoir être reliée à l’action, à la période et au périmètre concernés. Une preuve peut montrer que l’action a été menée ou, avec d’autres données, qu’elle a donné un résultat.',
          example: 'Pour un changement de réglage, l’atelier relie à l’action sa fiche de réglage datée et le relevé de consommation avant et après l’essai. Un collègue peut vérifier le périmètre et refaire la comparaison.',
        },
        tasks: ['Terminer une première action', 'Déposer la preuve et la relier à l’action', 'Faire vérifier la preuve par un responsable'],
        actionGuidance: [
          'Sélectionnez une action réellement menée et identifiez sa date, son périmètre et le résultat que vous pouvez observer.',
          'Ajoutez la pièce dans « Mes preuves et documents », puis reliez-la à l’action. Donnez-lui un nom que l’équipe reconnaîtra.',
          'Demandez à un collègue de retrouver la pièce et de vérifier à quel fait elle correspond. Complétez la description si nécessaire.',
        ],
        documents: [word('06', 'Registre des preuves', essential), written('12-029', 'Guide : qu’est-ce qu’une bonne preuve ?')],
        proof: 'Au moins une preuve validée dans votre espace.', indicator: 'Part d’actions prouvées', link: proofs,
      },
      {
        id: 'mesurer', title: 'Mesurer', video: 'Cinq indicateurs suffisent pour piloter',
        videoBrief: 'La vidéo montrera comment construire une fiche d’indicateur avec une définition, une source, une fréquence de suivi et une cible.',
        why: 'Peu d’indicateurs, mais suivis, valent mieux qu’un grand tableau vide.',
        understand: {
          explanation: 'Pour chaque indicateur, précisez le calcul, la source, la fréquence et la personne chargée de le mettre à jour. Séparez autant que possible le nombre d’actions réalisées de l’évolution du résultat recherché.',
          example: 'Une entreprise suit le nombre de tournées regroupées et les kilomètres par livraison. Le premier chiffre montre que l’organisation évolue, le second indique si elle réduit les déplacements.',
        },
        tasks: ['Choisir cinq indicateurs au plus', 'Noter la source et la période de chaque chiffre', 'Comparer les résultats aux objectifs'],
        actionGuidance: [
          'Gardez un chiffre utile par priorité. Pour chacun, précisez quelle décision il doit éclairer lors de la prochaine revue.',
          'Notez l’unité, le périmètre, la date et qui produit la donnée. Indiquez la méthode de calcul afin qu’un collègue puisse la reproduire.',
          'Mettez en regard le résultat et la cible. Notez une cause probable de l’écart et la décision à prendre.',
        ],
        documents: [word('05', 'Tableau de bord RSE', essential), outline('12-002', 'Référentiel des indicateurs RSE')],
        proof: 'Le tableau de bord, avec ses sources.', indicator: 'Part d’indicateurs à jour', link: { label: 'Voir mes résultats', href: '/progress/' },
      },
      {
        id: 'valoriser', title: 'Valoriser', video: 'Parler de sa démarche RSE sans en faire trop',
        videoBrief: 'La vidéo montrera comment construire une synthèse courte à partir de résultats prouvés et indiquer les limites avec des mots simples.',
        why: 'Dire aussi ce qui reste à faire rend votre message plus crédible.',
        understand: {
          explanation: 'Construisez votre synthèse autour de faits qu’un lecteur peut comprendre et vérifier. Indiquez la période, le périmètre et ce qui reste à faire. Adaptez le niveau de détail à la personne qui va utiliser la synthèse.',
          example: 'Une PME présente à un client la baisse de sa consommation d’eau après réparation d’une fuite. Elle indique que le résultat porte sur un seul site et précise comment elle va élargir le suivi.',
        },
        tasks: ['Choisir trois résultats prouvés', 'Produire une synthèse à partager', 'La faire relire avant de la diffuser'],
        actionGuidance: [
          'Prenez trois résultats dont vous connaissez la date, le périmètre et la source. Vérifiez que vous pouvez retrouver la preuve.',
          'Préparez une page pour le lecteur visé. Pour chaque résultat, expliquez ce qui a été fait, ce qui a changé et ce qui reste à suivre.',
          'Faites relire les chiffres et les formulations par le responsable des données, puis faites valider le document avant de le partager.',
        ],
        documents: [template('reporting-rse', 'Trame de synthèse RSE', essential), outline('12-005', 'Rapport RSE')],
        proof: 'La synthèse datée et validée.', indicator: 'Nombre de clients informés', link: report,
      },
      {
        id: 'reconnaissance', title: 'Viser une reconnaissance', video: 'EcoVadis, VSME, labels : que choisir ?',
        videoBrief: 'La vidéo donnera des repères pour distinguer un cadre de reporting, une évaluation et un label, à partir de demandes clients concrètes.',
        why: 'Un label demande du temps et un budget. Choisissez-le si vos clients le demandent ou s’il vous aide à progresser.',
        understand: {
          explanation: 'Commencez par clarifier le document que votre client attend et l’usage qu’il en fera. Un cadre de reporting, une évaluation par un tiers et un label répondent à des besoins différents. Comparez les justificatifs, la fréquence de renouvellement, le temps et le budget demandés.',
          example: 'Un client demande des indicateurs documentés sur l’énergie et les effectifs. La PME lui fait valider la liste, puis examine si une synthèse ciblée suffit ou si une évaluation externe serait utile.',
        },
        tasks: ['Demander à vos principaux clients ce qu’ils attendent', 'Comparer le coût, le temps et l’utilité', 'Réunir les pièces déjà disponibles'],
        actionGuidance: [
          'Demandez à deux clients prioritaires ce qu’ils souhaitent recevoir, à quelle date et dans quel cadre ils utiliseront la réponse.',
          'Mettez côte à côte les options pertinentes et notez pour chacune les coûts, le temps, les preuves à réunir et le renouvellement éventuel.',
          'Faites un inventaire des pièces datées déjà disponibles et des manques. Fixez un responsable pour vérifier la faisabilité de l’option retenue.',
        ],
        documents: [template('vsme', 'Dossier VSME interne'), word('18', 'Préparation EcoVadis Ratings'), outline('12-016', 'Table de correspondance ISO 26000')],
        proof: 'Le dossier de préparation.', indicator: 'Part de pièces réunies',
      },
      {
        id: 'suite', title: 'Préparer l’année suivante', video: 'Refaire son diagnostic et mesurer le chemin',
        videoBrief: 'La vidéo prendra deux résultats de diagnostic pour montrer comment identifier un progrès comparable et choisir la suite du plan.',
        why: 'La démarche avance par boucles : chaque année, on mesure, on garde ce qui marche et on choisit la suite.',
        understand: {
          explanation: 'Avant de relancer le diagnostic, relisez ce qui a changé dans l’activité, l’équipe et les attentes des clients. Comparez les résultats sur un périmètre cohérent et documentez tout changement de méthode. Décidez ensuite quelles actions poursuivre et pourquoi.',
          example: 'Une entreprise a ouvert un deuxième site. Pour comprendre l’évolution de ses déchets, elle compare d’abord l’ancien site à lui-même, puis ajoute un suivi distinct pour le nouveau site.',
        },
        tasks: ['Refaire le diagnostic', 'Comparer les deux résultats', 'Choisir ce que vous améliorerez l’année suivante'],
        actionGuidance: [
          'Avant de relancer le diagnostic, relevez les changements de site, d’effectif ou d’activité. Sollicitez les personnes qui peuvent apporter des éléments récents.',
          'Comparez les résultats sur un périmètre cohérent. Annotez ce qui relève d’un changement de mesure ou d’un changement réel.',
          'En revue, choisissez les actions à poursuivre ou à ajuster. Inscrivez les nouvelles priorités, les responsables et la date de suivi.',
        ],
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
