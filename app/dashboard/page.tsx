'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react';
import InactivityNotice from '../../components/InactivityNotice';
import { useActiveRseCycle } from '../../components/useActiveRseCycle';
import { rsePillars, type ActiveRseCycle } from '../../lib/activeRseCycle';
import { actionCatalog } from '../../lib/actionPlan';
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

function getFollowUp(cycle: ActiveRseCycle, documents: DocumentSummary | null) {
  if (cycle.missingProof) return {
    title: 'Documentez une action terminée',
    detail: cycle.missingProof.title,
    label: 'Ajouter la preuve',
    href: `/proofs/?action=${cycle.missingProof.id}`,
    proof: cycle.missingProof.expected_proof,
  };
  if (cycle.documentedPriorities.size < cycle.priorities.length) return {
    title: 'Documentez les priorités restantes',
    detail: 'Associez au moins une preuve à chaque priorité du cycle.',
    label: 'Ouvrir mes preuves',
    href: '/proofs/',
  };
  if (!documents || !documents.total || documents.validation || documents.dueSoon) return {
    title: 'Faites le point sur vos documents',
    detail: 'Vérifiez les livrables à compléter, à valider ou à échéance.',
    label: 'Ouvrir le plan documentaire',
    href: '/library/plan/',
  };
  return {
    title: 'Valorisez les résultats de votre cycle',
    detail: 'Retrouvez vos actions et vos preuves dans la synthèse RSE.',
    label: 'Ouvrir la synthèse RSE',
    href: '/report/',
  };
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
  const followUp = getFollowUp(cycle, documents);
  const proof = nextAction ? nextAction.expected_proof : followUp.proof;
  const profile = [diagnostic.sector, diagnostic.size_band && `${diagnostic.size_band} salariés`].filter(Boolean).join(' · ');
  const formatPoints = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });

  return <>
    <header className={styles.heading}>
      <div>
        <h1>Tableau de bord RSE</h1>
        {profile && <p>{profile}</p>}
      </div>
    </header>

    <InactivityNotice companyId={cycle.companyId}
      title={nextAction ? `« ${nextAction.title} ».` : `${followUp.title}.`}
      label={nextAction ? 'Reprendre l’action' : followUp.label}
      href={nextAction ? `/actions/#action-${nextAction.id}` : followUp.href}/>

    <section className={styles.week} aria-labelledby="weekly-action">
      <div>
        <span className="kicker">{nextAction ? 'CETTE SEMAINE' : 'PLAN D’ACTION TERMINÉ'}</span>
        <h2 id="weekly-action">{nextAction?.title ?? followUp.title}</h2>
        <p>{priority ? `Priorité ${priority.rank} · ${priority.pillar}` : followUp.detail}</p>
        <Link className={styles.primary} href={nextAction ? `/actions/#action-${nextAction.id}` : followUp.href}>
          {nextAction ? 'Ouvrir l’action' : followUp.label}<ArrowUpRight aria-hidden="true"/>
        </Link>
      </div>
      {(nextAction || proof) && <div className={styles.evidence}>
        <FileText aria-hidden="true"/>
        <div>
          <strong>{proof ? 'Preuve à conserver' : 'Preuve de cette action'}</strong>
          <p>{proof || 'Précisez le document à conserver dans la fiche de l’action.'}</p>
          {nextAction && (cycle.proofActionIds.has(nextAction.id)
            ? <Link href="/proofs/">Voir mes preuves <ArrowUpRight aria-hidden="true"/></Link>
            : <Link href={`/proofs/?action=${nextAction.id}`}>Ajouter la preuve <ArrowUpRight aria-hidden="true"/></Link>)}
        </div>
      </div>}
    </section>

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
            <span className={styles.label}>Priorité {item.rank}{item.id === priority?.id && ' · Action de la semaine'}</span>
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
    <h1>Tableau de bord RSE</h1>
    <p role="alert">{state.message}</p>
    <button className="button" type="button" onClick={() => window.location.reload()}>Réessayer</button>
    {' '}<Link href="/connexion/">Se connecter</Link>
  </div>;

  const { cycle } = state;
  if (!cycle.diagnostic) return <div className="modulePage">
    <h1>Commencez votre diagnostic RSE</h1>
    <p>Répondez à 18 questions pour identifier vos trois priorités et les premières actions à engager.</p>
    <Link className="button" href="/diagnostic/">Lancer mon diagnostic RSE</Link>
  </div>;
  if (cycle.priorities.length < 3) return <div className="modulePage">
    <InactivityNotice companyId={cycle.companyId} title="actualisez votre diagnostic." label="Ouvrir le diagnostic" href="/diagnostic/"/>
    <h1>Complétez votre cycle RSE</h1>
    <p>Actualisez votre diagnostic pour générer vos trois priorités.</p>
    <Link className="button" href="/diagnostic/">Actualiser mon diagnostic</Link>
  </div>;
  if (!cycle.actions.length) return <div className="modulePage">
    <InactivityNotice companyId={cycle.companyId} title="créez vos premières actions." label="Ouvrir le plan d’action" href="/actions/"/>
    <h1>Vos trois priorités sont prêtes</h1>
    <p>Ouvrez le plan d’action pour créer les premières actions du cycle.</p>
    <Link className="button" href="/actions/">Générer mon plan d’action</Link>
  </div>;
  return <CycleDashboard cycle={{ ...cycle, diagnostic: cycle.diagnostic }}/>;
}
