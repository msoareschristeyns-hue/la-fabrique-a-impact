import type { Metadata } from 'next';
import Link from 'next/link';
import LegalValue from '../../components/LegalValue';
import { legal } from '../../lib/legal';

export const metadata: Metadata = { title: 'Confidentialité | La Fabrique à Impact' };

export default function Confidentialite() {
  return <main className="legalPage">
    <h1>Politique de confidentialité</h1>
    <p>Cette page décrit les données utilisées par La Fabrique à Impact. Le responsable du traitement est l’éditeur du site : <LegalValue value={legal.company} />. Ses coordonnées figurent dans les <Link href="/mentions-legales/">mentions légales</Link>.</p>

    <h2>Le diagnostic gratuit</h2>
    <p>Votre nom, votre entreprise, votre e-mail professionnel, vos réponses et votre score sont enregistrés uniquement dans votre navigateur. Ils ne nous sont pas transmis tant que vous ne créez pas d’espace. Après votre inscription, vous pouvez choisir de reprendre vos réponses, votre score et vos priorités dans votre espace ; ils sont alors enregistrés sur notre serveur et retirés du navigateur. Pour les supprimer sans créer d’espace, effacez les données de ce site dans les réglages de votre navigateur.</p>

    <h2>Votre compte et votre espace entreprise</h2>
    <div className="legalScroll"><table>
      <thead><tr><th scope="col">Données</th><th scope="col">Pourquoi</th><th scope="col">Base légale</th></tr></thead>
      <tbody>
        <tr><td>Nom, prénom, e-mail, entreprise, mot de passe chiffré</td><td>Créer votre compte et vous connecter</td><td>Exécution du contrat</td></tr>
        <tr><td>Secteur, effectif et, si vous l’indiquez, SIRET de l’entreprise</td><td>Adapter votre parcours et vos documents</td><td>Exécution du contrat</td></tr>
        <tr><td>Diagnostic, priorités, actions, responsables, coûts, gains, mesures et documents</td><td>Fournir votre espace RSE</td><td>Exécution du contrat</td></tr>
        <tr><td>Preuves que vous déposez</td><td>Les conserver et les relier à vos actions</td><td>Exécution du contrat</td></tr>
        <tr><td>Données techniques de connexion</td><td>Protéger le service</td><td>Intérêt légitime de sécurité</td></tr>
      </tbody>
    </table></div>
    <p>Si vous ajoutez des données concernant vos salariés, clients ou fournisseurs, votre entreprise en reste responsable. Nous les traitons pour son compte. Déposez uniquement ce qui est nécessaire.</p>

    <h2>Qui peut y accéder</h2>
    <p>Les diagnostics, actions, documents et preuves sont réservés aux membres de votre entreprise. L’administrateur technique du service peut y accéder pour la maintenance ou à votre demande. Le logo de votre entreprise fait exception : toute personne qui connaît son adresse web peut l’afficher.</p>
    <p>Nous ne vendons pas vos données. Nos prestataires sont :</p>
    <ul>
      <li>Hostinger, pour l’hébergement du site et du serveur de données, situé dans le pays suivant : <LegalValue value={legal.serverLocation} />.</li>
      <li>Le service d’envoi des e-mails de compte : <LegalValue value={legal.emailProvider} />.</li>
      <li>YouTube (Google), si vous consultez les vidéos de sensibilisation. YouTube reçoit alors votre adresse IP et peut déposer ses propres cookies pendant la lecture.</li>
    </ul>

    <h2>Durée de conservation</h2>
    <p>Les données de votre espace sont conservées tant que votre compte est actif, puis pendant la durée suivante : <LegalValue value={legal.retention} />. Vous pouvez demander leur suppression plus tôt.</p>

    <h2>Cookies et stockage local</h2>
    <p>Le site utilise les cookies nécessaires à votre connexion. Il garde aussi dans votre navigateur le résultat du diagnostic gratuit, vos brouillons d’Atelier, vos préférences de document et, si vous le demandez, la fiche entreprise du générateur. Le site n’utilise ni publicité ni outil de mesure d’audience.</p>

    <h2>Vos droits</h2>
    <p>Vous pouvez demander l’accès à vos données, leur rectification, leur suppression, leur portabilité ou la limitation de leur utilisation. Vous pouvez aussi vous opposer aux traitements fondés sur l’intérêt légitime. Écrivez à : {legal.email ? <a href={`mailto:${legal.email}`}>{legal.email}</a> : <LegalValue value={null} />}.</p>
    <p>Si la réponse ne vous convient pas, vous pouvez saisir la <a href="https://www.cnil.fr/fr/plaintes">CNIL</a>.</p>
    <p>Dernière mise à jour : 29 décembre 2026.</p>
  </main>;
}
