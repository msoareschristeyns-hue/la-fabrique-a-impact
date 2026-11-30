# La Fabrique à Impact

**La RSE qui fait avancer votre PME.**

La Fabrique à Impact est un copilote RSE conçu pour transformer la complexité RSE en priorités, actions et preuves concrètes pour les PME.

## Boucle produit

Diagnostiquer → Prioriser → Agir → Prouver → Valoriser → Progresser

## MVP V2

- Homepage orientée proposition de valeur et conversion
- Diagnostic express
- Dashboard signature « Mes 3 priorités »
- Indicateurs de progression, actions, preuves et exigences clients
- Première expérience du copilote RSE
- Design responsive

## Stack

Next.js 14 · React · TypeScript · Supabase (préparé pour l'étape authentification/données)

## Démarrage

```bash
npm install
npm run dev
```

## Prochain sprint

1. Authentification et multi-tenant entreprise
2. Diagnostic complet et scoring
3. Moteur de priorisation contextualisé
4. Plan d'action persistant
5. Coffre de preuves
6. Copilote IA connecté au contexte entreprise
7. Administration et analytics


## Dashboard 5/5

Le cockpit RSE priorise désormais les décisions, les actions de la semaine, le suivi du plan d’action, les preuves et le copilote RSE.

## Accès et démo

- `/demo/` est public : scénario fictif, interactions en mémoire dans la page, aucune écriture en base et aucune donnée d’entreprise.
- `/connexion/` propose un lien de connexion Supabase pour les comptes existants. Le domaine de production et `/connexion/` doivent figurer dans les redirections Supabase autorisées. Le lien doit être ouvert dans le même navigateur. L’accès par mot de passe reste disponible en secours tant que la délivrabilité des emails n’est pas confirmée.
- L’espace entreprise conserve sa vérification de session, son rattachement par entreprise et ses politiques d’accès. Aucune migration n’est requise pour cette démo.

Pour vérifier l’export : `npm ci && npm run build && node scripts/check-export.mjs`. La compilation attend les deux variables publiques Supabase ; utiliser une URL et une clé de test sans accès réel pour les contrôles locaux.
