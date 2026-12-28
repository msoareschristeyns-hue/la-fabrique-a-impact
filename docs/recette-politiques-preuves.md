# Recette : politiques, preuves et résultats

Branche `recette/politiques-preuves` = `feat/politiques-preuves-pilotage` + `main` + deux corrections.

**Tout ajout sur `main` lance la publication du site.** Ne fusionner qu'après validation de cette fiche.

## Ce qui change pour l'entreprise

- Générateur de 18 modèles Word, dont la préparation EcoVadis (`/library/generateur/`).
- Suivi d'un indicateur, d'une cible et de mesures datées pour chaque action, avec une preuve obligatoire.
- Ajouter une preuve ne termine plus l'action.
- Une preuve n'est liée à une action que si l'utilisateur le demande. L'action détectée reste une suggestion.
- Une preuve ou une action citée par une mesure ne peut plus être supprimée. Un message l'explique.

## Préparer l'environnement

1. Créer une copie de recette de l'instance Supabase, sans données réelles de clients. Ne pas utiliser l'instance de production.
2. Sauvegarder la base, puis appliquer la migration une seule fois :

   ```bash
   psql "$STAGING_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/self-hosted/20261219082950_action_indicators.sql
   ```

3. Compiler avec l'adresse et la clé `anon` **de la recette** dans `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, puis `npm ci && npm run build && node scripts/check-export.mjs`.
4. Déposer `out/` sur une adresse de recette protégée par mot de passe. Ajouter son URL `/connexion/` aux redirections autorisées de Supabase Auth.

Le détail technique de la migration est dans `action-indicators-rollout.md`.

## Contrôles à faire avec deux entreprises de test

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

## Mise en production, puis retour arrière

Appliquer la migration sur la base de production sauvegardée, puis fusionner dans `main`. En cas de problème, republier la version web précédente et laisser les nouvelles tables en place : elles ne gênent pas l'ancienne version.
