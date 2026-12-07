'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Check, ClipboardList, FileText, RotateCcw } from 'lucide-react';
import styles from './DemoWorkspace.module.css';

const priorities = [
  { id: 'energy', title: 'Suivre les consommations d’électricité', why: 'L’atelier dispose de factures, mais ne suit pas l’évolution de sa consommation.', action: 'Reporter trois mois de consommation dans un tableau.', owner: 'Responsable atelier', proof: 'Tableau daté des relevés mensuels (exemple fictif)', model: 'Tableau de bord RSE' },
  { id: 'suppliers', title: 'Mieux connaître les pratiques des fournisseurs', why: 'Les critères d’achat sont définis, mais les réponses RSE des fournisseurs ne sont pas centralisées.', action: 'Envoyer un questionnaire court aux trois fournisseurs principaux.', owner: 'Responsable achats', proof: 'Questionnaires retournés et synthèse des réponses (exemple fictif)', model: 'Questionnaire fournisseurs' },
  { id: 'safety', title: 'Suivre les actions de prévention', why: 'Les incidents sont signalés, mais les mesures décidées ne sont pas systématiquement suivies.', action: 'Associer un responsable et une échéance à chaque mesure de prévention.', owner: 'Référent sécurité', proof: 'Plan de prévention mis à jour et daté (exemple fictif)', model: 'Plan d’action RSE' },
] as const;
type Priority = typeof priorities[number];
type Activity = { done: boolean; proof: boolean };
type Progress = Partial<Record<Priority['id'], Activity>>;
const empty: Activity = { done: false, proof: false };

export default function DemoWorkspace() {
  const [progress, setProgress] = useState<Progress>({});
  const [selected, setSelected] = useState<Priority['id']>('energy');
  const current = priorities.find(p => p.id === selected) ?? priorities[0];
  const status = progress[selected] ?? empty;
  const done = priorities.filter(p => progress[p.id]?.done).length;
  const documented = priorities.filter(p => progress[p.id]?.proof).length;
  const next = priorities.find(p => !progress[p.id]?.done) ?? priorities.find(p => !progress[p.id]?.proof);
  function update(field: keyof Activity) {
    setProgress(old => ({ ...old, [selected]: { ...(old[selected] ?? empty), [field]: !old[selected]?.[field] } }));
  }

  return <main className={styles.main}>
    <section className={styles.hero} aria-labelledby="demo-title">
      <p className={styles.kicker}>Démo sans compte · Données fictives</p>
      <h1 id="demo-title">Du diagnostic RSE aux preuves à présenter à un client</h1>
      <p>Essayez le tableau de bord d’une PME industrielle fictive. Choisissez une priorité, terminez une action et vérifiez ce qui change dans la synthèse.</p>
      <p className={styles.disclaimer}>Aucun accès aux espaces privés. Rien n’est envoyé ni enregistré : l’exercice repart de zéro si vous quittez cette page.</p>
    </section>

    <section className={styles.next} aria-labelledby="demo-next">
      <div>
        <h2 id="demo-next">Votre prochaine étape</h2>
        <p>{next ? (progress[next.id]?.done ? `Ajouter une preuve : ${next.title}.` : next.action) : 'Les actions de l’exemple sont réalisées et documentées. Votre synthèse est prête à relire.'}</p>
      </div>
      {next ? <button type="button" className={styles.secondary} onClick={() => { setSelected(next.id); document.getElementById('demo-action')?.focus(); }}>Ouvrir l’action <ArrowRight size={16} aria-hidden="true" /></button> : <a className={styles.secondary} href="#demo-summary">Lire la synthèse <ArrowRight size={16} aria-hidden="true" /></a>}
    </section>

    <div className={styles.work}>
      <section className={styles.panel} aria-labelledby="demo-priorities">
        <h2 id="demo-priorities"><ClipboardList size={21} aria-hidden="true" /> Les trois priorités</h2>
        <div className={styles.choices}>{priorities.map((p, index) => <button key={p.id} type="button" aria-pressed={selected === p.id} className={styles.choice} onClick={() => setSelected(p.id)}>
          <span aria-hidden="true">{index + 1}</span><strong>{p.title}</strong>
        </button>)}</div>
      </section>

      <section className={styles.panel} aria-labelledby="demo-action">
        <h2 id="demo-action" tabIndex={-1}>{current.title}</h2>
        <p>{current.why}</p>
        <dl className={styles.details}>
          <div><dt>Action</dt><dd>{current.action}</dd></div>
          <div><dt>Responsable</dt><dd>{current.owner}</dd></div>
          <div><dt>Modèle de document utile</dt><dd>{current.model}</dd></div>
          <div><dt>Preuve à conserver</dt><dd>{current.proof}</dd></div>
        </dl>
        <div className={styles.buttons}>
          <button type="button" aria-pressed={status.done} className={styles.primary} onClick={() => update('done')}><Check size={17} aria-hidden="true" /> Action terminée</button>
          <button type="button" aria-pressed={status.proof} className={styles.secondary} onClick={() => update('proof')}>Joindre la preuve fictive</button>
        </div>
        <p className={styles.hint}>{status.done ? 'Action terminée' : 'Action à faire'} · {status.proof ? 'Preuve fictive jointe' : 'Aucune preuve jointe'}</p>
      </section>
    </div>

    <section id="demo-summary" className={styles.panel} aria-labelledby="demo-summary-title">
      <h2 id="demo-summary-title"><FileText size={21} aria-hidden="true" /> Ce que votre synthèse peut montrer</h2>
      <p role="status" className={styles.summary}>{done}/3 actions terminées · {documented}/3 priorités documentées</p>
      <ul className={styles.summaryList}>
        {priorities.map(p => <li key={p.id}><strong>{p.title}</strong><span>{progress[p.id]?.done ? 'Terminée' : 'À faire'} · {progress[p.id]?.proof ? 'Preuve jointe' : 'Pas de preuve jointe'}</span></li>)}
      </ul>
      <p className={styles.hint}>Terminer une action ne suffit pas à la documenter. Cette synthèse aide à préparer une réponse, sans attester d’une conformité.</p>
    </section>

    <div className={styles.buttons}>
      <Link className={styles.primary} href="/evaluation-rse/">Évaluer ma propre entreprise <ArrowRight size={17} aria-hidden="true" /></Link>
      <Link className={styles.secondary} href="/connexion/">Retrouver mon espace privé</Link>
      <button type="button" className={styles.reset} onClick={() => { setProgress({}); setSelected('energy'); }}><RotateCcw size={16} aria-hidden="true" /> Réinitialiser la démo</button>
    </div>
  </main>;
}
