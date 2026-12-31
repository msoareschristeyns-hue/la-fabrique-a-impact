import LegalLinks from '../components/LegalLinks';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import PublicRsePriorities from '../components/PublicRsePriorities';
import { getPublicRseEvaluation } from '../lib/publicRseEvaluation';
import styles from './home.module.css';

const journey = [
  ['Votre entreprise', 'Indiquer votre secteur et votre effectif.'],
  ['Votre diagnostic', 'Situer votre maturité en quelques questions.'],
  ['Vos priorités', 'Choisir une première action pour trois sujets.'],
  ['Agir et prouver', 'Avancer action par action et garder les preuves.'],
  ['Valoriser', 'Partager une synthèse et répondre à vos clients.'],
];

const example = getPublicRseEvaluation([1, 1, 3, 1, 0, 2, 2, 3, 0, 3, 1, 1]);

export default function Home() {
  return (
    <main>
      <section className={`${styles.hero} container`}>
        <div className={styles.heroCopy}>
          <p className="publicEyebrow">La RSE pour les TPE et PME</p>
          <h1 className={styles.title}>Identifiez les trois priorités RSE de votre PME</h1>
          <p className={styles.lead}>
            Évaluez vos pratiques en 12 questions. Vous obtenez un score de maturité et trois pistes d’action pour
            démarrer. La plateforme vous aide ensuite à construire et à suivre votre plan d’action.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/evaluation-rse/">
              Faire mon diagnostic gratuit <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <a className={styles.secondary} href="#exemple">Voir un exemple de résultat</a>
          </div>
          <p className={styles.detail}>5 à 10 minutes · Résultat immédiat après saisie de vos coordonnées professionnelles</p>
        </div>

        <section id="methode" className={styles.journeyCard} aria-labelledby="methode-titre">
          <h2 id="methode-titre">Votre parcours RSE</h2>
          <ol className={styles.steps} role="list">
            {journey.map(([title, description]) => (
              <li key={title}>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </section>

      <section id="apropos" className={styles.aboutSection} data-public-reveal>
        <div className={`${styles.twoColumns} container`}>
          <div>
            <h2>Structurez votre démarche RSE à l’échelle de votre PME</h2>
            <p>
              Quand un client vous adresse un questionnaire RSE, quelles pratiques pouvez-vous déjà documenter
              et que faut-il mettre en place en priorité ? La Fabrique à Impact vous aide à répondre à ces deux questions.
            </p>
          </div>
          <ul className={styles.benefits}>
            <li><CheckCircle2 aria-hidden="true" /> Repérer les sujets sur lesquels agir en premier.</li>
            <li><CheckCircle2 aria-hidden="true" /> Donner à l’équipe des actions dont elle peut suivre l’avancement.</li>
            <li><CheckCircle2 aria-hidden="true" /> Rassembler les éléments qui montrent ce que vous avez réalisé.</li>
          </ul>
        </div>
      </section>

      <section id="exemple" className={`${styles.exampleSection} container`} data-public-reveal aria-labelledby="exemple-titre">
        <div className={styles.twoColumns}>
          <div>
            <p className="publicEyebrow">Exemple fictif</p>
            <h2 id="exemple-titre">Ce que vous obtenez après le diagnostic</h2>
            <p>
              Dans cette PME industrielle, l’équipe mène déjà des actions de prévention. Les pratiques d’achat et le
              suivi des consommations sont moins structurés. Le diagnostic propose des premières actions à partir de ses réponses.
            </p>
            <Link className={styles.exampleLink} href="/evaluation-rse/">
              Évaluer mon entreprise <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.exampleCard}>
            <div className={styles.exampleScore}>
              <strong>{example.score}<span>/100</span></strong>
              <div>
                <span>Maturité RSE</span>
                <b>{example.maturity.title}</b>
              </div>
            </div>
            <strong>Les trois priorités proposées</strong>
            <PublicRsePriorities priorities={example.priorities} />
          </div>
        </div>
      </section>

      <section id="solution" className="section soft" data-public-reveal>
        <div className={`container ${styles.twoColumns}`}>
          <div>
            <h2>Suivez vos actions. Retrouvez les preuves quand un client les demande.</h2>
            <p>
              Dans votre espace d’entreprise, vous pouvez organiser vos priorités, suivre les actions et conserver
              les documents qui attestent de leur réalisation.
            </p>
            <Link className={styles.exampleLink} href="/demo/">Essayer l’espace en démo, sans mot de passe <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className={styles.exampleCard}>
            <h3>Exemple de suivi dans la plateforme</h3>
            <dl className={styles.followUp}>
              <div><dt>Action</dt><dd>Relever les consommations électriques</dd></div>
              <div><dt>Responsable</dt><dd>Responsable atelier</dd></div>
              <div><dt>Preuve à conserver</dt><dd>Tableau des relevés et factures d’électricité</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section className="cta" data-public-reveal>
        <div className="container narrow">
          <h2>Quelles sont les trois priorités RSE de votre entreprise ?</h2>
          <Link className="button light" href="/evaluation-rse/">
            Faire mon diagnostic gratuit <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <footer className="footer container">
        <Link href="/" className="brand logoBrand">
          <img className="officialLogo" src="/logo-la-fabrique-impact.svg?v=2" alt="La Fabrique à Impact" />
        </Link>
        <span>© 2026 La Fabrique à Impact</span>
        <LegalLinks />
      </footer>
    </main>
  );
}
