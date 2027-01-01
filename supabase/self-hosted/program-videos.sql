-- Vidéos de « Ma démarche pas à pas » : un fichier <thème>.mp4, .vtt et .jpg par thème dans le dossier public fabrique-videos.
-- À exécuter après l’envoi des fichiers. Peut être relancé : une vidéo déjà enregistrée est ignorée.
insert into storage.buckets (id, name, public) values ('fabrique-videos', 'fabrique-videos', true)
on conflict (id) do nothing;

insert into fabrique_impact.learning_resources (title, resource_type, theme, url, is_published, sort_order, journey_block)
select v.title, 'video', v.theme, 'https://supabase.msdg-innovation.fr/storage/v1/object/public/fabrique-videos/' || v.id || '.mp4', true, v.position, 'socle-' || v.id
from (values
  (1, 'comprendre', 'Comprendre la démarche', 'Pourquoi se lancer dans la RSE quand on est une petite entreprise ?'),
  (2, 'ecouter', 'Écouter son entourage', 'Écouter ses parties prenantes sans y passer des semaines'),
  (3, 'priorites', 'Choisir ses priorités', 'Choisir trois priorités RSE, et accepter de laisser le reste pour plus tard'),
  (4, 'cap', 'Fixer le cap', 'Écrire un objectif RSE simple et vérifiable'),
  (5, 'plan', 'Bâtir le plan', 'Construire un plan d’action RSE qui tient dans l’agenda'),
  (6, 'pilotage', 'Organiser le pilotage', 'Le référent RSE : son rôle, son temps et ses limites'),
  (7, 'engagements', 'Affirmer ses engagements', 'Politique ou charte RSE : laquelle écrire, et que mettre dedans ?'),
  (8, 'equipe', 'Embarquer l’équipe', 'Présenter la RSE à son équipe en quinze minutes'),
  (9, 'ethique', 'Éthique et anticorruption', 'Cadeaux, conflits d’intérêts : où est la limite ?'),
  (10, 'obligations', 'Risques et obligations', 'Repérer les règles qui vous concernent vraiment'),
  (11, 'revue', 'Suivre et décider', 'Faire le point RSE en trente minutes par trimestre'),
  (12, 'impacts', 'Connaître ses impacts', 'Où se cache l’impact de votre activité ?'),
  (13, 'energie', 'Énergie', 'Réduire sa facture avant d’investir'),
  (14, 'carbone', 'Carbone', 'Le bilan carbone expliqué simplement'),
  (15, 'climat', 'Chaleur et climat', 'Fortes chaleurs : protéger l’équipe et l’activité'),
  (16, 'deplacements', 'Déplacements et livraisons', 'Rouler moins, livrer mieux'),
  (17, 'dechets', 'Déchets et réemploi', 'Le meilleur déchet est celui qu’on évite'),
  (18, 'eau', 'Eau, pollution et biodiversité', 'Trois sujets oubliés, même au bureau'),
  (19, 'securite', 'Santé et sécurité', 'Le document unique : un outil utile, pas un classeur'),
  (20, 'qvct', 'Qualité de vie au travail', 'Repérer la surcharge avant l’arrêt de travail'),
  (21, 'egalite', 'Égalité et inclusion', 'Recruter et promouvoir sans biais'),
  (22, 'respect', 'Respect au travail', 'Harcèlement : reconnaître, réagir, protéger'),
  (23, 'competences', 'Compétences', 'Préparer les métiers de demain dans une petite équipe'),
  (24, 'accueil', 'Accueillir et fidéliser', 'Réussir les premières semaines d’un nouveau salarié'),
  (25, 'fournisseurs', 'Connaître ses fournisseurs', 'Quels fournisseurs regarder en premier ?'),
  (26, 'regles-achat', 'Fixer ses règles d’achat', 'Acheter responsable sans acheter plus cher ?'),
  (27, 'criteres-achat', 'Choisir avec des critères RSE', 'Deux questions RSE à ajouter à vos devis'),
  (28, 'attentes', 'Partager ses attentes', 'Parler RSE à un fournisseur sans le braquer'),
  (29, 'evaluer', 'Évaluer et accompagner', 'Évaluer un petit fournisseur sans l’accabler'),
  (30, 'paiement', 'Droits humains et paiement', 'Ce qui se joue derrière un prix très bas'),
  (31, 'territoire', 'Connaître son territoire', 'Votre entreprise compte pour ses voisins'),
  (32, 'local', 'Acheter et recruter local', 'Local ne veut pas toujours dire plus cher'),
  (33, 'insertion', 'Emploi et insertion', 'Travailler avec une structure d’insertion'),
  (34, 'partenariats', 'Écoles et associations', 'Un partenariat utile aux deux'),
  (35, 'mecenat', 'Mécénat', 'Donner de l’argent, du temps ou un savoir-faire'),
  (36, 'contribution', 'Mesurer sa contribution', 'Montrer son utilité locale sans gonfler les chiffres'),
  (37, 'questionnaires', 'Répondre aux questionnaires', 'Répondre une fois, réutiliser dix fois'),
  (38, 'communiquer', 'Communiquer honnêtement', 'Écoblanchiment : les mots à éviter'),
  (39, 'satisfaction', 'Satisfaction et réclamations', 'Une réclamation bien traitée fidélise'),
  (40, 'offre', 'Offre plus durable', 'Améliorer un produit sans tout réinventer'),
  (41, 'accessibilite', 'Accessibilité', 'Votre site et votre accueil sont-ils ouverts à tous ?'),
  (42, 'donnees', 'Protéger les données', 'RGPD : les réflexes d’une petite entreprise'),
  (43, 'cyber', 'Cybersécurité', 'Un clic de trop : éviter la panne et le vol de données'),
  (44, 'numerique', 'Numérique et IA', 'Utiliser l’IA sans mettre ses clients en danger'),
  (45, 'prouver', 'Prouver', 'Qu’est-ce qu’une bonne preuve RSE ?'),
  (46, 'mesurer', 'Mesurer', 'Cinq indicateurs suffisent pour piloter'),
  (47, 'valoriser', 'Valoriser', 'Parler de sa démarche RSE sans en faire trop'),
  (48, 'reconnaissance', 'Viser une reconnaissance', 'EcoVadis, VSME, labels : que choisir ?'),
  (49, 'suite', 'Préparer l’année suivante', 'Refaire son diagnostic et mesurer le chemin')
) as v(position, id, theme, title)
where not exists (
  select 1 from fabrique_impact.learning_resources r
  where r.journey_block = 'socle-' || v.id and r.url like '%/fabrique-videos/' || v.id || '.mp4'
);
