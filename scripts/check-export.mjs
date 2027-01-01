import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const html = route => readFile(new URL(`../out/${route ? route + '/' : ''}index.html`, import.meta.url), 'utf8');
const [home, demo, login, registration, evaluation, prices, roi, ...privatePages] = (await Promise.all(
  ['', 'demo', 'connexion', 'inscription', 'evaluation-rse', 'tarifs', 'roi', 'dashboard', 'actions', 'proofs', 'proofs/view', 'report', 'admin', 'admin/supervision', 'admin/veille-rse', 'veille-rse', 'client-requests', 'company', 'priorities', 'library/generateur', 'demarche', 'learning/podcasts', 'exercices-rse'].map(html),
)).map(page => page.replaceAll('<!-- -->', ''));

assert.match(home, /href="\/demo\//);
assert.match(home, /data-public-home="true"/);
assert.equal((home.match(/data-public-reveal=/g)||[]).length,4);
assert.match(home, /aria-controls="public-mobile-nav"/);
assert.match(home, /id="public-mobile-nav"[^>]*hidden/);
assert.match(demo, /Données fictives/);
assert.match(demo, /<h1 id="demo-title">/);
assert.match(demo, /0\/3 actions terminées/);
assert.match(demo, /0\/3 priorités documentées/);
assert.doesNotMatch(demo, /autocomplete="current-password"|fixture-no-real-access/);
assert.match(login, /Se connecter à mon espace/);
assert.match(login, /autocomplete="username"/i);
assert.match(login, /autocomplete="current-password"/i);
assert.ok(login.toLowerCase().indexOf('autocomplete="current-password"') < login.indexOf('<details>'), 'Le mot de passe doit être visible sans ouvrir le choix de secours.');
assert.match(login, /Recevoir mon lien de connexion/);
assert.match(login, /href="\/demo\//);
assert.match(login, /href="\/inscription\/">Créer mon compte/);
assert.match(registration, /autocomplete="new-password"/i);
for (const page of [home, demo, evaluation, prices, roi]) {
  assert.match(page, /href="\/connexion\/"[^>]*>(?:(?!<\/a>).)*Espace privé/s);
}
for (const page of [home, prices, login, demo, evaluation, roi]) assert.doesNotMatch(page, /\b90\s+jours\b/i);
for (const page of privatePages) {
  assert.doesNotMatch(page, /Mes trois priorités|Mon plan d’action|Déconnexion|ESPACE ENTREPRISE/);
  assert.match(page, /Ouverture de votre espace entreprise/);
}

const [mentions, privacy] = await Promise.all(['mentions-legales', 'confidentialite'].map(html));
for (const page of [home, prices, registration, evaluation]) assert.match(page, /href="\/confidentialite\/"/);
for (const page of [mentions, privacy]) {
  assert.doesNotMatch(page, /À compléter avant publication/, 'Renseigner lib/legal.ts avant de publier.');
}
assert.doesNotMatch(prices, /Paiement sécurisé|collaboratif|Choisir Premium/);
assert.match(prices, /href="mailto:contact@msdg-innovation\.fr/);

assert.match(await readFile(new URL('../out/.htaccess', import.meta.url), 'utf8'), /Cache-Control "no-cache"/);

console.log('Export vérifié : accueil, démo, connexion et routes privées sans contenu d’entreprise dans le rendu initial.');
