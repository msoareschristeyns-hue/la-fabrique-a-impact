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
  {
    id: '07-003',
    description: 'Les mesures décidées après l’évaluation des risques : qui fait quoi, pour quand, et comment vérifier que le risque a baissé.',
    frequency: 'À chaque mise à jour du document unique',
    layout: 'ACTION_PLAN',
    tips: [
      'Partez du document unique : chaque risque important doit mener à une action ou à une explication.',
      'Moins de 50 salariés : la liste d’actions se range dans le document unique. À partir de 50 : un programme annuel plus détaillé est demandé, complétez aussi la partie 5.',
      'Construisez la liste avec les personnes qui font le travail : elles savent ce qui tiendra dans la durée.',
      'N’écrivez aucune information de santé sur une personne. Parlez du poste, pas du salarié.',
    ],
    fields: {
      periode: ['Période couverte', '', 'Ex. année 2027'],
      date_duerp: ['Date du document unique utilisé', '', 'Ex. 15 janvier 2027'],
      pilote: ['Personne qui suit les actions', '', 'Nom ou fonction'],
      participants: ['Personnes associées', '', 'Ex. deux salariés de l’atelier, le CSE s’il existe'],
      risque_1: ['Risque 1 et poste concerné', '', 'Ex. chute de plain-pied, réserve'],
      action_1: ['Action 1', '', 'Ex. dégager l’allée et refaire l’éclairage'],
      qui_1: ['Responsable 1', '', 'Nom ou fonction'],
      quand_1: ['Échéance 1', '', 'Ex. 28 février'],
      controle_1: ['Vérification 1', '', 'Ex. visite de la réserve chaque mois'],
      risque_2: ['Risque 2 et poste concerné', '', 'Ex. port de charges, livraison'],
      action_2: ['Action 2', '', 'Ex. acheter un diable et limiter le poids des colis'],
      qui_2: ['Responsable 2', '', 'Nom ou fonction'],
      quand_2: ['Échéance 2', '', 'Ex. 31 mars'],
      controle_2: ['Vérification 2', '', 'Ex. avis des livreurs après un mois'],
      risque_3: ['Risque 3 et poste concerné', '', 'Ex. surcharge en fin de mois, bureau'],
      action_3: ['Action 3', '', 'Ex. répartir les clôtures sur deux semaines'],
      qui_3: ['Responsable 3', '', 'Nom ou fonction'],
      quand_3: ['Échéance 3', '', 'Ex. 30 avril'],
      controle_3: ['Vérification 3', '', 'Ex. point avec l’équipe chaque mois'],
      immediat: ['Mesures prises tout de suite', '', 'Ex. machine arrêtée en attendant la réparation, ou aucune'],
      non_retenu: ['Risques sans action pour l’instant, et pourquoi', '', 'Ex. bruit : mesure prévue en mai avant de décider'],
      prochain_point: ['Prochain point de suivi', '', 'Ex. 15 avril 2027'],
      validation: ['Validé par, le', '', 'Nom, fonction et date'],
    },
    markdown: `# Plan d’actions de prévention

**Entreprise :** {{nom_entreprise}}
**Période :** {{periode}}
**Document unique du :** {{date_duerp}}
**Suivi par :** {{pilote}}
**Personnes associées :** {{participants}}

## 1. Choisir les bonnes actions
Avant de fournir un équipement de protection, cherchez à supprimer le risque. Suivez cet ordre :

- **Supprimer** le danger, si c’est possible.
- **Remplacer** ce qui est dangereux par ce qui l’est moins.
- **Protéger tout le monde** : barrière, aspiration, organisation du travail.
- **Protéger chaque personne** : gants, casque, chaussures.
- **Former et informer**, en plus des mesures précédentes et non à leur place.

## 2. Mesures immédiates
{{immediat}}

En cas de danger grave et immédiat, on arrête l’activité concernée et on met les personnes à l’abri, sans attendre ce plan.

## 3. Actions prévues
| Risque et poste | Action | Responsable | Échéance | Comment on vérifie |
|---|---|---|---|---|
| {{risque_1}} | {{action_1}} | {{qui_1}} | {{quand_1}} | {{controle_1}} |
| {{risque_2}} | {{action_2}} | {{qui_2}} | {{quand_2}} | {{controle_2}} |
| {{risque_3}} | {{action_3}} | {{qui_3}} | {{quand_3}} | {{controle_3}} |
| | | | | |
| | | | | |

Les lignes vides servent à ajouter les autres actions du document unique.

## 4. Risques sans action pour l’instant
{{non_retenu}}

## 5. À compléter à partir de 50 salariés
Le programme annuel précise aussi, pour chaque mesure, ses conditions de réalisation, un indicateur de résultat et son coût estimé. Il indique les ressources disponibles et le calendrier.

| Mesure | Conditions de réalisation | Indicateur de résultat | Coût estimé | Ressources |
|---|---|---|---|---|
| | | | | |
| | | | | |
| | | | | |

## 6. Suivi
**Prochain point :** {{prochain_point}}

| Date | Action vérifiée | Résultat constaté | Suite à donner |
|---|---|---|---|
| | | | |
| | | | |

Une action est terminée quand le risque a été réévalué sur place, pas seulement quand l’achat ou les travaux sont faits. Le document unique est alors mis à jour.

## Validation
{{validation}}`,
  },
  {
    id: '08-029',
    description: 'Les postes exposés, les mesures à prendre selon la vigilance météo et la conduite à tenir en cas de malaise.',
    frequency: 'Chaque année, avant l’été',
    layout: 'ACTION_PLAN',
    tips: [
      'Préparez cette fiche au printemps. Pendant l’alerte, il est trop tard pour commander des ventilateurs.',
      'Évaluer le risque de chaleur est obligatoire. Cette fiche vous y aide, mais le résultat doit être repris dans le document unique.',
      'Pensez aux bureaux sous les toits, aux véhicules, aux ateliers et aux personnes qui travaillent seules.',
      'Ne notez jamais l’état de santé d’une personne. Proposez à chacun d’en parler au médecin du travail.',
    ],
    fields: {
      annee: ['Année', '', 'Ex. 2027'],
      pilote: ['Personne qui suit la météo et déclenche les mesures', '', 'Nom ou fonction'],
      remplacant: ['Personne qui la remplace', '', 'Nom ou fonction'],
      poste_1: ['Poste exposé 1', '', 'Ex. livraison'],
      exposition_1: ['Pourquoi il est exposé (1)', '', 'Ex. véhicule sans climatisation, port de charges'],
      mesure_1: ['Mesure prévue (1)', '', 'Ex. tournées avant 11 h, glacière dans le véhicule'],
      poste_2: ['Poste exposé 2', '', 'Ex. bureau du premier étage'],
      exposition_2: ['Pourquoi il est exposé (2)', '', 'Ex. sous les toits, plein sud'],
      mesure_2: ['Mesure prévue (2)', '', 'Ex. stores extérieurs, télétravail ou salle du bas'],
      eau: ['Eau fraîche : où et comment', '', 'Ex. fontaine au rez-de-chaussée, bouteilles dans deux glacières'],
      lieu_frais: ['Lieu frais pour les pauses', '', 'Ex. salle de réunion climatisée'],
      horaires: ['Horaires aménagés', '', 'Ex. 6 h 30 à 13 h 30, après échange avec l’équipe'],
      isoles: ['Personnes seules ou éloignées : façon de garder le contact', '', 'Ex. appel toutes les deux heures'],
      signalement: ['Qui prévenir en cas de signe inquiétant', '', 'Nom ou fonction, et numéro'],
      secouristes: ['Secouristes', '', 'Ex. deux personnes, noms affichés à l’accueil'],
      autres_risques: ['Autres risques climatiques de votre site', '', 'Ex. rue inondable, vent fort sur le chantier'],
      protection: ['Mesures pour ces risques', '', 'Ex. stock surélevé, sauvegarde hors du site'],
      validation: ['Validé par, le', '', 'Nom, fonction et date'],
    },
    markdown: `# Fiche fortes chaleurs et risques climatiques

**Entreprise :** {{nom_entreprise}}
**Année :** {{annee}}
**Suivi de la météo et déclenchement :** {{pilote}}
**En son absence :** {{remplacant}}

## 1. Les postes exposés
| Poste | Pourquoi | Mesure prévue |
|---|---|---|
| {{poste_1}} | {{exposition_1}} | {{mesure_1}} |
| {{poste_2}} | {{exposition_2}} | {{mesure_2}} |
| | | |
| | | |

Ces informations sont reprises dans le document unique.

## 2. Ce que nous préparons avant l’été
- ☐ Vérifier les stores, les ventilateurs et l’aération.
- ☐ Repérer les tâches physiques à déplacer, à alléger ou à reporter.
- ☐ Prévoir les vêtements et protections adaptés au soleil et à la chaleur.
- ☐ Expliquer les consignes à toute l’équipe, y compris aux intérimaires et aux nouveaux.
- ☐ Transmettre les consignes de secours au service de prévention et de santé au travail.

**Eau fraîche :** {{eau}}
**Lieu frais :** {{lieu_frais}}
**Horaires aménagés :** {{horaires}}

L’eau reste fraîche toute la journée et proche des postes. Sans eau courante, prévoyez au moins trois litres par personne et par jour.

## 3. Ce que nous faisons selon la vigilance canicule
Les niveaux sont publiés par Météo-France. Les mesures de la partie 2 s’appliquent dès le niveau jaune.

| Vigilance | Ce que nous faisons |
|---|---|
| Verte | Veille habituelle pendant l’été |
| Jaune | Rappeler les consignes, rapprocher l’eau, ajouter des pauses au frais |
| Orange | Appliquer les horaires aménagés, reporter les tâches les plus physiques, éviter le travail isolé |
| Rouge | Réévaluer les risques chaque jour, poste par poste, et arrêter les travaux qui ne peuvent pas être faits en sécurité |

Une forte chaleur dans un local peut exister sans alerte météo. Dans ce cas, les mesures s’appliquent aussi.

## 4. Personnes plus fragiles
L’âge, une grossesse, une maladie ou un traitement peuvent augmenter le risque. Chacun peut demander un aménagement ou contacter le médecin du travail, sans avoir à expliquer son état de santé à ses collègues ni à son responsable.

**Contact avec les personnes seules :** {{isoles}}

## 5. En cas de signe inquiétant
**Signes à prendre au sérieux :** fatigue inhabituelle, maux de tête, vertiges, nausées, crampes, propos confus, peau très chaude.

- **Arrêter** le travail et amener la personne au frais.
- **Prévenir** immédiatement : {{signalement}}
- **Rafraîchir** : enlever les vêtements en trop, mouiller la peau, ventiler.
- **Faire boire** par petites gorgées, seulement si la personne est bien consciente.
- **Ne jamais la laisser seule.**

**Propos confus, perte de connaissance, convulsions ou état qui s’aggrave : appelez le 15 ou le 112 sans attendre.**

**Secouristes :** {{secouristes}}

## 6. Autres risques climatiques
**Risques de notre site :** {{autres_risques}}
**Mesures prévues :** {{protection}}

## 7. Bilan après l’été
| Ce qui a marché | Ce qui a manqué | À changer l’an prochain |
|---|---|---|
| | | |
| | | |

## Validation
{{validation}}`,
  },
  {
    id: '06-034',
    description: 'Une trame à imprimer pour l’entretien prévu la première année, puis tous les quatre ans, avec l’état des lieux des huit ans.',
    frequency: 'Première année, puis tous les quatre ans',
    layout: 'ASSESSMENT',
    tips: [
      'Remplissez ici seulement l’organisation générale, puis imprimez un exemplaire par personne. Les réponses d’un salarié ne doivent pas être saisies dans cet espace partagé.',
      'Cet entretien parle d’avenir. Il ne sert pas à évaluer le travail : gardez l’entretien annuel pour un autre moment.',
      'Prévenez la personne au moins une semaine avant et donnez-lui les questions de la partie 1.',
      'Un accord de branche ou d’entreprise peut prévoir d’autres règles : vérifiez votre convention collective.',
    ],
    fields: {
      responsable: ['Personne qui organise les entretiens', '', 'Nom ou fonction'],
      duree: ['Durée prévue', 'Environ une heure, sur le temps de travail'],
      lieu: ['Lieu', '', 'Ex. un bureau fermé, au calme'],
      opco: ['Votre opérateur de compétences (OPCO)', '', 'Ex. Opco EP, Akto, Atlas'],
      cep: ['Contact pour le conseil en évolution professionnelle', 'mon-cep.org'],
      classement: ['Où l’original est conservé', '', 'Ex. dossier du personnel, armoire fermée'],
      evolutions: ['Évolutions prévues dans l’entreprise', '', 'Ex. nouveau logiciel, départ en retraite, nouveau service'],
    },
    markdown: `# Trame d’entretien de parcours professionnel

**Entreprise :** {{nom_entreprise}}
**Organisation :** {{responsable}}
**Durée :** {{duree}}
**Lieu :** {{lieu}}

| À remplir à la main | |
|---|---|
| Nom et prénom du salarié | |
| Poste et date d’entrée | |
| Entretien mené par | |
| Date de l’entretien | |
| Date du précédent entretien | |

**Motif de l’entretien**
- ☐ Première année dans l’entreprise
- ☐ Entretien des quatre ans
- ☐ Retour après une longue absence (congé maternité, parental, longue maladie…)
- ☐ Suite à la visite médicale de mi-carrière
- ☐ Préparation de la fin de carrière
- ☐ État des lieux des huit ans : remplir aussi la partie 7

## 1. Questions à donner avant l’entretien
- Qu’est-ce que vous savez faire aujourd’hui et que vous ne saviez pas faire il y a quatre ans ?
- Quelles tâches voulez-vous garder, développer ou quitter ?
- De quoi auriez-vous besoin pour travailler plus facilement ?
- Où vous voyez-vous dans quelques années, ici ou ailleurs ?

Pour vous préparer, vous pouvez rencontrer gratuitement un conseiller en évolution professionnelle : {{cep}}.

## 2. Compétences et métier
**Ce qui va changer dans l’entreprise :** {{evolutions}}

| Sujet | Notes |
|---|---|
| Compétences et qualifications utilisées aujourd’hui | |
| Compétences peu ou pas utilisées | |
| Ce qui va évoluer dans le poste | |

## 3. Situation et parcours
| Sujet | Notes |
|---|---|
| Étapes importantes depuis le dernier entretien | |
| Perspectives possibles dans l’entreprise | |

## 4. Besoins de formation
| Besoin | Pour le poste, une évolution ou un projet personnel | Échéance souhaitée |
|---|---|---|
| | | |
| | | |
| | | |

## 5. Souhaits d’évolution
| Sujet | Notes |
|---|---|
| Évolution, mobilité ou reconversion souhaitée | |
| Bilan de compétences ou validation des acquis (VAE) | |

**Informations à donner à la personne**
- ☐ Son compte personnel de formation (CPF) et la façon de l’activer.
- ☐ Les compléments que l’entreprise peut apporter à ce compte.
- ☐ Le conseil en évolution professionnelle.

## 6. Sujets à ajouter selon la situation
- ☐ **Après la visite de mi-carrière :** adaptation du poste, prévention de l’usure, propositions du médecin du travail. L’entretien se tient dans les deux mois. L’employeur n’a pas accès aux données de santé.
- ☐ **Dans les deux ans avant 60 ans, au premier entretien :** maintien dans l’emploi, temps partiel, retraite progressive.

| Notes sur ces sujets | |
|---|---|
| | |

## 7. État des lieux des huit ans
| Au cours des huit dernières années | Oui ou non | Précisions |
|---|---|---|
| Les entretiens prévus ont eu lieu | | |
| Au moins une formation a été suivie | | |
| Une certification, même partielle, a été obtenue | | |
| Le salaire ou le poste a progressé | | |

À partir de 50 salariés, l’absence d’entretiens et de formation peut obliger l’employeur à verser un complément sur le CPF.

## 8. Ce que nous décidons
| Décision | Qui s’en occupe | Pour quand |
|---|---|---|
| | | |
| | | |
| | | |

Une demande qui n’est pas retenue reçoit une réponse expliquée.

## Signatures
| Pour l’entreprise | Le salarié |
|---|---|
| Nom, date et signature | Nom, date et signature |
| | |

La signature du salarié confirme que l’entretien a eu lieu. Une copie lui est remise.

**Conservation :** {{classement}}
**Aide pour l’employeur :** {{opco}}`,
  },
  {
    id: '06-023',
    description: 'Les règles, les personnes à contacter et le traitement d’un signalement, en mots simples, pour prévenir et arrêter le harcèlement.',
    frequency: 'Annuelle, et à chaque changement de contact',
    layout: 'POLICY',
    tips: [
      'N’écrivez ici aucun nom de victime, de témoin ou de personne mise en cause. Un signalement se traite dans un dossier séparé et protégé.',
      'Proposez deux contacts, si possible une femme et un homme, dont un hors de la direction.',
      'Cette politique ne remplace pas l’information obligatoire : textes du code pénal, recours et coordonnées des services. Le site code.travail.gouv.fr propose un modèle d’affichage.',
      'Faites relire ce texte par un spécialiste du droit du travail avant de le diffuser. S’il crée des règles de discipline, une procédure particulière peut s’appliquer.',
    ],
    fields: {
      contact_1: ['Premier contact dans l’entreprise', '', 'Nom, fonction et téléphone'],
      contact_2: ['Deuxième contact', '', 'Nom, fonction et téléphone'],
      referent: ['Référent harcèlement, si l’entreprise en a un', '', 'Ex. référent du CSE, ou sans objet'],
      medecin: ['Médecin du travail ou service de santé au travail', '', 'Nom, adresse et téléphone'],
      inspection: ['Inspection du travail', '', 'Nom de l’agent, adresse et téléphone'],
      defenseur: ['Défenseur des droits', '', 'Adresse et téléphone, à relever sur defenseurdesdroits.fr'],
      delai_accuse: ['Délai de première réponse', 'deux jours ouvrés', 'Gardez un délai que vous pouvez tenir'],
      delai_traitement: ['Délai visé pour terminer l’enquête', '', 'Ex. un mois, selon la situation'],
      formation: ['Information de l’équipe', '', 'Ex. à l’embauche, puis une réunion chaque année'],
      signataire: ['Signé par', '', 'Nom et fonction'],
      lieu_date: ['Lieu et date', '', 'Ex. Paris, le 12 février 2027'],
    },
    markdown: `# Politique de lutte contre le harcèlement

**Entreprise :** {{nom_entreprise}}

## Notre règle
Aucun harcèlement n’est accepté dans l’entreprise. Cette règle vaut pour tous : direction, salariés, intérimaires, stagiaires, clients et fournisseurs. Elle s’applique au bureau, en déplacement, dans les messages et pendant les moments conviviaux liés au travail.

## De quoi parle-t-on ?
| Situation | En mots simples | Exemples |
|---|---|---|
| Harcèlement moral | Des agissements répétés qui dégradent les conditions de travail et peuvent atteindre la dignité, la santé ou l’avenir professionnel | Humiliations, mise à l’écart, critiques incessantes, tâches retirées sans raison |
| Harcèlement sexuel | Des propos ou comportements répétés, à connotation sexuelle ou sexiste, qui humilient ou créent une situation hostile | Remarques sur le corps, blagues sexuelles répétées, messages insistants |
| Pression grave | Une pression, même unique, pour obtenir un acte sexuel | Promesse ou menace liée à un emploi, une prime ou un contrat |
| Agissement sexiste | Un comportement lié au sexe d’une personne, qui porte atteinte à sa dignité | Mépris ou surnom lié au fait d’être une femme ou un homme |

Une agression physique ou sexuelle est encore plus grave. Elle doit être signalée tout de suite, même si elle n’arrive qu’une fois. L’intention de « plaisanter » n’excuse pas les faits.

Un désaccord ou une consigne de travail donnée avec respect n’est pas du harcèlement. En cas de doute, parlez-en.

## Vous êtes concerné ou témoin
- **En danger immédiat :** mettez-vous à l’abri et appelez le 17 ou le 112.
- **Parlez-en** à la personne de votre choix, à l’oral ou par écrit.
- **Notez** les dates, les lieux, les mots utilisés et les témoins éventuels.
- **Gardez** les messages, sans les modifier.

Vous n’avez pas à prouver les faits avant de demander de l’aide.

## Les personnes à contacter
| Contact | Coordonnées |
|---|---|
| Dans l’entreprise | {{contact_1}} |
| Dans l’entreprise | {{contact_2}} |
| Référent harcèlement | {{referent}} |
| Médecin du travail | {{medecin}} |
| Inspection du travail | {{inspection}} |
| Défenseur des droits | {{defenseur}} |

Si un contact est mis en cause, adressez-vous à un autre. Vous pouvez aussi saisir directement un service extérieur, le conseil de prud’hommes ou déposer plainte.

## Ce que fait l’entreprise après un signalement
- **Répondre :** la personne reçoit une première réponse sous {{delai_accuse}}.
- **Protéger :** des mesures sont prises rapidement pour éviter tout nouveau contact difficile, sans pénaliser la personne qui signale.
- **Vérifier :** chaque personne utile est entendue séparément, par des personnes qui ne sont pas impliquées. Une aide extérieure est demandée si nécessaire.
- **Décider :** l’entreprise fait cesser les faits et sanctionne s’il y a lieu.
- **Suivre :** la situation est revue ensuite avec la personne concernée.

**Délai visé pour l’enquête :** {{delai_traitement}}

## Nos garanties
- **Discrétion :** seules les personnes qui doivent agir connaissent les informations. Le secret absolu ne peut pas être promis, car il faut parfois agir ou saisir la justice.
- **Protection :** personne n’est sanctionné pour avoir subi, refusé, signalé ou raconté des faits de bonne foi.
- **Équité :** la personne mise en cause est entendue, et aucune conclusion n’est tirée avant les vérifications.

## Prévenir
- Informer chaque nouvelle personne de cette politique.
- Intervenir dès les premiers propos déplacés.
- Prendre en compte ces risques dans le document unique.
- Tenir à jour les contacts et l’affichage obligatoire.

**Information de l’équipe :** {{formation}}

## Signature
| Nom et fonction | Lieu et date | Signature |
|---|---|---|
| {{signataire}} | {{lieu_date}} | |`,
  },
  {
    id: '11-004',
    description: 'Cinq fiches déjà commencées pour les fichiers les plus courants, avec les durées, les accès et les protections à vérifier.',
    frequency: 'Annuelle, et à chaque nouvel usage',
    layout: 'REGISTER',
    tips: [
      'Décrivez les fichiers, jamais leur contenu : aucun nom de client, de salarié ou de candidat dans ce registre.',
      'Partez de l’usage (« gérer la paie »), pas du logiciel.',
      'Les textes et les durées proposés sont des points de départ. Vérifiez-les, puis supprimez les fiches qui ne vous concernent pas.',
      'La CNIL propose un modèle gratuit et des guides par sujet sur cnil.fr. Demandez de l’aide si vous traitez des données de santé ou surveillez des personnes.',
    ],
    fields: {
      responsable: ['Responsable du traitement', '{entreprise}, représentée par sa direction'],
      contact: ['Contact pour les données personnelles', '', 'Fonction, adresse e-mail et téléphone'],
      dpo: ['Délégué à la protection des données (DPO)', '', 'Nom et contact, ou non désigné'],
      date_maj: ['Date de mise à jour', '', 'Ex. 15 janvier 2027'],
      clients_outil: ['Clients : où sont les données', '', 'Ex. logiciel de facturation, messagerie'],
      clients_acces: ['Clients : qui y accède', '', 'Ex. direction, commercial, comptable'],
      clients_duree: ['Clients : durée de conservation', 'Durée de la relation, puis archives. Factures : dix ans', 'À vérifier selon vos documents'],
      prospects_outil: ['Prospects : où sont les données', '', 'Ex. outil d’envoi de lettres d’information'],
      prospects_acces: ['Prospects : qui y accède', '', 'Ex. commercial'],
      prospects_duree: ['Prospects : durée de conservation', 'Trois ans après le dernier contact', 'À vérifier selon vos pratiques'],
      paie_outil: ['Personnel : où sont les données', '', 'Ex. logiciel de paie, armoire fermée'],
      paie_acces: ['Personnel : qui y accède', '', 'Ex. direction, cabinet comptable'],
      paie_duree: ['Personnel : durée de conservation', '', 'Durée du contrat, puis durées légales selon le document'],
      candidats_outil: ['Candidats : où sont les données', '', 'Ex. boîte e-mail dédiée'],
      candidats_acces: ['Candidats : qui y accède', '', 'Ex. direction, responsable du poste'],
      candidats_duree: ['Candidats : durée de conservation', 'Deux ans au plus après le dernier contact, sauf demande contraire', 'À vérifier'],
      fournisseurs_outil: ['Fournisseurs : où sont les données', '', 'Ex. logiciel de comptabilité'],
      fournisseurs_acces: ['Fournisseurs : qui y accède', '', 'Ex. achats, comptabilité'],
      fournisseurs_duree: ['Fournisseurs : durée de conservation', 'Durée de la relation, puis archives. Factures : dix ans', 'À vérifier selon vos documents'],
      hors_ue: ['Données envoyées hors de l’Union européenne', '', 'Ex. outil américain, avec la garantie prévue, ou aucune'],
      securite: ['Protections communes', '', 'Ex. mots de passe uniques, double vérification, sauvegarde chiffrée'],
      prochaine_revue: ['Prochaine revue', '', 'Ex. janvier 2028'],
    },
    markdown: `# Registre des traitements de données personnelles

**Entreprise :** {{nom_entreprise}}
**Responsable du traitement :** {{responsable}}
**Contact :** {{contact}}
**Délégué à la protection des données :** {{dpo}}
**Mis à jour le :** {{date_maj}}

## À quoi sert ce registre
Il liste les usages de données personnelles dans l’entreprise. Une donnée personnelle permet d’identifier quelqu’un : nom, e-mail professionnel nominatif, téléphone, photo, numéro de client.

## Vue d’ensemble
| N° | Usage | Personnes concernées |
|---|---|---|
| 1 | Gérer les clients et la facturation | Clients et leurs contacts |
| 2 | Prospecter et envoyer des informations | Prospects et abonnés |
| 3 | Gérer le personnel et la paie | Salariés, stagiaires |
| 4 | Recruter | Candidats |
| 5 | Gérer les fournisseurs | Contacts chez les fournisseurs |
| 6 | | |
| 7 | | |

Autres usages à vérifier : site internet et mesure d’audience, vidéosurveillance, contrôle des accès, géolocalisation, jeux ou enquêtes.

## 1. Gérer les clients et la facturation
| Rubrique | Notre situation |
|---|---|
| Données | Identité, coordonnées professionnelles, commandes, factures, échanges |
| Raison qui l’autorise | Contrat et obligations comptables |
| Où | {{clients_outil}} |
| Qui y accède ou les reçoit | {{clients_acces}} |
| Conservation | {{clients_duree}} |

## 2. Prospecter et envoyer des informations
| Rubrique | Notre situation |
|---|---|
| Données | Identité, coordonnées, centres d’intérêt utiles, refus de recevoir des messages |
| Raison qui l’autorise | Accord de la personne ou intérêt légitime, selon le cas |
| Où | {{prospects_outil}} |
| Qui y accède ou les reçoit | {{prospects_acces}} |
| Conservation | {{prospects_duree}} |

## 3. Gérer le personnel et la paie
| Rubrique | Notre situation |
|---|---|
| Données | Identité, contrat, salaire, absences, coordonnées bancaires, numéro de sécurité sociale pour la paie |
| Raison qui l’autorise | Contrat de travail et obligations légales |
| Où | {{paie_outil}} |
| Qui y accède ou les reçoit | Organismes sociaux et fiscaux, et : {{paie_acces}} |
| Conservation | {{paie_duree}} |

## 4. Recruter
| Rubrique | Notre situation |
|---|---|
| Données | CV, lettre, notes d’entretien liées au poste |
| Raison qui l’autorise | Démarches avant un contrat, intérêt légitime |
| Où | {{candidats_outil}} |
| Qui y accède ou les reçoit | {{candidats_acces}} |
| Conservation | {{candidats_duree}} |

## 5. Gérer les fournisseurs
| Rubrique | Notre situation |
|---|---|
| Données | Identité et coordonnées des contacts, commandes, factures |
| Raison qui l’autorise | Contrat et obligations comptables |
| Où | {{fournisseurs_outil}} |
| Qui y accède ou les reçoit | {{fournisseurs_acces}} |
| Conservation | {{fournisseurs_duree}} |

## Fiche à copier pour un autre usage
| Rubrique | Notre situation |
|---|---|
| Usage et personnes concernées | |
| Données, dont données sensibles | |
| Raison qui l’autorise | |
| Où, et avec quel prestataire | |
| Qui y accède ou les reçoit | |
| Conservation | |
| Protections particulières | |

## Règles communes
**Transferts hors de l’Union européenne :** {{hors_ue}}
**Protections :** {{securite}}

- ☐ Chaque donnée demandée est vraiment utile.
- ☐ Les personnes savent pourquoi leurs données sont utilisées et comment exercer leurs droits.
- ☐ Les accès sont retirés quand une personne quitte l’entreprise.
- ☐ Les contrats avec les prestataires prévoient la protection des données.
- ☐ Les données trop anciennes sont supprimées.

## En cas de perte, de vol ou d’envoi par erreur
- **Agir :** limiter l’incident et prévenir le contact indiqué en haut de ce registre.
- **Noter :** la nature de l’incident, les données et le nombre de personnes concernées, les conséquences et les mesures prises.
- **Évaluer :** s’il existe un risque pour les personnes, prévenir la CNIL dans les meilleurs délais, si possible sous 72 heures.
- **Informer :** si le risque est élevé, prévenir aussi les personnes concernées.

## Suivi
**Prochaine revue :** {{prochaine_revue}}

| Date | Modification | Par |
|---|---|---|
| | | |
| | | |`,
  },
  {
    id: '11-020',
    description: 'Dix réflexes à appliquer au quotidien et la marche à suivre dans la première heure d’une attaque, sur une fiche à afficher.',
    frequency: 'Annuelle, et à chaque changement de contact',
    layout: 'REPORT',
    tips: [
      'Imprimez cette fiche : en cas d’attaque, les ordinateurs ne seront peut-être plus accessibles.',
      'N’écrivez jamais un mot de passe ni un code de secours dans ce document.',
      'Commencez par deux réflexes : la double vérification sur la messagerie et une sauvegarde testée.',
      'Une personne qui signale vite une erreur protège tout le monde. Remerciez-la, ne la sanctionnez pas.',
    ],
    fields: {
      responsable: ['Personne à prévenir en premier', '', 'Nom et téléphone'],
      remplacant: ['En son absence', '', 'Nom et téléphone'],
      prestataire: ['Prestataire informatique', '', 'Nom et téléphone d’urgence'],
      assurance: ['Assurance', '', 'Nom, téléphone et numéro du contrat'],
      banque: ['Banque', '', 'Numéro d’urgence'],
      sauvegarde: ['Ce qui est sauvegardé, et à quel rythme', '', 'Ex. devis, factures et clients, chaque nuit'],
      copie: ['Où se trouve la copie déconnectée', '', 'Ex. disque rangé hors du bureau'],
      dernier_test: ['Dernier test de restauration', '', 'Date et résultat'],
      prochain_test: ['Prochain test', '', 'Ex. juin 2027'],
      virement: ['Règle pour les virements et les changements de RIB', 'Rappeler la personne sur un numéro déjà connu, puis faire valider par une deuxième personne'],
      sans_informatique: ['Comment travailler sans informatique', '', 'Ex. carnet de commandes papier, liste des clients imprimée et rangée'],
    },
    markdown: `# Fiche des réflexes de cybersécurité

**Entreprise :** {{nom_entreprise}}
**Personne à prévenir :** {{responsable}}
**En son absence :** {{remplacant}}

## Les dix réflexes
- ☐ **Mots de passe :** un mot de passe long et différent pour chaque service, rangé dans un gestionnaire de mots de passe.
- ☐ **Double vérification :** activée d’abord sur la messagerie, la banque et les comptes d’administration.
- ☐ **Mises à jour :** installées sans attendre sur les ordinateurs, les téléphones et le site internet.
- ☐ **Sauvegardes :** automatiques, avec une copie déconnectée du réseau.
- ☐ **Messages :** on ne clique pas dans l’urgence. En cas de doute, on demande.
- ☐ **Virements :** toute demande inhabituelle est vérifiée par un autre moyen.
- ☐ **Accès :** chacun a son compte et seulement les accès utiles. Les accès sont coupés le jour d’un départ.
- ☐ **Appareils :** verrouillage automatique, antivirus actif, disque chiffré sur les portables.
- ☐ **Déplacements :** pas de document sensible sur un wifi public, ni de clé USB inconnue.
- ☐ **Usages séparés :** les comptes personnels et professionnels ne sont pas mélangés.

## Reconnaître un message suspect
| Signe | Exemple |
|---|---|
| Urgence ou menace | « Votre compte sera fermé dans une heure » |
| Demande inhabituelle | Un responsable réclame un virement secret |
| Adresse étrange | Une lettre change dans le nom de l’expéditeur |
| Lien ou pièce jointe inattendus | Une facture d’un fournisseur inconnu |
| Demande de code ou de mot de passe | Une banque sérieuse ne le demande jamais |

Un message bien écrit peut aussi être un piège. Même une voix connue peut être imitée.

**Notre règle pour les virements :** {{virement}}

## Nos sauvegardes
| Sujet | Notre organisation |
|---|---|
| Données et rythme | {{sauvegarde}} |
| Copie déconnectée | {{copie}} |
| Dernier test de restauration | {{dernier_test}} |
| Prochain test | {{prochain_test}} |

Tester veut dire récupérer vraiment un fichier et l’ouvrir, pas seulement voir un message « sauvegarde réussie ».

## En cas d’attaque : la première heure
- **Isoler :** débrancher le câble réseau et couper le wifi de l’appareil. Ne pas l’éteindre, sauf consigne d’un spécialiste.
- **Prévenir :** appeler la personne indiquée en haut, sans utiliser la messagerie touchée.
- **Protéger :** débrancher les sauvegardes encore saines et changer les mots de passe depuis un autre appareil.
- **Garder les preuves :** photographier l’écran, noter l’heure et ce qui s’est passé, ne rien effacer.
- **Ne pas payer la rançon :** payer ne garantit pas de récupérer les données.
- **Se faire aider :** faire le diagnostic sur 17cyber.gouv.fr, depuis un appareil sain.

En cas de faux virement, appelez la banque immédiatement.

## Les contacts utiles
| Contact | Coordonnées |
|---|---|
| Prestataire informatique | {{prestataire}} |
| Banque | {{banque}} |
| Assurance | {{assurance}} |
| Aide aux victimes | 17cyber.gouv.fr |

## Les démarches
- **Plainte :** la déposer rapidement. Pour être indemnisé par une assurance contre les cyberattaques, elle doit être déposée dans les 72 heures après la découverte de l’attaque.
- **Données personnelles :** s’il existe un risque pour les personnes, prévenir la CNIL dans les meilleurs délais, si possible sous 72 heures.
- **Clients et partenaires :** les prévenir s’ils peuvent être touchés, avec des faits vérifiés.

## Continuer à travailler
{{sans_informatique}}

## Après l’incident
| Ce qui s’est passé | Ce qui a manqué | Ce que nous changeons |
|---|---|---|
| | | |
| | | |`,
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
