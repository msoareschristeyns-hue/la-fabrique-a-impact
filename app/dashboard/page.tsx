'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, ClipboardCheck, LockKeyhole } from 'lucide-react';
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
    <div className={styles.overviewGrid}>
      <section className={styles.overviewCard} aria-labelledby="dashboard-progress">
        <h2 id="dashboard-progress">Où en êtes-vous ?</h2>
        <p className={styles.overviewCount}>
          {failed ? 'Avancement indisponible'
            : position ? `${position.completed} sur ${position.total} étapes validées` : 'Chargement de l’avancement…'}
        </p>
        {position && <progress aria-label="Étapes validées" value={position.completed} max={position.total}/>}
        <p>{!ready ? 'Votre diagnostic identifie les trois priorités qui serviront à construire votre plan d’action.'
          : !position ? 'Vous pouvez consulter votre démarche.'
          : position.current ? `Étape ${position.current.id} à traiter · ${position.current.title}`
          : 'Les huit étapes sont validées. Téléchargez votre stratégie RSE et continuez à suivre vos actions.'}</p>
        {ready && <Link className={styles.primary} href={position && !position.current ? '/report/' : '/demarche/'}>
          {position && !position.current ? 'Voir ma stratégie RSE' : 'Reprendre ma démarche'}<ArrowRight aria-hidden="true"/>
        </Link>}
      </section>

      <section className={styles.overviewCard} aria-labelledby="dashboard-diagnostic">
        <h2 id="dashboard-diagnostic"><ClipboardCheck aria-hidden="true"/> Mon diagnostic</h2>
        {ready && cycle.diagnostic ? <>
          <p className={styles.overviewCount}>{cycle.diagnostic.score}/100</p>
          <p>Votre maturité RSE et vos trois priorités sont disponibles.</p>
          <Link className={styles.overviewLink} href="/diagnostic/">Voir mes résultats et priorités<ArrowRight aria-hidden="true"/></Link>
        </> : <>
          <p>Répondez à 18 questions pour obtenir votre score et les actions proposées pour vos trois priorités.</p>
          <Link className={styles.primary} href={cycle.diagnostic ? '/diagnostic/?nouveau=1' : '/diagnostic/'}>Lancer mon diagnostic<ArrowRight aria-hidden="true"/></Link>
        </>}
      </section>
    </div>

    {position && <section className={styles.section} aria-labelledby="dashboard-steps">
      <div className="sectionTitle"><h2 id="dashboard-steps">Le parcours en huit étapes</h2></div>
      <ol className={styles.overviewSteps}>
        {programSteps.map(step => {
          const done = step.id <= position.completed;
          const current = ready && step === position.current;
          return <li key={step.id} aria-current={current ? 'step' : undefined}>
            <span className={styles.overviewBadge} aria-hidden="true">{done ? <Check/> : current ? step.id : <LockKeyhole/>}</span>
            <div><b>{step.title}</b><small>{done ? 'Validée' : current ? 'À traiter' : 'Verrouillée'}</small></div>
          </li>;
        })}
      </ol>
    </section>}

    {ready && <section className={styles.overviewCard} aria-labelledby="dashboard-plan">
      <h2 id="dashboard-plan">Mon plan d’action</h2>
      <p>{cycle.actions.length
        ? `${cycle.completedActions} action${cycle.completedActions > 1 ? 's' : ''} terminée${cycle.completedActions > 1 ? 's' : ''} sur ${cycle.actions.length} liée${cycle.actions.length > 1 ? 's' : ''} aux priorités du diagnostic.`
        : 'Choisissez vos premières actions dans les résultats du diagnostic.'}</p>
      <Link className={styles.overviewLink} href="/actions/">Consulter le plan d’action de ma démarche<ArrowRight aria-hidden="true"/></Link>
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
