'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Archive, ArrowRight, Download, Printer } from 'lucide-react';
import { refreshJourney, useActiveRseCycle } from '../../components/useActiveRseCycle';
import type { ActiveRseCycle } from '../../lib/activeRseCycle';
import { loadRseStrategy } from '../../lib/loadRseStrategy';
import { saveProgressPoint } from '../../lib/progressPoint';
import type { RseStrategy, StrategyBlock } from '../../lib/rseStrategy';
import { downloadStrategy } from './strategyDownload';
import styles from './strategy.module.css';

function Block({ block }: { block: StrategyBlock }) {
  if (block.kind === 'heading') return <h3>{block.href ? <Link href={block.href}>{block.text}</Link> : block.text}</h3>;
  if (block.kind === 'text') return <p>{block.text}</p>;
  const [headers, ...rows] = block.rows;
  return <div className={styles.tableWrap}>
    <table>
      <thead><tr>{headers.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, column) => <td key={column}>{cell}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

function StrategyReport({ cycle }: { cycle: ActiveRseCycle }) {
  const [strategy, setStrategy] = useState<RseStrategy>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<'word' | 'archive' | 'print'>();
  const [feedback, setFeedback] = useState('');
  const [downloadFailed, setDownloadFailed] = useState(false);

  useEffect(() => {
    let active = true;
    loadRseStrategy(cycle)
      .then(result => { if (active) setStrategy(result); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [cycle]);

  if (failed) return <div className="modulePage">
    <h1>Votre synthèse RSE</h1>
    <p role="alert">La synthèse n’a pas pu être préparée. Rechargez la page pour réessayer.</p>
    <button className="button" type="button" onClick={() => window.location.reload()}>Réessayer</button>
  </div>;
  if (!strategy) return <p role="status">Préparation de votre synthèse RSE…</p>;

  async function exportFile(value: RseStrategy, mode: 'word' | 'archive') {
    setBusy(mode);
    setFeedback('');
    setDownloadFailed(false);
    try {
      await downloadStrategy(value, cycle.companyId, mode === 'archive');
      setFeedback('Le téléchargement a été lancé.');
    } catch (reason) {
      setDownloadFailed(true);
      setFeedback(reason instanceof Error && mode === 'archive'
        ? `${reason.message} Vous pouvez télécharger la stratégie Word séparément.`
        : 'Le téléchargement a échoué. Réessayez.');
    } finally {
      setBusy(undefined);
    }
  }

  async function print() {
    setBusy('print');
    setFeedback('');
    setDownloadFailed(false);
    let saved = false;
    const last = cycle.lastSnapshotAt;
    if (cycle.diagnostic && !(last && new Date(last).toDateString() === new Date().toDateString())) {
      try {
        await saveProgressPoint({ ...cycle, diagnostic: cycle.diagnostic });
        saved = true;
      } catch {
        setFeedback('Le point de suivi n’a pas pu être enregistré.');
      }
    }
    setBusy(undefined);
    window.print();
    if (saved) refreshJourney();
  }

  return <div className={`modulePage reportModule ${styles.page}`}>
    <div className={`reportToolbar ${styles.toolbar}`}>
      <div>
        <h1>{strategy.complete ? 'Votre stratégie RSE est prête' : 'Votre synthèse RSE se construit'}</h1>
        <p>{strategy.complete
          ? 'Téléchargez la stratégie Word ou imprimez cette synthèse pour l’enregistrer en PDF.'
          : 'Après la validation des huit étapes, vous pourrez télécharger la stratégie RSE et ses annexes.'}</p>
        {!strategy.complete && <Link className={styles.resume} href={cycle.diagnostic ? '/demarche/' : '/diagnostic/'}>
          {cycle.diagnostic ? 'Reprendre ma démarche' : 'Lancer mon diagnostic'} <ArrowRight aria-hidden="true"/>
        </Link>}
      </div>
      <div className={styles.buttons}>
        {strategy.complete && <button className="button" type="button" disabled={!!busy} onClick={() => exportFile(strategy, 'word')}>
          <Download aria-hidden="true"/> {busy === 'word' ? 'Préparation du Word…' : 'Télécharger la stratégie Word'}
        </button>}
        {strategy.complete && strategy.attachments.length > 0 && <button className={styles.secondary} type="button" disabled={!!busy} onClick={() => exportFile(strategy, 'archive')}>
          <Archive aria-hidden="true"/> {busy === 'archive' ? 'Récupération des annexes…' : 'Télécharger le dossier avec les fichiers (ZIP)'}
        </button>}
        {cycle.diagnostic && <button className={styles.secondary} type="button" disabled={!!busy} onClick={print}>
          <Printer aria-hidden="true"/> Imprimer / enregistrer en PDF
        </button>}
      </div>
    </div>
    {feedback && <p className="reportToolbar" role={downloadFailed ? 'alert' : 'status'}>{feedback}</p>}
    <article className={`rseReport ${styles.report}`}>
      <header className={styles.hero}>
        <p>{strategy.company} · {strategy.date}</p>
        <h2>{strategy.title}</h2>
        {(strategy.sector || strategy.size) && <p>{[strategy.sector, strategy.size ? `${strategy.size} salarié(s)` : ''].filter(Boolean).join(' · ')}</p>}
        <dl className={styles.metrics}>
          <div><dt>Étapes validées</dt><dd>{strategy.completedSteps}/{strategy.totalSteps}</dd></div>
          <div><dt>Score du diagnostic</dt><dd>{strategy.score == null ? '—' : `${strategy.score}/100`}</dd></div>
          <div><dt>Actions terminées</dt><dd>{strategy.completedActions}/{strategy.totalActions}</dd></div>
        </dl>
      </header>
      <nav className={`reportToolbar ${styles.contents}`} aria-label="Sommaire de la stratégie">
        {strategy.sections.map(section => <a key={section.id} href={`#strategie-${section.id}`}>{section.title}</a>)}
      </nav>
      {strategy.sections.map(section => <section key={section.id} className={styles.section} aria-labelledby={`strategie-${section.id}`}>
        <h2 id={`strategie-${section.id}`}>{section.title}</h2>
        {section.blocks.map((block, index) => <Block key={index} block={block}/>)}
      </section>)}
    </article>
  </div>;
}

export default function ReportPage() {
  const state = useActiveRseCycle();
  if (state.status === 'loading') return <p role="status">Préparation de votre synthèse RSE…</p>;
  if (state.status === 'error') return <div className="modulePage">
    <h1>Votre synthèse RSE</h1><p role="alert">{state.message}</p><Link href="/dashboard/">Retour à l’accueil</Link>
  </div>;
  return <StrategyReport key={state.cycle.companyId} cycle={state.cycle}/>;
}
