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
- `/connexion/` propose en premier l’adresse email du compte et le mot de passe. Un lien de connexion Supabase reste disponible en option pour les comptes existants. Le domaine de production et `/connexion/` doivent figurer dans les redirections Supabase autorisées. Le lien doit être ouvert dans le même navigateur.
- L’espace entreprise vérifie la session avec Supabase Auth et utilise le schéma `fabrique_impact`. Les preuves sont stockées dans le compartiment privé `fabrique-rse-proofs`.

Pour vérifier l’export : `npm ci && npm run build && node scripts/check-export.mjs`. La compilation attend les deux variables publiques Supabase ; utiliser une URL et une clé de test sans accès réel pour les contrôles locaux.


### Installation auto-hébergée

Le dossier `supabase/self-hosted/` contient le schéma de départ utilisé sur l’instance MSDG. Exécuter ce fichier avec un administrateur PostgreSQL pour une nouvelle installation. Les anciennes migrations Cloud supposent que leurs tables existent déjà.

Dans PostgREST, ajouter `fabrique_impact` aux schémas déjà exposés. Dans les redirections autorisées de Supabase Auth, ajouter l’URL exacte `https://www.lafabriqueaimpact.fr/connexion/`. Le build Hostinger utilise l’URL HTTPS de l’API et sa clé navigateur de rôle `anon`.
