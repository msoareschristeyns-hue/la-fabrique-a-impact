export type DocumentPodcast = { title: string; paragraphs: string[] };

const episodes: Readonly<Record<string, DocumentPodcast | undefined>> = {
  "04-01": {
    "title": "Évaluer les risques avec le DUERP",
    "paragraphs": [
      "Un document unique d’évaluation des risques professionnels commence sur le terrain. Choisissez une situation de travail et observez avec les salariés comment elle se déroule.",
      "Imaginez la réception d’une palette. Qui circule dans la zone ? Quels gestes exposent à une blessure ? Quelles protections sont déjà en place, et dans quelles conditions sont-elles efficaces ?",
      "Décrivez le risque dans le modèle, évaluez sa priorité et choisissez une mesure de prévention. Pour chaque action, indiquez un responsable, une échéance et un moyen de vérifier le résultat.",
      "Pour démarrer, ouvrez le modèle et renseignez une situation réelle avec votre équipe. Vous aurez un point d’appui pour poursuivre le tour des postes."
    ]
  },
  "01-04": {
    "title": "Choisir ses priorités RSE",
    "paragraphs": [
      "Pour choisir vos priorités RSE, commencez par une question simple. Quels sujets ont le plus d’effets sur vos salariés, vos clients, vos fournisseurs ou l’environnement ?",
      "Croisez les réponses avec les risques et les possibilités pour l’entreprise. Par exemple, des trajets de livraison mal organisés peuvent augmenter les émissions et coûter du temps à l’équipe.",
      "Comparez les enjeux avec des critères communs, puis confrontez votre classement aux retours du terrain. Dans le modèle, gardez une trace des personnes consultées et des raisons de chaque choix.",
      "Commencez par retenir trois enjeux et notez, pour chacun, une première action. Vous pourrez les reprendre dans le plan d’action de votre démarche."
    ]
  },
  "08-01": {
    "title": "Faire vivre le tableau de bord RSE",
    "paragraphs": [
      "Un tableau de bord RSE doit vous aider à décider. Pour chaque priorité, choisissez un indicateur sur lequel vous pouvez agir et dont vous connaissez la source.",
      "Pour suivre l’électricité, par exemple, notez les kilowattheures d’après vos factures. Gardez le même périmètre d’un mois à l’autre et indiquez d’où vient le chiffre.",
      "Dans le modèle, indiquez la valeur de départ, la cible, la fréquence de suivi et la personne qui met à jour la donnée. Une cellule vide signale une donnée manquante.",
      "À la prochaine revue, cherchez la cause d’un écart et notez la décision prise. Commencez aujourd’hui avec un seul indicateur et fixez sa prochaine date de mise à jour."
    ]
  }
};

export const podcastFor = (modelId: string) => episodes[modelId];
