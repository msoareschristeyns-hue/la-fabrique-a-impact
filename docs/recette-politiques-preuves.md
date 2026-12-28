# Recette : politiques, preuves et résultats

Branche `recette/politiques-preuves` = `feat/politiques-preuves-pilotage` + `main` + deux corrections.

**Tout ajout sur `main` lance la publication du site.** Ne fusionner qu'après validation de cette fiche.

## Ce qui change pour l'entreprise

- Générateur de 18 modèles Word, dont la préparation EcoVadis (`/library/generateur/`).
- Suivi d'un indicateur, d'une cible et de mesures datées pour chaque action, avec une preuve obligatoire.
- Ajouter une preuve ne termine plus l'action.
- Une preuve n'est liée à une action que si l'utilisateur le demande. L'action détectée reste une suggestion.
- Une preuve ou une action citée par une mesure ne peut plus être supprimée. Un message l'explique.

## État au 28 décembre 2026

- La migration `20261219082950_action_indicators.sql` est **déjà appliquée** au schéma `fabrique_impact` du Supabase auto-hébergé. **Ne pas la relancer.**
- La base a été sauvegardée avant la migration, et la restauration vérifiée dans un environnement isolé.
- La nouvelle version a été essayée en local, reliée à cette base, et validée par le responsable du projet.

Pour une autre installation, suivre `action-indicators-rollout.md`.

## Contrôles de référence

- [ ] Inscription, e-mail de confirmation, connexion.
- [ ] Diagnostic de 18 questions, trois priorités, génération du plan.
- [ ] Atelier : une action ajoutée apparaît dans le plan.
- [ ] Preuve sans clic sur « Lier cette action » : elle n'est liée à aucune action.
- [ ] Preuve avec fichier depuis une action : elle est liée, le statut de l'action ne change pas, le fichier se télécharge.
- [ ] Indicateur, cible et mesure : l'historique affiche la mesure et la cible.
- [ ] Changement de cible : les anciennes mesures gardent leur ancienne cible.
- [ ] Suppression d'une preuve ou d'une action mesurée : refusée avec un message.
- [ ] L'entreprise B ne voit aucune donnée ni aucun fichier de l'entreprise A.
- [ ] Modèles 07, 16, 17 et 18 ouverts dans Word, avec le logo de l'entreprise.
- [ ] Parcours sur téléphone.

## Limites connues

- Une preuve n'a pas encore de statut « jointe » ou « validée », et aucune étape n'est verrouillée.
- Une preuve enregistrée sans lien ne peut pas être liée ensuite : il faut la supprimer et la recréer.
- Le générateur n'enregistre pas les brouillons Word ni les lignes EcoVadis dans l'espace entreprise.
- Le modèle 17 fournit une trame vierge. Le filtrage des réponses validées existe dans `evidence.js`, mais aucun écran ne l'utilise.

## Mise en ligne et retour arrière

Fusionner cette branche dans `main` : GitHub compile le site et met à jour la branche `hostinger`. Vérifier ensuite l'accueil, la connexion, le plan d'action et le générateur Word.

En cas de problème, annuler la fusion dans `main` avec `git revert -m 1 <commit de fusion>`. Le site précédent est alors recompilé. Laisser les nouvelles tables en place : elles ne gênent pas l'ancienne version.
