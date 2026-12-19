# Indicateurs et mesures du plan d’action : préproduction

Cette migration ajoute deux tables au schéma **`fabrique_impact` auto-hébergé**. Elle ne modifie pas les migrations historiques du schéma `public` et ne crée aucune donnée fictive. Elle n’a pas été appliquée à une instance distante.

## Contrat côté application

- **Configuration d’indicateur** : upsert dans `action_indicator_configs` sur `company_id,action_id`, avec `policy_slug` (facultatif, workspace du même tenant), `indicator`, `unit`, `baseline` (facultatif), `target`, `direction` (`up` ou `down`). La base remplit les champs d’audit. Éviter les champs supplémentaires dans le payload.
- **Nouvelle mesure** : insert dans `action_measurements`, avec `company_id`, `action_id`, `value`, `measured_on` (date), `proof_id` et, si nécessaire, `note`. La preuve doit déjà exister, être liée à cette action et appartenir à la même entreprise. Une preuve peut être réutilisée pour plusieurs relevés si elle les justifie. Ne pas envoyer l’ID, l’auteur, la date de création ni les champs `*_snapshot`.
- **Historique** : à l’ajout d’un relevé, la base enregistre aussi `indicator_snapshot`, `unit_snapshot`, `baseline_snapshot`, `target_snapshot` et `direction_snapshot`. Lire les résultats historiques avec les unités et les objectifs de leur propre relevé. Ces valeurs reflètent la configuration au moment de la saisie, pas une reconstitution rétroactive à la date mesurée.
- **Retrait** : les utilisateurs authentifiés ne peuvent ni retoucher ni supprimer un relevé. La suppression d’une preuve citée ou d’une action déjà mesurée est refusée par la base (`23503`). Dans le coffre, supprimer d’abord la référence en base et le fichier Storage seulement si cette suppression a réussi. Le lien du relevé garantit la présence de la **ligne** de preuve ; il ne valide pas le contenu du document déposé et ne durcit pas les autorisations du bucket existant.
- Le reste du plan d’action doit rester exploitable si les nouvelles tables ne sont pas encore disponibles. Seule la section de suivi des indicateurs doit signaler que la fonctionnalité n’est pas encore activée. Ne pas masquer les véritables erreurs de droits, de validation ou de réseau comme une absence de migration.

## Recette isolée

Le script démarre un PostgreSQL embarqué en mémoire (PGlite 0.3.15), ajoute des stubs Auth/Storage, puis exécute la migration initiale auto-hébergée et la migration d’indicateurs. Il ne se connecte ni à PostgREST ni à l’instance réelle. Exemple depuis la racine du dépôt :

```bash
fixture="$(mktemp -d)"
npm install --prefix "$fixture" --no-audit --no-fund @electric-sql/pglite@0.3.15
PGLITE_PACKAGE="$fixture/node_modules/@electric-sql/pglite/dist/index.js" \
  node scripts/check-action-indicators.mjs
```

Couverture : lecture des données historiques avant et après le changement ; RLS pour membre, non-membre, accès à deux entreprises et rôle anonyme ; politique et preuve croisées refusées ; action incorrecte ou preuve non liée refusées ; droits par colonne ; dates et chiffres admissibles ; snapshot historique intact après modification de la cible ; insertion seule et blocage des suppressions indirectes. Les conseillers Supabase n’ont pas pu tourner sur cet environnement sans serveur de recette Supabase. Faire les vérifications PostgREST ci-dessous avant une mise en production.

## Déploiement après validation

1. Sur une **copie de recette** de l’instance auto-hébergée, sauvegarder et vérifier la présence de `fabrique_impact.actions`, `proofs`, `template_workspaces` ainsi que du helper de contrôle d’appartenance `fabrique_impact_private.has_company_access(uuid,boolean)`. Vérifier que PostgREST expose `fabrique_impact` mais **pas** `fabrique_impact_private`. Ne pas utiliser `supabase db push` pour ce fichier hors des migrations historiques. L’ajout de l’index unique sur les preuves prend un verrou sur cette table : prévoir un créneau adapté, avec un délai de verrou raisonnable en recette.
2. Appliquer le fichier d’indicateurs une seule fois avec le rôle propriétaire de la base de recette et `ON_ERROR_STOP` :
   ```bash
   psql "$STAGING_DATABASE_URL" -v ON_ERROR_STOP=1 \
     -f supabase/self-hosted/20261219082950_action_indicators.sql
   ```
3. Déployer la version Web **en recette** et tester le contrat via PostgREST avec de vrais comptes de deux entreprises de test : lecture, création de règle, relevé avec preuve, historique après changement de cible, autre entreprise non lisible, preuve étrangère bloquée, suppression de la preuve citée refusée, plan d’action ordinaire toujours utilisable. Exécuter les conseillers et l’audit d’exposition de l’API sur cette instance ; la recette de production est une étape séparée.
4. Si nécessaire, revenir à la version Web précédente en laissant les tables en place pour préserver les relevés. Ne pas supprimer les tables ou les données en production comme un rollback automatique ; décider séparément après export et sauvegarde.
