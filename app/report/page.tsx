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
    <h1>Votre synth�se RSE</h1>
    <p role="alert">La synth�se n'a pas pu �tre pr�par�e. Rechargez la page pour r�essayer.</p>
    <button className="button" type="button" onClick={() => window.location.reload()}>R�essayer</button>
  </div>;
  if (!strategy) return <p role="status">Pr�paration de votre synth�se RSE.</p>;

  async function exportFile(value: RseStrategy, mode: 'word' | 'archive') {
    setBusy(mode);
    setFeedback('');
    setDownloadFailed(false);
    try {
      await downloadStrategy(value, cycle.companyId, mode === 'archive');
      setFeedback('Le t�l�chargement a �t� lanc�.');
    } catch (reason) {
      setDownloadFailed(true);
      setFeedback(reason instanceof Error && mode === 'archive'
        ? `${reason.message} Vous pouvez t�l�charger la strat�gie Word s�par�ment.`
        : 'Le t�l�chargement a �chou�. R�essayez.');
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
        setFeedback('Le point de suivi n'a pas pu �tre enregistr�.');
      }
    }
    setBusy(undefined);
    window.print();
    if (saved) refreshJourney();
  }

  return <div className={`modulePage reportModule ${styles.page}`}>
    <div className={`reportToolbar ${styles.toolbar}`}>
      <div>
        <h1>{strategy.complete ? 'Votre strat�gie RSE est pr�te' : 'Votre synth�se RSE se construit'}</h1>
        <p>{strategy.complete
          ? 'T�l�chargez la strat�gie Word ou imprimez cette synth�se pour l'enregistrer en PDF.'
          : 'Apr�s la validation des huit �tapes, vous pourrez t�l�charger la strat�gie RSE et ses annexes.'}</p>
        {!strategy.complete && <Link className={styles.resume} href={cycle.diagnostic ? '/demarche/' : '/diagnostic/'}>
          {cycle.diagnostic ? 'Reprendre ma d�marche' : 'Lancer mon diagnostic'} <ArrowRight aria-hidden="true"/>
        </Link>}
      </div>
      <div className={styles.buttons}>
        {strategy.complete && <button className="button" type="button" disabled={!!busy} onClick={() => exportFile(strategy, 'word')}>
          <Download aria-hidden="true"/> {busy === 'word' ? 'Pr�paration du Word.' : 'T�l�charger la strat�gie Word'}
        </button>}
        {strategy.complete && strategy.attachments.length > 0 && <button className={styles.secondary} type="button" disabled={!!busy} onClick={() => exportFile(strategy, 'archive')}>
          <Archive aria-hidden="true"/> {busy === 'archive' ? 'R�cup�ration des annexes.' : 'T�l�charger le dossier avec les fichiers (ZIP)'}
        </button>}
        {cycle.diagnostic && <button className={styles.secondary} type="button" disabled={!!busy} onClick={print}>
          <Printer aria-hidden="true"/> Imprimer / enregistrer en PDF
        </button>}
      </div>
    </div>
    {feedback && <p className="reportToolbar" role={downloadFailed ? 'alert' : 'status'}>{feedback}</p>}
    <article className={`rseReport ${styles.report}`}>
      <header className={styles.hero}>
        <p>{strategy.company} � {strategy.date}</p>
        <h2>{strategy.title}</h2>
        {(strategy.sector || strategy.size) && <p>{[strategy.sector, strategy.size ? `${strategy.size} salari�(s)` : ''].filter(Boolean).join(' � ')}</p>}
        <dl className={styles.metrics}>
          <div><dt>�tapes valid�es</dt><dd>{strategy.completedSteps}/{strategy.totalSteps}</dd></div>
          <div><dt>Score du diagnostic</dt><dd>{strategy.score == null ? '-' : `${strategy.score}/100`}</dd></div>
          <div><dt>Actions termin�es</dt><dd>{strategy.completedActions}/{strategy.totalActions}</dd></div>
        </dl>
      </header>
      <nav className={`reportToolbar ${styles.contents}`} aria-label="Sommaire de la strat�gie">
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
  if (state.status === 'loading') return <p role="status">Pr�paration de votre synth�se RSE.</p>;
  if (state.status === 'error') return <div className="modulePage">
    <h1>Votre synth�se RSE</h1><p role="alert">{state.message}</p><Link href="/dashboard/">Retour � l'accueil</Link>
  </div>;
  return <StrategyReport key={state.cycle.companyId} cycle={state.cycle}/>;
}
