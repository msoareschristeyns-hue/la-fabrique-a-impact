'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState, type ComponentProps } from 'react';
import { ArrowLeft, ArrowRight, Check, ExternalLink, FileText, FolderCheck, Video } from 'lucide-react';
import YoutubeCapsule, { youtubeId } from '../../components/YoutubeCapsule';
import { useActiveRseCycle } from '../../components/useActiveRseCycle';
import {
  doneTasks, isStepDone, programBlock, programSlug, programSteps, programTitle, taskKey,
  type ProgramDocument, type ProgramProgress, type ProgramStep,
} from '../../lib/program';
import type { ActiveRseCycle } from '../../lib/activeRseCycle';
import { supabase } from '../../lib/supabase';
import styles from './demarche.module.css';

type Media = { id: string; title: string; description: string | null; resource_type: string; duration_minutes: number | null; url: string | null; journey_block: string };
type Loaded = { progress: ProgramProgress; documents: Record<string, string>; media: Media[]; mediaFailed: boolean; admin: boolean };

async function loadProgram(companyId: string, userId: string): Promise<Loaded> {
  const [saved, media, admin] = await Promise.all([
    supabase.from('template_workspaces').select('resource_slug,status,values').eq('company_id', companyId),
    supabase.from('learning_resources').select('id,title,description,resource_type,duration_minutes,url,journey_block')
      .eq('is_published', true).in('journey_block', programSteps.map(step => programBlock(step.id))).order('sort_order'),
    supabase.from('platform_admins').select('user_id').eq('user_id', userId).maybeSingle(),
  ]);
  if (saved.error) throw saved.error;
  const rows = saved.data as { resource_slug: string; status: string; values: ProgramProgress | null }[];
  return {
    progress: rows.find(row => row.resource_slug === programSlug)?.values ?? {},
    documents: Object.fromEntries(rows.map(row => [row.resource_slug, row.status])),
    // Les vidéos sont une aide : leur absence ne bloque pas le module.
    media: (media.data ?? []) as Media[], mediaFailed: !!media.error, admin: !!admin.data,
  };
}

/** Relit l'avancement avant d'écrire, pour garder ce qu'un collègue vient de cocher. */
async function saveTask(companyId: string, userId: string, key: string, checked: boolean): Promise<ProgramProgress> {
  const { data, error } = await supabase.from('template_workspaces').select('values')
    .eq('company_id', companyId).eq('resource_slug', programSlug).maybeSingle();
  if (error) throw error;
  const values: ProgramProgress = { ...(data?.values as ProgramProgress | undefined) };
  if (checked) values[key] = new Date().toISOString(); else delete values[key];
  const finished = programSteps.every(step => isStepDone(step, values));
  const now = new Date().toISOString();
  const { error: saveError } = await supabase.from('template_workspaces').upsert({
    company_id: companyId, resource_slug: programSlug, template_title: programTitle, values,
    status: finished ? 'completed' : 'draft', completed_at: finished ? now : null, created_by: userId, updated_at: now,
  }, { onConflict: 'company_id,resource_slug' });
  if (saveError) throw saveError;
  return values;
}

/** Change d'étape sans recharger la page ; le bouton Retour du navigateur continue de fonctionner. */
function StepLink({ id, ...props }: { id: number } & Omit<ComponentProps<'a'>, 'href' | 'id' | 'onClick'>) {
  const href = `/demarche/?etape=${id}`;
  return <a {...props} href={href} onClick={event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.history.pushState(null, '', href);
  }}/>;
}

function DocumentLink({ item, status }: { item: ProgramDocument; status?: string }) {
  const label = !item.slug ? 'Document Word à télécharger' : status === 'completed' ? 'Terminé' : status ? 'Brouillon enregistré' : 'À commencer';
  return <li><Link href={item.href}>
    <FileText aria-hidden="true"/>
    <span><b>{item.title}</b><small className={status === 'completed' ? styles.ok : undefined}>{label}</small></span>
    <ArrowRight aria-hidden="true"/>
  </Link></li>;
}

function StepMedia({ step, media, failed, admin }: { step: ProgramStep; media: Media[]; failed: boolean; admin: boolean }) {
  return <div className={styles.media}>
    {media.map(item => <article key={item.id}>
      {item.resource_type === 'video' && youtubeId(item.url) ? <YoutubeCapsule title={item.title} url={item.url}/> : null}
      <div>
        <h3>{item.title}</h3>
        {(item.description || item.duration_minutes) && <p>{[item.duration_minutes ? `${item.duration_minutes} min` : '', item.description].filter(Boolean).join(' · ')}</p>}
        {!(item.resource_type === 'video' && youtubeId(item.url)) && item.url && /^https?:\/\//i.test(item.url)
          && <a href={item.url} target="_blank" rel="noreferrer">Ouvrir le contenu<ExternalLink aria-hidden="true"/></a>}
      </div>
    </article>)}
    {!media.length && <div className={styles.soon}>
      <Video aria-hidden="true"/>
      <div><b>{failed ? 'Vidéo indisponible pour le moment' : 'Vidéo à venir'}</b><p>{step.video}</p></div>
    </div>}
    {admin && <Link className={styles.adminLink} href={`/admin/?bloc=${programBlock(step.id)}`}>{media.length ? 'Ajouter un autre contenu' : 'Ajouter la vidéo'}</Link>}
  </div>;
}

function Program({ cycle }: { cycle: ActiveRseCycle }) {
  const { companyId, userId } = cycle;
  const params = useSearchParams();
  const [data, setData] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState('');
  const [opening, setOpening] = useState<number | null>(null);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef<number | null>(null);

  useEffect(() => {
    let current = true;
    loadProgram(companyId, userId).then(loaded => {
      if (!current) return;
      setData(loaded);
      setOpening((programSteps.find(step => !isStepDone(step, loaded.progress)) ?? programSteps[0]).id);
    }).catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [companyId, userId]);

  const step = programSteps.find(item => String(item.id) === params.get('etape')) ?? programSteps.find(item => item.id === opening) ?? programSteps[0];

  // Au changement d'étape, on revient au titre ; à la première ouverture, on ne bouge rien.
  useEffect(() => {
    if (!data) return;
    if (shown.current !== null && shown.current !== step.id) {
      setMessage('');
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'start' });
    }
    shown.current = step.id;
  }, [data, step.id]);

  if (failed) return <div role="alert"><p>Votre avancement n’a pas pu être chargé.</p><button type="button" className="button" onClick={() => window.location.reload()}>Réessayer</button></div>;
  if (!data) return <p role="status">Chargement de votre démarche…</p>;

  const { progress } = data;
  const completed = programSteps.filter(item => isStepDone(item, progress)).length;
  const finished = isStepDone(step, progress);
  const previous = programSteps[step.id - 2];
  const next = programSteps[step.id];

  function toggle(key: string, checked: boolean) {
    const apply = (on: boolean) => setData(current => {
      if (!current) return current;
      const values = { ...current.progress };
      if (on) values[key] = new Date().toISOString(); else delete values[key];
      return { ...current, progress: values };
    });
    apply(checked);
    setMessage('Enregistrement…');
    // Les clics rapprochés sont enregistrés l'un après l'autre.
    saving.current = saving.current.then(() => saveTask(companyId, userId, key, checked)).then(
      () => setMessage('Avancement enregistré.'),
      () => { apply(!checked); setMessage('L’enregistrement a échoué. Vérifiez votre connexion et réessayez.'); },
    );
  }

  return <>
    {!cycle.diagnostic && <p className={styles.notice}>Le diagnostic donne vos trois priorités, utiles dès l’étape 4. <Link href="/diagnostic/">Faire mon diagnostic</Link></p>}
    <div className={styles.progress}>
      <b>{completed} étape{completed > 1 ? 's' : ''} terminée{completed > 1 ? 's' : ''} sur {programSteps.length}</b>
      <div aria-hidden="true"><i style={{ width: `${completed / programSteps.length * 100}%` }}/></div>
    </div>
    <div className={styles.layout}>
      <nav className={styles.steps} aria-label="Les dix étapes">
        <ol>{programSteps.map(item => {
          const done = isStepDone(item, progress);
          const count = doneTasks(item, progress);
          return <li key={item.id}><StepLink id={item.id} aria-current={item === step ? 'step' : undefined} className={done ? styles.stepDone : undefined}>
            <span aria-hidden="true">{done ? <Check/> : item.id}</span>
            <div><b>{item.title}</b><small>{done ? 'Terminée' : count ? `${count} sur ${item.tasks.length} faites` : 'À commencer'}</small></div>
          </StepLink></li>;
        })}</ol>
      </nav>

      <article className={styles.step} key={step.id}>
        <div className={styles.intro}>
          <small>Étape {step.id} sur {programSteps.length}{finished && ' · Terminée'}</small>
          <h2 ref={heading} tabIndex={-1}>{step.title}</h2>
          <p className={styles.goal}>{step.goal}</p>
          <p>{step.why}</p>
        </div>

        <section aria-labelledby="comprendre"><h3 id="comprendre">Comprendre</h3>
          <StepMedia step={step} media={data.media.filter(item => item.journey_block === programBlock(step.id))} failed={data.mediaFailed} admin={data.admin}/>
        </section>

        <section aria-labelledby="agir"><h3 id="agir">Agir</h3>
          {step.id === 4 && cycle.priorities.length > 0 && <div className={styles.priorities}>
            <b>Vos priorités actuelles</b>
            <ol>{cycle.priorities.map(priority => <li key={priority.id}>{priority.pillar}</li>)}</ol>
          </div>}
          <ul className={styles.tasks}>{step.tasks.map((task, index) => {
            const key = taskKey(step, index);
            return <li key={key}><label><input type="checkbox" checked={!!progress[key]} onChange={event => toggle(key, event.target.checked)}/><span>{task}</span></label></li>;
          })}</ul>
          <p className={styles.status} role="status">{message}</p>
          <Link className={styles.more} href={step.link.href}>{step.link.label}<ArrowRight aria-hidden="true"/></Link>
        </section>

        <section aria-labelledby="documents"><h3 id="documents">Vos documents</h3>
          <ul className={styles.documents}>{step.documents.map(item => <DocumentLink key={item.href} item={item} status={item.slug && data.documents[item.slug]}/>)}</ul>
        </section>

        <p className={styles.proof}><FolderCheck aria-hidden="true"/><span><b>Preuve à garder</b>{step.proof}</span></p>

        <div className={styles.moves}>
          {previous ? <StepLink id={previous.id}><ArrowLeft aria-hidden="true"/>Étape précédente</StepLink> : <span/>}
          {next ? <StepLink id={next.id} className={styles.next}>Étape {next.id} : {next.title}<ArrowRight aria-hidden="true"/></StepLink>
            : <Link className={styles.next} href="/report/">Ouvrir ma synthèse<ArrowRight aria-hidden="true"/></Link>}
        </div>
      </article>
    </div>
  </>;
}

export default function ProgramPage() {
  const state = useActiveRseCycle();
  return <div className="modulePage">
    <div className={styles.head}>
      <h1>{programTitle}</h1>
      <p>Dix étapes pour installer votre démarche RSE dans la durée. Avancez à votre rythme : chaque étape reste ouverte.</p>
    </div>
    {state.status === 'loading' && <p role="status">Chargement de votre démarche…</p>}
    {state.status === 'error' && <p role="alert">{state.message}</p>}
    {state.status === 'ready' && <Suspense fallback={<p role="status">Chargement de votre démarche…</p>}><Program cycle={state.cycle}/></Suspense>}
  </div>;
}
