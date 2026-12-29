'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, FileText } from 'lucide-react';
import InactivityNotice from '../../components/InactivityNotice';
import { useActiveRseCycle } from '../../components/useActiveRseCycle';
import { rsePillars, type ActiveRseCycle } from '../../lib/activeRseCycle';
import { actionCatalog } from '../../lib/actionPlan';
import { journeySteps, journeyView } from '../../lib/journey';
import { supabase } from '../../lib/supabase';
import styles from './dashboard.module.css';

type DocumentSummary = { total: number; available: number; validation: number; dueSoon: number };

function maturityLabel(score: number) {
  return score < 34 ? 'À structurer' : score < 67 ? 'En progression' : 'Solide';
}

function useDocumentSummary(companyId: string) {
  const [summary, setSummary] = useState<DocumentSummary | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    async function load() {
      const { data, error } = await supabase.from('template_workspaces').select('values,status')
        .eq('company_id', companyId).like('resource_slug', 'catalog-%');
      if (error) throw error;

      const horizon = new Date();
      horizon.setHours(0, 0, 0, 0);
      horizon.setDate(horizon.getDate() + 14);
      const documents = (data ?? []).map(workspace => {
        const savedStatus = workspace.values?.__plan_status;
        const available = savedStatus === 'Disponible' || (!savedStatus && workspace.status === 'completed');
        const deadline = workspace.values?.__plan_deadline;
        return {
          available,
          needsValidation: savedStatus === 'À valider',
          dueSoon: !available && typeof deadline === 'string' && new Date(`${deadline}T00:00:00`) <= horizon,
        };
      });
      if (current) setSummary({
        total: documents.length,
        available: documents.filter(document => document.available).length,
        validation: documents.filter(document => document.needsValidation).length,
        dueSoon: documents.filter(document => document.dueSoon).length,
      });
    }
    load().catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [companyId]);

  return { summary, failed };
}

function CurrentStep({ cycle }: { cycle: ActiveRseCycle }) {
  const { done, doneCount, current, next } = journeyView(cycle);
  const help = current && cycle.learning.find(item => item.journey_step === current.id);
  return <section className={styles.week} aria-labelledby="current-step">
    <div>
      <span className={styles.stepLabel}>{current ? `Étape ${current.id} sur 5 · ${current.title}` : 'Parcours terminé · Votre plan continue'}</span>
      <h2 id="current-step">{next.title}</h2>
      <p>{next.detail}</p>
      {next.proof && <p className={styles.expected}><FileText aria-hidden="true"/> Preuve à garder : {next.proof}</p>}
      <Link className={styles.primary} href={next.href}>{next.label}<ArrowRight aria-hidden="true"/></Link>
      {help && <p className={styles.help}>Pour vous aider : <Link href="/learning/">{help.title}</Link></p>}
    </div>
    <ol className={styles.steps} aria-label={`Votre parcours : ${doneCount} étape${doneCount > 1 ? 's' : ''} sur 5 terminée${doneCount > 1 ? 's' : ''}`}>
      {journeySteps.map((step, index) => <li key={step.id} aria-current={step === current ? 'step' : undefined} className={done[index] ? styles.stepDone : undefined}>
        <span aria-hidden="true">{done[index] ? <Check/> : step.id}</span>
        <div><b>{step.title}{done[index] && <em> · Terminé</em>}</b><small>{step.description}</small></div>
      </li>)}
    </ol>
  </section>;
}

function CycleDashboard({ cycle }: { cycle: ActiveRseCycle & { diagnostic: NonNullable<ActiveRseCycle['diagnostic']> } }) {
  const scoreDetails = useRef<HTMLDetailsElement>(null);
  const { diagnostic, priorities, actions, proofs, nextAction, completedActions } = cycle;
  const { summary: documents, failed: documentError } = useDocumentSummary(cycle.companyId);
  const priority = priorities.find(item => item.id === nextAction?.priority_id);
  const actionPercentage = completedActions / actions.length * 100;
  const proofPercentage = cycle.coveredPillars.length / rsePillars.length * 100;
  const components = [
    { title: 'Maturité du diagnostic', value: diagnostic.score, weight: 60 },
    { title: 'Actions terminées', value: actionPercentage, weight: 25 },
    { title: 'Piliers documentés', value: proofPercentage, weight: 15 },
  ];
  const score = Math.round(components.reduce((sum, item) => sum + item.value * item.weight / 100, 0));
  const formatPoints = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });

  return <>
    <section className={styles.section} aria-labelledby="cycle-priorities">
      <div className="sectionTitle">
        <h2 id="cycle-priorities">Vos 3 priorités du cycle</h2>
        <Link href="/priorities/">Voir le détail <ArrowUpRight size={14} aria-hidden="true"/></Link>
      </div>
      <ol className={styles.priorities}>
        {priorities.map(item => {
          const linkedActions = actions.filter(action => action.priority_id === item.id);
          const completed = linkedActions.filter(action => action.status === 'done').length;
          const detail = actionCatalog[item.pillar]?.[0]?.desc;
          return <li key={item.id} className={item.id === priority?.id ? styles.currentPriority : undefined}>
            <span className={styles.label}>Priorité {item.rank}{item.id === priority?.id && ' · En cours'}</span>
            <h3>{item.title || item.pillar}</h3>
            {detail && <p>{detail}</p>}
            <span className={styles.priorityProgress}>{linkedActions.length ? `${completed}/${linkedActions.length} terminées` : 'Aucune action associée'}</span>
          </li>;
        })}
      </ol>
    </section>

    <section className={styles.section} aria-labelledby="cycle-progress">
      <div className="sectionTitle"><h2 id="cycle-progress">Suivi du cycle actif</h2></div>
      <dl className={styles.indicators}>
        <div><dt>Indice de pilotage RSE</dt><dd>{score}/100</dd><a href="#score-explainer" onClick={() => { if (scoreDetails.current) scoreDetails.current.open = true; }}>Comprendre mon indice <ArrowDown size={14} aria-hidden="true"/></a></div>
        <div><dt>Maturité du diagnostic</dt><dd>{diagnostic.score}/100</dd><Link href="/diagnostic/">Voir le diagnostic <ArrowUpRight size={14} aria-hidden="true"/></Link></div>
        <div><dt>Actions terminées</dt><dd>{completedActions}/{actions.length}</dd><Link href="/actions/">Ouvrir le plan d’action <ArrowUpRight size={14} aria-hidden="true"/></Link></div>
        <div><dt>Preuves associées</dt><dd>{proofs.length}</dd><Link href="/proofs/">{cycle.coveredPillars.length}/6 piliers documentés <ArrowUpRight size={14} aria-hidden="true"/></Link></div>
      </dl>
      <details className={styles.details} ref={scoreDetails}>
        <summary id="score-explainer">Comment est calculé l’indice de pilotage ?</summary>
        <p>Les points des trois composantes sont additionnés, puis le total est arrondi à l’unité.</p>
        <div className={styles.breakdown}>
          {components.map(item => <article key={item.title}>
            <b>{item.title}</b><span>{formatPoints.format(item.value * item.weight / 100)} / {item.weight} points</span>
            <progress aria-label={item.title} value={item.value} max={100}/>
          </article>)}
        </div>
      </details>
    </section>

    <section className="pillarResults" aria-labelledby="pillar-profile">
      <div className="sectionTitle"><h2 id="pillar-profile">Maturité par pilier</h2></div>
      <div className="pillarBars">
        {rsePillars.map(pillar => {
          const value = diagnostic.pillar_scores?.[pillar];
          return <div className="pillarRow" key={pillar}>
            <div><b>{pillar}</b><span>{value == null ? 'Non évalué' : maturityLabel(value)}</span></div>
            <div className="pillarTrack" aria-hidden="true"><i style={{ width: `${value ?? 0}%` }}/></div>
            <strong>{value == null ? '—' : value}</strong>
          </div>;
        })}
      </div>
    </section>

    <div className={styles.resources}>
      <Link href="/demarche/">
        <div><b>Ma démarche pas à pas</b><p>Huit étapes, dont les six piliers, avec leurs documents et leurs preuves.</p></div>
        <ArrowUpRight aria-hidden="true"/>
      </Link>
      <Link href="/library/plan/">
        <div><b>Plan documentaire</b><p>{documentError ? 'Statut indisponible'
          : !documents ? 'Chargement du statut…' : !documents.total ? 'À créer'
          : `${documents.available}/${documents.total} disponibles · ${documents.validation} à valider · ${documents.dueSoon} à échéance sous 14 jours`}</p></div>
        <ArrowUpRight aria-hidden="true"/>
      </Link>
      <Link href="/report/">
        <div><b>Synthèse RSE</b><p>Vos résultats à partager avec vos clients et partenaires.</p></div>
        <ArrowUpRight aria-hidden="true"/>
      </Link>
    </div>
  </>;
}

export default function Dashboard() {
  const state = useActiveRseCycle();

  if (state.status === 'loading') return <p role="status">Chargement de votre tableau de bord…</p>;
  if (state.status === 'error') return <div className="modulePage">
    <h1>Votre démarche RSE</h1>
    <p role="alert">{state.message}</p>
    <button className="button" type="button" onClick={() => window.location.reload()}>Réessayer</button>
    {' '}<Link href="/connexion/">Se connecter</Link>
  </div>;

  const { cycle } = state;
  const { diagnostic } = cycle;
  return <>
    <h1 className={styles.heading}>Votre démarche RSE</h1>
    <InactivityNotice companyId={cycle.companyId}/>
    <CurrentStep cycle={cycle}/>
    {diagnostic && cycle.priorities.length === 3 && cycle.actions.length > 0 && <CycleDashboard cycle={{ ...cycle, diagnostic }}/>}
  </>;
}
