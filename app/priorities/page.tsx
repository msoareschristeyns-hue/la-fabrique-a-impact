'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { refreshJourney, useActiveRseCycle } from '../../components/useActiveRseCycle';
import { actionCatalog } from '../../lib/actionPlan';
import type { ActiveRseCycle, CarryOverAction } from '../../lib/activeRseCycle';
import { publicRankingVersion } from '../../lib/importPublicEvaluation';
import { isActionReady } from '../../lib/journey';
import { supabase } from '../../lib/supabase';
import styles from './priorities.module.css';

const reasons: Record<string, { title: string; why: string }> = {
  'Stratégie & gouvernance': { title: 'Formaliser vos engagements RSE', why: 'Donnez un cap clair à votre démarche et rendez vos engagements lisibles.' },
  'Environnement': { title: 'Mesurer vos impacts environnementaux', why: 'Commencez par quelques données utiles pour cibler les réductions les plus pertinentes.' },
  'Social & conditions de travail': { title: 'Structurer votre feuille de route sociale', why: 'Transformez vos pratiques existantes en engagements suivis et démontrables.' },
  'Achats responsables': { title: 'Structurer vos achats responsables', why: 'Réduisez les risques fournisseurs et valorisez vos pratiques auprès de vos clients.' },
  'Ancrage territorial': { title: 'Valoriser votre contribution locale', why: 'Rendez visibles vos partenariats, vos emplois et vos actions locales.' },
  'Clients & marché': { title: 'Préparer vos preuves pour vos clients', why: 'Rassemblez les éléments attendus dans les questionnaires et les appels d’offres.' },
};

type Priority = ActiveRseCycle['priorities'][number];
type Action = ActiveRseCycle['actions'][number];

const today = () => new Date().toLocaleDateString('sv-SE');
function inThirtyDays() {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date.toLocaleDateString('sv-SE');
}

const actionDetails = (action: { owner_name: string | null; due_date: string | null }) => [
  action.owner_name, action.due_date && new Date(`${action.due_date}T00:00:00`).toLocaleDateString('fr-FR'),
].filter(Boolean).join(' · ');

/** Rattache au cycle actuel des actions déjà prévues, sans les recréer. */
function ResumeForm({ cycle, priority, items }: { cycle: ActiveRseCycle; priority: Priority; items: CarryOverAction[] }) {
  // Une action transverse a été laissée hors priorité par choix : elle n'est pas cochée d'office.
  const [picked, setPicked] = useState(() => items.filter(item => item.priority_id).map(item => item.id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function save(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    if (!picked.length) return setError('Cochez au moins une action.');
    setSaving(true); setError('');
    const { data, error: saveError } = await supabase.from('actions')
      .update({ priority_id: priority.id, updated_at: new Date().toISOString() })
      .eq('company_id', cycle.companyId).in('id', picked).select('id');
    setSaving(false);
    if (saveError || !data?.length) return setError('Vos actions n’ont pas pu être reprises. Réessayez.');
    refreshJourney();
  }

  return <form className={styles.form} onSubmit={save}>
    <fieldset>
      <legend>Déjà dans votre plan sur ce sujet</legend>
      {items.map(item => <label key={item.id} className={styles.choice}>
        <input type="checkbox" checked={picked.includes(item.id)} onChange={event => setPicked(list => event.target.checked ? [...list, item.id] : list.filter(id => id !== item.id))}/>
        <span><b>{item.title}</b><small>{actionDetails(item) || 'Responsable et date à compléter'}</small></span>
      </label>)}
    </fieldset>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    <div className={styles.submit}><button disabled={saving}>{saving ? 'Enregistrement…' : picked.length > 1 ? `Reprendre ces ${picked.length} actions` : 'Reprendre cette action'}</button></div>
  </form>;
}

function ActionForm({ cycle, priority, incomplete }: { cycle: ActiveRseCycle; priority: Priority; incomplete?: Action }) {
  // Une idée déjà présente dans le plan se reprend, elle ne se recrée pas.
  const planned = new Set(cycle.carryOver.map(action => action.title));
  const ideas = (actionCatalog[priority.pillar] ?? []).filter(item => !planned.has(item.title));
  const [choice, setChoice] = useState(0);
  const [own, setOwn] = useState('');
  const [owner, setOwner] = useState(incomplete?.owner_name ?? ideas[0]?.owner ?? '');
  const [ownerTouched, setOwnerTouched] = useState(false);
  const [due, setDue] = useState(incomplete?.due_date ?? inThirtyDays());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const idea = ideas[choice];
  const id = `priority-${priority.rank}`;

  function choose(index: number) {
    setChoice(index);
    if (!ownerTouched && ideas[index]) setOwner(ideas[index].owner);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    const title = idea?.title ?? own.trim();
    if (!incomplete && !title) return setError('Décrivez votre action en quelques mots.');
    if (!owner.trim()) return setError('Indiquez qui s’en occupe.');
    if (!due) return setError('Choisissez une date.');
    setSaving(true); setError('');
    const { error: saveError } = incomplete
      ? await supabase.from('actions').update({ owner_name: owner.trim(), due_date: due, updated_at: new Date().toISOString() }).eq('id', incomplete.id)
      : await supabase.from('actions').insert({
        company_id: cycle.companyId, created_by: cycle.userId, priority_id: priority.id, pillar: priority.pillar, title,
        description: idea?.desc ?? null, expected_proof: idea?.proof ?? null, impact: idea?.impact ?? 'Fort',
        phase: 0, owner_name: owner.trim(), due_date: due, status: 'todo',
      });
    setSaving(false);
    if (saveError) return setError('L’action n’a pas pu être enregistrée. Réessayez.');
    refreshJourney();
  }

  return <form className={styles.form} onSubmit={save} noValidate>
    {incomplete ? <p>« {incomplete.title} » est déjà dans votre plan. Indiquez qui s’en occupe et pour quand.</p> : <fieldset>
      <legend>Par quelle action commencer ?</legend>
      {ideas.map((item, index) => <label key={item.title} className={styles.choice}>
        <input type="radio" name={id} checked={choice === index} onChange={() => choose(index)}/>
        <span><b>{item.title}</b><small>{item.desc} Environ {item.time}.</small></span>
      </label>)}
      <label className={styles.choice}>
        <input type="radio" name={id} checked={!idea} onChange={() => choose(ideas.length)}/>
        <span><b>Une autre action</b></span>
      </label>
      {!idea && <input className={styles.own} aria-label="Votre action" value={own} maxLength={160} placeholder="Ex. Regrouper les livraisons de la semaine" onChange={event => setOwn(event.target.value)}/>}
    </fieldset>}
    <div className={styles.fields}>
      <label>Qui s’en occupe ?<input value={owner} maxLength={120} placeholder="Nom ou fonction" onChange={event => { setOwner(event.target.value); setOwnerTouched(true); }}/></label>
      <label>Pour quand ?<input type="date" min={incomplete ? undefined : today()} value={due} onChange={event => setDue(event.target.value)}/></label>
    </div>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    <div className={styles.submit}>
      <button disabled={saving}>{saving ? 'Enregistrement…' : incomplete ? 'Compléter cette action' : 'Ajouter à mon plan'}</button>
      {!incomplete && <Link href={`/atelier/?priority=${priority.id}`}>Me faire guider pas à pas</Link>}
    </div>
  </form>;
}

export default function Priorities() {
  const state = useActiveRseCycle();
  if (state.status === 'loading') return <p role="status">Chargement de vos priorités…</p>;
  if (state.status === 'error') return <div className="modulePage"><h1>Mes trois priorités</h1><p role="alert">{state.message}</p><button className="button" type="button" onClick={() => window.location.reload()}>Réessayer</button></div>;

  const { cycle } = state;
  const { diagnostic, priorities, actions } = cycle;
  if (!diagnostic || priorities.length < 3) return <div className="modulePage">
    <h1>Mes trois priorités</h1>
    <p>Elles seront calculées à la fin de votre diagnostic.</p>
  </div>;
  const fromPublic = diagnostic.ranking_version === publicRankingVersion;

  return <div className="modulePage">
    <h1>Mes trois priorités</h1>
    <p className={styles.lead}>Votre diagnostic donne {diagnostic.score}/100. Voici les trois sujets à traiter en premier. {cycle.carryOver.length ? 'Reprenez les actions déjà prévues ou choisissez-en une nouvelle.' : 'Pour chacun, choisissez une seule action de départ.'}</p>
    {fromPublic && !actions.length && <p className={styles.note}>Ces priorités viennent de votre diagnostic gratuit. Pour les affiner, <Link href="/diagnostic/">répondez aux 18 questions</Link> avant de choisir vos actions.</p>}
    <ol className={styles.list}>
      {priorities.map(priority => {
        const linked = actions.filter(action => action.priority_id === priority.id);
        const ready = linked.filter(isActionReady);
        const resumable = cycle.carryOver.filter(action => action.pillar === priority.pillar);
        const resumeKey = resumable.map(action => action.id).join();
        const reason = reasons[priority.pillar];
        return <li key={priority.id}>
          <span className={styles.rank}>Priorité {priority.rank} · {priority.pillar}</span>
          <h2>{fromPublic ? priority.title : reason?.title ?? priority.title}</h2>
          {reason && <p>{reason.why}</p>}
          {fromPublic && priority.rationale && <p><b>Premier pas :</b> {priority.rationale}</p>}
          {ready.length ? <>
            <ul className={styles.ready}>{ready.slice(0, 3).map(action => <li key={action.id}><CheckCircle2 aria-hidden="true"/>
              <span><b>{action.title}</b> {actionDetails(action)}</span></li>)}</ul>
            <Link className={styles.more} href="/actions/">{linked.length > 1 ? `Voir les ${linked.length} actions de cette priorité` : 'Voir ou ajouter des actions'}</Link>
            {resumable.length > 0 && <details className={styles.other}>
              <summary>{resumable.length > 1 ? `Reprendre aussi ${resumable.length} autres actions de votre plan` : 'Reprendre aussi une autre action de votre plan'}</summary>
              <ResumeForm key={resumeKey} cycle={cycle} priority={priority} items={resumable}/>
            </details>}
          </> : resumable.length && !linked.length ? <>
            <ResumeForm key={resumeKey} cycle={cycle} priority={priority} items={resumable}/>
            <details className={styles.other}>
              <summary>Choisir plutôt une nouvelle action</summary>
              <ActionForm cycle={cycle} priority={priority}/>
            </details>
          </> : <ActionForm key={linked[0]?.id ?? 'new'} cycle={cycle} priority={priority} incomplete={linked[0]}/>}
        </li>;
      })}
    </ol>
  </div>;
}
