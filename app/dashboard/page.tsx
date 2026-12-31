'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, ClipboardCheck, LockKeyhole, Target } from 'lucide-react';
import { useActiveRseCycle } from '../../components/useActiveRseCycle';
import type { ActiveRseCycle } from '../../lib/activeRseCycle';
import { programSteps, type ProgramProgress } from '../../lib/program';
import { hasProgramDiagnostic, programPosition } from '../../lib/rseProgramFlow';
import { readProgramProgress } from '../../lib/rseProgramProgress';
import styles from './dashboard.module.css';

function Overview({ cycle }: { cycle: ActiveRseCycle }) {
  const [progress, setProgress] = useState<ProgramProgress | null>(null);
  const [failed, setFailed] = useState(false);
  const ready = hasProgramDiagnostic(cycle.diagnostic, cycle.priorities);
  const position = progress ? programPosition(progress) : null;

  useEffect(() => {
    let active = true;
    readProgramProgress(cycle.companyId).then(result => { if (active) setProgress(result); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [cycle.companyId]);

  return <div className="modulePage">
    <h1 className={styles.heading}>Votre démarche RSE</h1>
    <section className={styles.hero} aria-labelledby="dashboard-progress">
      <div>
        <h2 id="dashboard-progress">Où en êtes-vous ?</h2>
        <p className={styles.heroCount}>
          {failed ? 'Avancement indisponible'
            : position ? <><strong>{position.completed}</strong> sur {position.total} étapes validées</> : 'Chargement de l’avancement…'}
        </p>
        <p className={styles.heroNext}>{!ready ? 'Votre diagnostic identifie les trois priorités qui serviront à construire votre plan d’action.'
          : !position ? 'Vous pouvez consulter votre démarche.'
          : position.current ? <>Étape {position.current.id} à traiter <b>{position.current.title}</b></>
          : 'Les huit étapes sont validées. Téléchargez votre stratégie RSE et continuez à suivre vos actions.'}</p>
        {ready ? <Link className={styles.primary} href={position && !position.current ? '/report/' : '/demarche/'}>
          {position && !position.current ? 'Voir ma stratégie RSE' : 'Reprendre ma démarche'}<ArrowRight aria-hidden="true"/>
        </Link> : <Link className={styles.primary} href={cycle.diagnostic ? '/diagnostic/?nouveau=1' : '/diagnostic/'}>Lancer mon diagnostic<ArrowRight aria-hidden="true"/></Link>}
      </div>
      {position && <ol className={styles.climb} aria-hidden="true">
        {programSteps.map(step => {
          const done = step.id <= position.completed;
          return <li key={step.id} className={done ? styles.climbDone : ready && step === position.current ? styles.climbCurrent : undefined}>{done ? <Check/> : step.id}</li>;
        })}
      </ol>}
    </section>

    <div className={styles.overviewGrid}>
      <section className={styles.overviewCard} aria-labelledby="dashboard-diagnostic">
        <h2 id="dashboard-diagnostic"><ClipboardCheck aria-hidden="true"/> Mon diagnostic</h2>
        {ready && cycle.diagnostic ? <>
          <div className={styles.figure}>
            <strong>{cycle.diagnostic.score}<small>/100</small></strong>
            <div className={styles.track} aria-hidden="true"><i style={{ width: `${cycle.diagnostic.score}%` }}/></div>
          </div>
          <p>Votre maturité RSE et vos trois priorités sont disponibles.</p>
          <Link className={styles.overviewLink} href="/diagnostic/">Voir mes résultats et priorités<ArrowRight aria-hidden="true"/></Link>
        </> : <p>Répondez à 18 questions pour obtenir votre score et les actions proposées pour vos trois priorités.</p>}
      </section>

      <section className={styles.overviewCard} aria-labelledby="dashboard-plan">
        <h2 id="dashboard-plan"><Target aria-hidden="true"/> Mon plan d’action</h2>
        {ready ? <>
          {cycle.actions.length > 0 && <div className={styles.figure}>
            <strong>{cycle.completedActions}<small>/{cycle.actions.length}</small></strong>
            <div className={`${styles.track} ${styles.trackDone}`} aria-hidden="true"><i style={{ width: `${cycle.completedActions / cycle.actions.length * 100}%` }}/></div>
          </div>}
          <p>{cycle.actions.length
            ? cycle.completedActions === 0 ? 'Aucune action terminée pour le moment : commencez par la plus simple.'
              : cycle.completedActions === 1 ? 'Une action terminée. Continuez avec la suivante.'
              : `${cycle.completedActions} actions terminées sur ${cycle.actions.length}, liées aux priorités du diagnostic.`
            : 'Choisissez vos premières actions dans les résultats du diagnostic.'}</p>
          <Link className={styles.overviewLink} href="/actions/">Consulter mon plan d’action<ArrowRight aria-hidden="true"/></Link>
        </> : <p>Il sera construit à partir des trois priorités de votre diagnostic.</p>}
      </section>
    </div>

    {position && <section className={styles.section} aria-labelledby="dashboard-steps">
      <div className="sectionTitle"><h2 id="dashboard-steps">Le parcours en huit étapes</h2></div>
      <ol className={styles.overviewSteps}>
        {programSteps.map(step => {
          const done = step.id <= position.completed;
          const current = ready && step === position.current;
          const content = <>
            <span className={styles.overviewBadge} aria-hidden="true">{done ? <Check/> : current ? step.id : <LockKeyhole/>}</span>
            <span><b>{step.title}</b><small>{done ? 'Validée' : current ? 'À traiter' : 'Verrouillée'}</small></span>
          </>;
          return <li key={step.id} aria-current={current ? 'step' : undefined} className={done ? styles.stepDone : current ? undefined : styles.stepLocked}>
            {current ? <Link href="/demarche/">{content}</Link> : <div>{content}</div>}
          </li>;
        })}
      </ol>
    </section>}
  </div>;
}

export default function Dashboard() {
  const state = useActiveRseCycle();
  if (state.status === 'loading') return <p role="status">Chargement de votre tableau de bord…</p>;
  if (state.status === 'error') return <div className="modulePage">
    <h1>Votre démarche RSE</h1>
    <p role="alert">{state.message}</p>
    <button className="button" type="button" onClick={() => window.location.reload()}>Réessayer</button>
  </div>;
  return <Overview key={state.cycle.companyId} cycle={state.cycle}/>;
}
