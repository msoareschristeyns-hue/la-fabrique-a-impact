import type { MsdgCatalogTemplate } from './msdgRseCatalog';
import type { SourceCatalogItem } from './sourceCatalog';

/** Libellé affiché, texte proposé (vide si seule l'entreprise connaît la réponse), exemple de saisie. */
type Field = [label: string, value?: string, hint?: string];

export type WrittenDocument = {
  id: string;
  description: string;
  frequency: string;
  layout: MsdgCatalogTemplate['layout'];
  /** Conseils affichés dans l'éditeur, jamais dans le document. */
  tips: string[];
  fields: Record<string, Field>;
  markdown: string;
};

/*
 * Dans les textes proposés : {entreprise}, {p1} à {p3} (priorités du dernier diagnostic)
 * et {a1} à {a3} (premières actions du plan). Une valeur inconnue laisse le champ vide.
 */
export const writtenDocuments: WrittenDocument[] = [
  {
    id: '02-002',
    description: 'Les engagements de l’entreprise sur six sujets, en phrases courtes, à partager avec l’équipe, les clients et les partenaires.',
    frequency: 'Tous les deux ans',
    layout: 'POLICY',
    tips: [
      'La charte dit ce que vous promettez à tous. La politique RSE, plus détaillée, dit comment vous vous organisez.',
      'Relisez chaque engagement : gardez ceux que vous tenez déjà ou que vous pouvez tenir bientôt, et réécrivez les autres.',
      'Ajoutez pour chaque sujet un exemple concret propre à votre entreprise : c’est ce qui rend la charte crédible.',
      'Faites relire la charte à deux ou trois collègues avant de la signer.',
    ],
    fields: {
      activite: ['Notre activité en une phrase', '', 'Ex. nous fabriquons des meubles en bois pour les bureaux'],
      perimetre: ['À qui s’applique la charte', 'Toute l’entreprise, sur tous ses sites'],
      gouvernance: ['Engagement : décisions et éthique', 'Décider en tenant compte des effets de nos choix, refuser la corruption et les conflits d’intérêts cachés.'],
      exemple_gouvernance: ['Exemple concret : décisions et éthique', '', 'Ex. un point RSE avec la direction chaque trimestre'],
      environnement: ['Engagement : environnement', 'Mesurer nos principales consommations, éviter le gaspillage et réduire nos déchets.'],
      exemple_environnement: ['Exemple concret : environnement', '', 'Ex. tri du carton et du bois à l’atelier'],
      social: ['Engagement : équipe', 'Protéger la santé et la sécurité, traiter chacun avec respect et sans discrimination, favoriser la formation et le dialogue.'],
      exemple_social: ['Exemple concret : équipe', '', 'Ex. un entretien individuel par an pour chaque salarié'],
      achats: ['Engagement : achats', 'Choisir nos fournisseurs sur des critères clairs, qui ne se limitent pas au prix, et respecter les délais de paiement.'],
      exemple_achats: ['Exemple concret : achats', '', 'Ex. deux questions RSE dans chaque demande de devis'],
      territoire: ['Engagement : territoire', 'Contribuer à la vie locale par nos achats, nos recrutements ou nos partenariats, à la mesure de nos moyens.'],
      exemple_territoire: ['Exemple concret : territoire', '', 'Ex. accueil de deux stagiaires par an'],
      clients: ['Engagement : clients', 'Donner une information honnête sur nos produits et services, protéger les données confiées et répondre aux réclamations.'],
      exemple_clients: ['Exemple concret : clients', '', 'Ex. réponse à toute réclamation sous cinq jours'],
      contact: ['Contact pour une question ou un signalement', '', 'Nom, fonction et adresse professionnelle'],
      diffusion: ['Où trouver la charte', '', 'Ex. affichage dans les locaux et site internet'],
      revue: ['Date de la prochaine revue', '', 'Ex. janvier 2029'],
      signataire: ['Nom et fonction du signataire', '', 'Prénom, nom et fonction'],
      lieu_date: ['Lieu et date de signature', '', 'À remplir le jour de la signature'],
    },
    markdown: `# Charte RSE

**Entreprise :** {{nom_entreprise}}

## Notre démarche
{{activite}}

Notre activité a des effets sur les personnes, l’environnement et le territoire. Par cette charte, nous disons ce à quoi nous nous engageons et comment chacun peut y contribuer.

**À qui elle s’applique :** {{perimetre}}

## Nos six engagements
### 1. Décider de façon responsable
{{gouvernance}}

**Concrètement :** {{exemple_gouvernance}}

### 2. Réduire nos effets sur l’environnement
{{environnement}}

**Concrètement :** {{exemple_environnement}}

### 3. Prendre soin de l’équipe
{{social}}

**Concrètement :** {{exemple_social}}

### 4. Acheter de façon responsable
{{achats}}

**Concrètement :** {{exemple_achats}}

### 5. Agir sur notre territoire
{{territoire}}

**Concrètement :** {{exemple_territoire}}

### 6. Être fiables pour nos clients
{{clients}}

**Concrètement :** {{exemple_clients}}

## Le rôle de chacun
- **La direction** montre l’exemple, donne les moyens et rend compte des résultats.
- **Les responsables d’équipe** expliquent la charte et aident à l’appliquer.
- **Chaque salarié** la fait vivre dans son travail et propose des améliorations.
- **Nos partenaires** sont invités à partager ces principes et à nous dire ce qui peut progresser.

## Une question, un doute, un problème
Chacun peut signaler une situation contraire à cette charte. Nous examinons chaque signalement avec discrétion. Personne ne doit subir de représailles pour un signalement fait de bonne foi.

**Contact :** {{contact}}

## Tenir parole
Chaque année, nous vérifions si ces engagements sont tenus et nous disons à l’équipe ce qui avance et ce qui reste à faire. Cette charte exprime une intention : ce sont nos actions et leurs preuves qui montrent son application.

- **Où la trouver :** {{diffusion}}
- **Prochaine revue de la charte :** {{revue}}

## Signature
| Nom et fonction | Lieu et date | Signature |
|---|---|---|
| {{signataire}} | {{lieu_date}} | |`,
  },
  {
    id: '02-007',
    description: 'Une page signée par la direction : pourquoi l’entreprise se lance, ce qu’elle promet et les moyens qu’elle accorde.',
    frequency: 'Annuelle',
    layout: 'POLICY',
    tips: [
      'Tenez sur une page : ce texte doit pouvoir être lu en réunion.',
      'Ne promettez que ce que vous pourrez montrer dans un an.',
      'Datez et signez, puis ajoutez le document signé à vos preuves.',
    ],
    fields: {
      raisons: ['Pourquoi nous nous engageons', 'Nous voulons mieux maîtriser nos impacts, répondre clairement aux attentes de nos clients et offrir de bonnes conditions de travail à notre équipe.'],
      priorite_1: ['Priorité 1', '{p1}'],
      priorite_2: ['Priorité 2', '{p2}'],
      priorite_3: ['Priorité 3', '{p3}'],
      referent: ['Référent RSE', '', 'Prénom, nom et fonction'],
      temps: ['Temps accordé au référent', '', 'Ex. une demi-journée par semaine'],
      budget: ['Budget de la première année', '', 'Ex. 3 000 € hors taxes'],
      suivi: ['Rythme des points avec la direction', 'chaque trimestre'],
      signataire: ['Nom et fonction du signataire', '', 'Prénom, nom et fonction'],
      lieu_date: ['Lieu et date de signature', '', 'À remplir le jour de la signature'],
    },
    markdown: `# Engagement de la direction

**Entreprise :** {{nom_entreprise}}

## Pourquoi nous nous engageons
{{raisons}}

Nous choisissons d’avancer par étapes, avec des actions à notre portée et des résultats que nous pourrons montrer.

## Nos trois priorités
- {{priorite_1}}
- {{priorite_2}}
- {{priorite_3}}

## Ce que la direction s’engage à faire
- **Décider :** valider les priorités, les objectifs et le plan d’action.
- **Donner les moyens :** libérer du temps et prévoir un budget.
- **Suivre :** faire un point sur l’avancement {{suivi}}.
- **Écouter :** prendre en compte les idées et les alertes de l’équipe.
- **Dire vrai :** communiquer sur des faits vérifiés, y compris quand un objectif n’est pas atteint.

## Les moyens accordés
| Moyen | Décision |
|---|---|
| Référent RSE | {{referent}} |
| Temps accordé | {{temps}} |
| Budget de la première année | {{budget}} |

## Suivi de cet engagement
Cet engagement est présenté à l’équipe et revu chaque année. La revue compare ce qui était prévu, ce qui a été fait et ce qui reste à faire.

## Signature
| Nom et fonction | Lieu et date | Signature |
|---|---|---|
| {{signataire}} | {{lieu_date}} | |`,
  },
  {
    id: '02-013',
    description: 'La mission du référent RSE, son temps, ses marges de décision et les personnes sur lesquelles il peut s’appuyer.',
    frequency: 'Annuelle',
    layout: 'REPORT',
    tips: [
      'Choisissez une personne motivée et écoutée, pas forcément la plus disponible.',
      'Écrivez noir sur blanc le temps accordé : c’est le premier point qui manque.',
      'Si la mission modifie le contrat ou la charge de travail d’un salarié, vérifiez le cadre à respecter avant de signer.',
    ],
    fields: {
      referent: ['Personne désignée', '', 'Prénom et nom'],
      fonction: ['Fonction actuelle', '', 'Ex. responsable administrative'],
      debut: ['Début de la mission', '', 'Ex. 1er février 2027'],
      duree: ['Durée de la mission', 'Un an, renouvelable'],
      rattachement: ['Rend compte à', 'La direction'],
      temps: ['Temps accordé', '', 'Ex. deux heures par semaine'],
      allegement: ['Travail allégé ou réorganisé en contrepartie', '', 'Ex. le suivi des fournitures passe à un collègue'],
      seuil: ['Dépense que le référent peut engager seul', '', 'Ex. 200 € par action, ou aucune'],
      relais: ['Personnes qui l’appuient', '', 'Ex. une personne à l’atelier, une aux achats'],
      formation: ['Formation prévue', '', 'Ex. une journée sur les bases de la RSE'],
      date_revue: ['Date du premier bilan', '', 'Ex. trois mois après le début'],
      signature_direction: ['Direction : nom et date', '', 'À remplir le jour de la signature'],
      signature_referent: ['Référent : nom et date', '', 'À remplir le jour de la signature'],
    },
    markdown: `# Fiche de fonction du référent RSE

**Entreprise :** {{nom_entreprise}}
**Personne désignée :** {{referent}}
**Fonction actuelle :** {{fonction}}
**Début de la mission :** {{debut}}
**Durée :** {{duree}}
**Rend compte à :** {{rattachement}}

## La mission en une phrase
Faire avancer le plan d’action RSE, aider chacun à y contribuer et garder la trace de ce qui est fait.

## Ce que fait le référent
- Tenir à jour le plan d’action : responsables, dates et avancement.
- Relancer les personnes concernées et signaler les retards.
- Rassembler et classer les preuves.
- Préparer le point régulier avec la direction.
- Répondre aux questions de l’équipe et recueillir ses idées.
- Préparer les réponses aux questionnaires des clients.

## Ce qui reste à la direction
- Choisir les priorités et les objectifs.
- Décider des budgets et des arbitrages.
- Valider les documents avant leur diffusion.

Le référent coordonne : il ne porte pas seul les actions. Sa désignation ne transfère pas les responsabilités de l’employeur.

## Les moyens
| Moyen | Décision |
|---|---|
| Temps accordé | {{temps}} |
| Travail allégé ou réorganisé | {{allegement}} |
| Dépense possible sans validation | {{seuil}} |
| Personnes en appui | {{relais}} |
| Formation prévue | {{formation}} |

## Comment on saura que la mission avance
- Chaque action du plan a un responsable et une date.
- Chaque action terminée a une preuve classée.
- Le point avec la direction a lieu à la date prévue.

## Premier bilan
**Date prévue :** {{date_revue}}

Le bilan porte sur l’avancement, la charge réelle, les difficultés et les moyens à ajuster.

## Accord
| Pour la direction | Pour le référent |
|---|---|
| {{signature_direction}} | {{signature_referent}} |`,
  },
  {
    id: '03-006',
    description: 'Dix questions courtes à poser à vos salariés, clients et fournisseurs, avec une grille pour en tirer trois décisions.',
    frequency: 'Tous les deux ans',
    layout: 'ASSESSMENT',
    tips: [
      'Cinq à dix échanges suffisent pour commencer : deux ou trois personnes par groupe.',
      'Un entretien de quinze minutes apprend plus qu’un formulaire resté sans réponse.',
      'Si vous annoncez des réponses anonymes, ne demandez ni nom ni détail qui permettrait de reconnaître la personne.',
      'Dites toujours aux participants ce que vous avez retenu.',
    ],
    fields: {
      objectif: ['Pourquoi nous posons ces questions', 'Nous préparons notre plan d’action RSE. Votre avis nous aide à choisir les sujets à traiter en premier.'],
      date_limite: ['Date limite de réponse', '', 'Ex. 28 février 2027'],
      contact: ['Contact pour toute question', '', 'Nom et adresse professionnelle'],
      confidentialite: ['Qui lit les réponses', 'Seules les personnes chargées de la démarche lisent les réponses. La synthèse ne cite aucun nom.'],
      conservation: ['Durée de conservation des réponses', '', 'Ex. jusqu’à la synthèse, puis suppression'],
      sujet_1: ['Sujet 1 à noter', '{p1}'],
      sujet_2: ['Sujet 2 à noter', '{p2}'],
      sujet_3: ['Sujet 3 à noter', '{p3}'],
      sujet_4: ['Sujet 4 à noter', '', 'Ex. conditions de travail'],
      sujet_5: ['Sujet 5 à noter', '', 'Ex. énergie et déchets'],
      reponses_salaries: ['Salariés interrogés', '', 'Nombre'],
      retenu_salaries: ['Ce qui revient chez les salariés'],
      reponses_clients: ['Clients interrogés', '', 'Nombre'],
      retenu_clients: ['Ce qui revient chez les clients'],
      reponses_fournisseurs: ['Fournisseurs et partenaires interrogés', '', 'Nombre'],
      retenu_fournisseurs: ['Ce qui revient chez les fournisseurs et partenaires'],
      decision_1: ['Décision 1'],
      decision_2: ['Décision 2'],
      decision_3: ['Décision 3'],
      retour: ['Comment les participants seront informés', '', 'Ex. un message de remerciement avec les trois décisions'],
    },
    markdown: `# Questionnaire parties prenantes

**Entreprise :** {{nom_entreprise}}

## Avant de répondre
{{objectif}}

- **Durée :** environ dix minutes. Vous pouvez laisser une question sans réponse.
- **Date limite :** {{date_limite}}
- **Vos réponses :** {{confidentialite}}
- **Conservation :** {{conservation}}
- **Contact :** {{contact}}

## Partie 1 : questions pour tous
**1. Quel est votre lien avec l’entreprise ?**

☐ Salarié ☐ Client ☐ Fournisseur ☐ Partenaire ou voisin ☐ Autre

**2. Que faisons-nous déjà bien pour nos équipes, l’environnement ou le territoire ?**

| Votre réponse |
|---|
| |

**3. Sur quel sujet devrions-nous progresser en premier ?**

| Votre réponse |
|---|
| |

**4. Quelle importance donnez-vous à chacun de ces sujets ?**

| Sujet | Peu important | Important | Très important | Sans avis |
|---|---|---|---|---|
| {{sujet_1}} | ☐ | ☐ | ☐ | ☐ |
| {{sujet_2}} | ☐ | ☐ | ☐ | ☐ |
| {{sujet_3}} | ☐ | ☐ | ☐ | ☐ |
| {{sujet_4}} | ☐ | ☐ | ☐ | ☐ |
| {{sujet_5}} | ☐ | ☐ | ☐ | ☐ |

**5. Quelle action simple nous conseillez-vous pour les douze prochains mois ?**

| Votre réponse |
|---|
| |

## Partie 2 : questions selon le groupe
### Salariés
**6. Qu’est-ce qui améliorerait le plus votre quotidien au travail ?**

| Votre réponse |
|---|
| |

**7. Savez-vous à qui parler d’un problème, et vous sentez-vous libre de le faire ?**

☐ Oui ☐ Plutôt oui ☐ Plutôt non ☐ Non

### Clients
**8. Quelles informations RSE nous demandez-vous, ou nous demanderez-vous bientôt ?**

| Votre réponse |
|---|
| |

**9. Une démarche RSE prouvée compte-t-elle dans le choix d’un fournisseur ?**

☐ Oui, c’est un critère ☐ C’est un plus ☐ Non ☐ Je ne sais pas

### Fournisseurs et partenaires
**10. Que pourrions-nous changer dans notre façon de travailler ensemble : délais, commandes, paiement, emballages ?**

| Votre réponse |
|---|
| |

Merci pour votre aide.

## Synthèse interne
Cette partie est réservée à l’entreprise. À l’impression, elle commence sur une nouvelle page : ne la transmettez pas avec le questionnaire.

| Groupe | Personnes interrogées | Ce qui revient le plus |
|---|---|---|
| Salariés | {{reponses_salaries}} | {{retenu_salaries}} |
| Clients | {{reponses_clients}} | {{retenu_clients}} |
| Fournisseurs et partenaires | {{reponses_fournisseurs}} | {{retenu_fournisseurs}} |

### Ce que nous décidons
- {{decision_1}}
- {{decision_2}}
- {{decision_3}}

### Retour aux participants
{{retour}}`,
  },
  {
    id: '02-016',
    description: 'Un objectif chiffré par priorité, avec un point de départ, une date et une façon de vérifier le résultat.',
    frequency: 'Annuelle',
    layout: 'ACTION_PLAN',
    tips: [
      'Un seul objectif par priorité suffit la première année.',
      'Mesurez le point de départ avant de fixer la cible. S’il est inconnu, le mesurer devient la première action.',
      'Bon exemple : « Passer de 0 à 5 fournisseurs évalués d’ici décembre ». À éviter : « Mieux choisir nos fournisseurs ».',
    ],
    fields: {
      periode: ['Période', '', 'Ex. janvier à décembre 2027'],
      ambition: ['Notre ambition à trois ans', '', 'Une phrase simple : ce qui aura changé'],
      priorite_1: ['Priorité 1', '{p1}'],
      objectif_1: ['Objectif 1', '', 'Verbe + résultat, ex. évaluer nos principaux fournisseurs'],
      indicateur_1: ['Indicateur 1', '', 'Ce que l’on compte, ex. fournisseurs évalués'],
      depart_1: ['Valeur de départ 1', '', 'Ex. 0 en décembre 2026'],
      cible_1: ['Cible 1', '', 'Ex. 5'],
      echeance_1: ['Échéance 1', '', 'Ex. 31 décembre 2027'],
      responsable_1: ['Responsable 1', '', 'Nom ou fonction'],
      source_1: ['Source du chiffre 1', '', 'Ex. grilles d’évaluation signées'],
      priorite_2: ['Priorité 2', '{p2}'],
      objectif_2: ['Objectif 2'],
      indicateur_2: ['Indicateur 2'],
      depart_2: ['Valeur de départ 2'],
      cible_2: ['Cible 2'],
      echeance_2: ['Échéance 2'],
      responsable_2: ['Responsable 2'],
      source_2: ['Source du chiffre 2'],
      priorite_3: ['Priorité 3', '{p3}'],
      objectif_3: ['Objectif 3'],
      indicateur_3: ['Indicateur 3'],
      depart_3: ['Valeur de départ 3'],
      cible_3: ['Cible 3'],
      echeance_3: ['Échéance 3'],
      responsable_3: ['Responsable 3'],
      source_3: ['Source du chiffre 3'],
      annee_2: ['Cap de la deuxième année', '', 'Ex. étendre aux fournisseurs suivants'],
      annee_3: ['Cap de la troisième année', '', 'Ex. intégrer la RSE à tous les achats importants'],
      validation: ['Validé par et date', '', 'À remplir après validation'],
    },
    markdown: `# Objectifs RSE annuels et pluriannuels

**Entreprise :** {{nom_entreprise}}
**Période :** {{periode}}

## Notre ambition à trois ans
{{ambition}}

## Objectifs de l’année
| Priorité | Objectif | Indicateur | Départ | Cible | Échéance | Responsable |
|---|---|---|---|---|---|---|
| {{priorite_1}} | {{objectif_1}} | {{indicateur_1}} | {{depart_1}} | {{cible_1}} | {{echeance_1}} | {{responsable_1}} |
| {{priorite_2}} | {{objectif_2}} | {{indicateur_2}} | {{depart_2}} | {{cible_2}} | {{echeance_2}} | {{responsable_2}} |
| {{priorite_3}} | {{objectif_3}} | {{indicateur_3}} | {{depart_3}} | {{cible_3}} | {{echeance_3}} | {{responsable_3}} |

## D’où viennent les chiffres
| Objectif | Source |
|---|---|
| {{objectif_1}} | {{source_1}} |
| {{objectif_2}} | {{source_2}} |
| {{objectif_3}} | {{source_3}} |

La même méthode de calcul est utilisée au départ et à l’arrivée. Si elle change, le changement est noté.

## Les années suivantes
- **Deuxième année :** {{annee_2}}
- **Troisième année :** {{annee_3}}

Ces caps sont revus chaque année, à partir des résultats obtenus.

## Points trimestriels
| Trimestre | Résultat objectif 1 | Résultat objectif 2 | Résultat objectif 3 | Décision |
|---|---|---|---|---|
| T1 | | | | |
| T2 | | | | |
| T3 | | | | |
| T4 | | | | |

Un objectif non atteint reste dans le tableau, avec la raison et la suite décidée.

## Validation
{{validation}}`,
  },
  {
    id: '02-017',
    description: 'Le coût réel du plan en argent et en temps, les aides à chercher et les économies attendues.',
    frequency: 'Annuelle',
    layout: 'REGISTER',
    tips: [
      'Comptez aussi le temps passé : c’est souvent la première dépense d’une petite entreprise.',
      'Demandez un devis avant d’inscrire un achat important.',
      'Une aide n’entre dans le budget que lorsqu’elle est accordée par écrit. Certaines doivent être demandées avant la dépense.',
      'Les totaux ne se calculent pas tout seuls : vérifiez-les avant de valider.',
    ],
    fields: {
      annee: ['Année', '', 'Ex. 2027'],
      responsable: ['Responsable du budget', '', 'Nom ou fonction'],
      action_1: ['Action 1', '{a1}'],
      cout_1: ['Dépense prévue 1 (€ HT)', '', 'Ex. 800'],
      temps_1: ['Temps prévu 1 (heures)', '', 'Ex. 12'],
      gain_1: ['Gain ou économie attendus 1', '', 'Ex. 300 € par an, ou aucun gain chiffré'],
      action_2: ['Action 2', '{a2}'],
      cout_2: ['Dépense prévue 2 (€ HT)'],
      temps_2: ['Temps prévu 2 (heures)'],
      gain_2: ['Gain ou économie attendus 2'],
      action_3: ['Action 3', '{a3}'],
      cout_3: ['Dépense prévue 3 (€ HT)'],
      temps_3: ['Temps prévu 3 (heures)'],
      gain_3: ['Gain ou économie attendus 3'],
      formation: ['Formation et sensibilisation (€ HT)', '', 'Ex. 500, ou 0'],
      accompagnement: ['Accompagnement extérieur (€ HT)', '', 'Ex. 1 500, ou 0'],
      reserve: ['Réserve pour imprévus (€ HT)', '', 'Ex. 300'],
      total_depenses: ['Total des dépenses (€ HT)', '', 'Additionnez les six montants'],
      total_temps: ['Total du temps (heures)', '', 'Additionnez les trois durées'],
      aides: ['Aides à vérifier', '', 'Ex. région, chambre de commerce, opérateur de compétences'],
      aides_statut: ['Où en sont les demandes', '', 'Ex. dossier à déposer avant toute commande'],
      validation: ['Validé par et date', '', 'À remplir après validation'],
    },
    markdown: `# Budget RSE

**Entreprise :** {{nom_entreprise}}
**Année :** {{annee}}
**Responsable du budget :** {{responsable}}

## Budget par action
| Action | Dépense (€ HT) | Temps (heures) | Gain ou économie attendus |
|---|---|---|---|
| {{action_1}} | {{cout_1}} | {{temps_1}} | {{gain_1}} |
| {{action_2}} | {{cout_2}} | {{temps_2}} | {{gain_2}} |
| {{action_3}} | {{cout_3}} | {{temps_3}} | {{gain_3}} |

## Moyens communs
| Poste | Dépense (€ HT) |
|---|---|
| Formation et sensibilisation | {{formation}} |
| Accompagnement extérieur | {{accompagnement}} |
| Réserve pour imprévus | {{reserve}} |

## Total prévu
| Dépenses (€ HT) | Temps (heures) |
|---|---|
| {{total_depenses}} | {{total_temps}} |

Les gains attendus sont des estimations. Ils ne sont pas déduits du total.

## Aides possibles
- **À vérifier :** {{aides}}
- **Avancement :** {{aides_statut}}

## Suivi en cours d’année
| Date du point | Dépensé (€ HT) | Temps passé (heures) | Gain constaté | Décision |
|---|---|---|---|---|
| | | | | |
| | | | | |
| | | | | |
| | | | | |

Une dépense non prévue est validée par la direction avant l’achat.

## Validation
{{validation}}`,
  },
  {
    id: '02-021',
    description: 'Le déroulé d’une réunion de quinze minutes : six séquences avec ce qu’il faut montrer et ce que vous pouvez dire.',
    frequency: 'Au lancement, puis chaque année',
    layout: 'REPORT',
    tips: [
      'Gardez cinq minutes sur quinze pour les questions : l’équipe retient mieux ce qu’elle a discuté.',
      'Montrez une action concrète avant de parler de grands principes.',
      'Repartez avec au moins un volontaire et une date.',
      'Gardez la feuille de présence et la liste des idées : elles montrent que l’équipe a été associée.',
    ],
    fields: {
      date: ['Date de la réunion', '', 'Ex. 12 février 2027, 9 h'],
      animateur: ['Personne qui anime', '', 'Prénom et fonction'],
      raison: ['Pourquoi maintenant', '', 'Ex. deux clients nous ont envoyé un questionnaire RSE'],
      deja_fait: ['Ce que nous faisons déjà bien', '', 'Un ou deux exemples connus de tous'],
      priorite_1: ['Priorité 1', '{p1}'],
      priorite_2: ['Priorité 2', '{p2}'],
      priorite_3: ['Priorité 3', '{p3}'],
      premiere_action: ['Première action', '{a1}'],
      responsable: ['Qui s’en occupe', '', 'Prénom'],
      echeance: ['Pour quand', '', 'Ex. fin mars'],
      changement: ['Ce que cela change au quotidien', '', 'Ex. un tri du carton à l’atelier'],
      referent: ['Référent RSE', '', 'Prénom et façon de le joindre'],
      prochain_point: ['Prochain point avec l’équipe', '', 'Ex. 14 mai 2027'],
    },
    markdown: `# Présentation de la démarche à l’équipe

**Entreprise :** {{nom_entreprise}}
**Date :** {{date}}
**Animation :** {{animateur}}
**Durée :** 15 minutes

## 1. Pourquoi on en parle (2 minutes)
**À montrer :** {{raison}}

**À dire :** « La RSE, c’est la façon dont nous tenons compte de nos équipes, de l’environnement et de nos partenaires dans notre travail. Nous n’allons pas tout changer : nous allons choisir quelques sujets et les faire bien. »

## 2. Ce que nous faisons déjà (1 minute)
**À montrer :** {{deja_fait}}

**À dire :** « Nous ne partons pas de zéro. Voilà ce qui existe déjà, grâce à vous. »

## 3. Nos trois priorités (3 minutes)
- {{priorite_1}}
- {{priorite_2}}
- {{priorite_3}}

**À dire :** « Ces sujets viennent de notre diagnostic. Les autres comptent aussi, mais nous commençons par ceux-là. »

## 4. La première action (3 minutes)
| Action | Qui | Pour quand |
|---|---|---|
| {{premiere_action}} | {{responsable}} | {{echeance}} |

**Ce que cela change au quotidien :** {{changement}}

## 5. À vous (5 minutes)
Posez ces trois questions, puis laissez parler :

- Qu’est-ce qui vous paraît utile, ou inutile, dans ce plan ?
- Quelle petite chose pourrions-nous améliorer dès ce mois-ci ?
- Qui veut participer à la première action ?

Notez toutes les idées, même celles que vous ne retiendrez pas. Annoncez quand vous y répondrez.

## 6. Et maintenant (1 minute)
- **Votre contact :** {{referent}}
- **Prochain point :** {{prochain_point}}

**À dire :** « Une idée ou un problème ? Dites-le quand vous voulez, pas seulement en réunion. »

## Après la réunion
| Idée ou question | Proposée par (facultatif) | Réponse | Date |
|---|---|---|---|
| | | | |
| | | | |
| | | | |

### Participants
| Nom | Signature |
|---|---|
| | |
| | |
| | |
| | |`,
  },
  {
    id: '12-029',
    description: 'Une fiche pratique pour reconnaître une bonne preuve, éviter les pièces inutiles et protéger les données sensibles.',
    frequency: 'Annuelle',
    layout: 'REPORT',
    tips: [
      'Imprimez cette fiche pour les personnes qui classent les documents.',
      'Classez la preuve le jour où l’action se termine : six mois plus tard, elle est souvent introuvable.',
      'Complétez seulement les règles propres à votre entreprise ; le reste est prêt à l’emploi.',
    ],
    fields: {
      responsable: ['Personne qui vérifie les preuves', '', 'Nom ou fonction'],
      lieu: ['Lieu de classement', 'La Fabrique à Impact, « Mes preuves et documents »'],
      nommage: ['Façon de nommer les fichiers', 'année-mois, sujet, type de document. Exemple : 2027-03_dechets_facture-collecte'],
      acces: ['Personnes qui peuvent consulter les preuves', '', 'Ex. direction et référent RSE'],
      revue: ['Rythme de vérification', 'Une fois par an, et avant tout envoi à un client'],
    },
    markdown: `# Guide : qu’est-ce qu’une bonne preuve ?

**Entreprise :** {{nom_entreprise}}
**Vérification des preuves :** {{responsable}}

## En une phrase
Une bonne preuve permet à une personne extérieure de comprendre ce qui a été fait, quand, où et par qui, sans explication orale.

## Les cinq questions à se poser
| Question | Bon signe | À corriger |
|---|---|---|
| Est-elle liée à l’action ? | Elle montre directement le résultat | Elle parle du sujet en général |
| Est-elle datée ? | La date ou la période est visible | Aucune date, ou une date trop ancienne |
| Sait-on d’où elle vient ? | L’auteur ou l’émetteur est indiqué | L’origine est inconnue |
| Que couvre-t-elle ? | Le site, l’équipe ou le produit est précisé | On ignore ce qui est concerné |
| Est-elle fiable ? | Document d’origine, complet et lisible | Extrait coupé ou modifié |

## Trois niveaux de preuve
- **Dire :** une politique, une charte ou une consigne montre une intention.
- **Faire :** une facture, une photo datée ou une feuille de présence montre une action.
- **Obtenir :** un relevé avant et après ou un indicateur suivi montre un résultat.

Un dossier solide réunit les trois. Une charte seule ne prouve pas qu’elle est appliquée.

## Exemples par sujet
| Sujet | Preuve faible | Preuve plus solide |
|---|---|---|
| Gouvernance | Politique non signée | Politique signée et compte rendu de revue daté |
| Environnement | « Nous trions nos déchets » | Attestation ou factures de collecte, avec les quantités |
| Social | Projet de formation | Feuille de présence et programme |
| Achats | Charte envoyée | Évaluation du fournisseur et suite donnée |
| Territoire | Logo d’une association | Convention, reçu ou bilan de l’action |
| Clients | Avis choisi | Résultats de l’enquête, avec le nombre de réponses |

## Protéger les personnes et l’entreprise
- Masquez les noms, adresses, salaires et données de santé qui ne sont pas nécessaires.
- Vérifiez que les personnes reconnaissables sur une photo sont d’accord avec son utilisation.
- Ne transmettez pas de prix, de contrat ou de document d’un tiers sans en avoir le droit.
- Envoyez une copie adaptée au destinataire et gardez l’original.

## Nos règles
- **Classement :** {{lieu}}
- **Nom des fichiers :** {{nommage}}
- **Accès :** {{acces}}
- **Vérification :** {{revue}}

## Avant de valider une preuve
- ☐ Le document s’ouvre et se lit facilement.
- ☐ La date, l’origine et le périmètre sont visibles.
- ☐ Il correspond bien à l’action indiquée.
- ☐ Les données personnelles inutiles sont masquées.
- ☐ Une autre personne que l’auteur l’a relu, si possible.

Si une preuve manque, notez-le. Un manque reconnu, avec une date de correction, vaut mieux qu’une affirmation impossible à justifier.`,
  },
];

const byId = new Map(writtenDocuments.map(item => [item.id, item]));
export const writtenDocumentById = (id: string) => byId.get(id);

export function writtenTemplate(source: SourceCatalogItem): MsdgCatalogTemplate | undefined {
  const item = byId.get(source.id);
  return item && {
    id: source.id, title: source.title, category: source.category, type: source.type, priority: source.priority, frameworks: [],
    frequency: item.frequency, layout: item.layout, sourcePath: `documents/${source.id}`, description: item.description,
    // Espaces insécables : la ponctuation reste avec son mot.
    markdown: item.markdown.replace(/« /g, '«\u00a0').replace(/ (?=[»?:;!€])/g, '\u00a0'),
  };
}

/** Textes proposés à l'ouverture. Ce que la plateforme ignore reste vide, donc visible comme « à compléter ». */
export function writtenSuggestions(item: WrittenDocument, company: string, priorities: string[], actions: string[]): Record<string, string> {
  const known: Record<string, string> = { entreprise: company };
  for (const index of [0, 1, 2]) {
    known[`p${index + 1}`] = priorities[index] ?? '';
    known[`a${index + 1}`] = actions[index] ?? '';
  }
  return {
    nom_entreprise: company,
    ...Object.fromEntries(Object.entries(item.fields).map(([key, field]) => [key, (field[1] ?? '').replace(/\{(\w+)\}/g, (_, name) => known[name] ?? '')])),
  };
}
