'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState, type ComponentProps } from 'react';
import { ArrowLeft, ArrowRight, Check, ExternalLink, FileText, FolderCheck, Minus, Video } from 'lucide-react';
import { hasInitialCadrage, noteCadrageSlug } from '../../lib/noteCadrage';
import QuickCadrage, { type Cadrage } from './QuickCadrage';
import YoutubeCapsule, { youtubeId } from '../../components/YoutubeCapsule';
import { useActiveRseCycle } from '../../components/useActiveRseCycle';
import {
  canSkip, doneTasks, doneThemes, isCore, isStepDone, isThemeDone, programBlock, programSlug, programSteps, programThemes, programTitle, skipKey, suggestedSteps, taskKey,
  type ProgramDocument, type ProgramProgress, type ProgramTheme,
} from '../../lib/program';
import { documentGuides, firstDocumentByTheme, stepDocumentGuides } from '../../lib/programDocumentGuides';
import type { ActiveRseCycle } from '../../lib/activeRseCycle';
import { supabase } from '../../lib/supabase';
import styles from './demarche.module.css';

type Media = { id: string; title: string; description: string | null; resource_type: string; duration_minutes: number | null; url: string | null; journey_block: string };
type Loaded = { progress: ProgramProgress; documents: Record<string, string>; cadrage?: Cadrage; media: Media[]; mediaFailed: boolean; admin: boolean };

const startTheme = programSteps[0].themes[0];

function progressWithCadrage(progress: ProgramProgress, cadrage?: Cadrage): ProgramProgress {
  if (!cadrage || (cadrage.status !== 'completed' && !hasInitialCadrage(cadrage.values))) return progress;
  return { ...progress, [taskKey(startTheme, 1)]: 'cadrage', [taskKey(startTheme, 2)]: 'cadrage' };
}

async function loadProgram(companyId: string, userId: string): Promise<Loaded> {
  const [saved, media, admin] = await Promise.all([
    supabase.from('template_workspaces').select('resource_slug,status,values').eq('company_id', companyId),
    supabase.from('learning_resources').select('id,title,description,resource_type,duration_minutes,url,journey_block')
      .eq('is_published', true).in('journey_block', programThemes.map(programBlock)).order('sort_order'),
    supabase.from('platform_admins').select('user_id').eq('user_id', userId).maybeSingle(),
  ]);
  if (saved.error) throw saved.error;
  const rows = saved.data as { resource_slug: string; status: string; values: ProgramProgress | null }[];
  const note = rows.find(row => row.resource_slug === noteCadrageSlug);
  return {
    cadrage: note && { status: note.status, values: note.values ?? {} },
    progress: rows.find(row => row.resource_slug === programSlug)?.values ?? {},
    documents: Object.fromEntries(rows.map(row => [row.resource_slug, row.status])),
    // Les vidéos sont une aide : leur absence ne bloque pas le module.
    media: (media.data ?? []) as Media[], mediaFailed: !!media.error, admin: !!admin.data,
  };
}

/** Relit l'avancement avant d'écrire, pour garder ce qu'un collègue vient de cocher. */
async function saveTask(companyId: string, userId: string, key: string, checked: boolean): Promise<ProgramProgress> {
  const { data, error } = await supabase.from('template_workspaces').select('resource_slug,values,status')
    .eq('company_id', companyId).in('resource_slug', [programSlug, noteCadrageSlug]);
  if (error) throw error;
  const values: ProgramProgress = { ...data.find(row => row.resource_slug === programSlug)?.values };
  if (checked) values[key] = new Date().toISOString(); else delete values[key];
  const note = data.find(row => row.resource_slug === noteCadrageSlug);
  const overall = progressWithCadrage(values, note && { status: note.status, values: note.values ?? {} });
  const finished = programSteps.every(step => isStepDone(step, overall));
  const now = new Date().toISOString();
  const { error: saveError } = await supabase.from('template_workspaces').upsert({
    company_id: companyId, resource_slug: programSlug, template_title: programTitle, values,
    status: finished ? 'completed' : 'draft', completed_at: finished ? now : null, created_by: userId, updated_at: now,
  }, { onConflict: 'company_id,resource_slug' });
  if (saveError) throw saveError;
  return values;
}

/** Change de thème sans recharger la page ; le bouton Retour du navigateur continue de fonctionner. */
function ThemeLink({ theme, onNavigate, ...props }: { theme: ProgramTheme; onNavigate?: () => void } & Omit<ComponentProps<'a'>, 'href' | 'onClick'>) {
  const href = `/demarche/?theme=${theme.id}`;
  return <a {...props} href={href} onClick={event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (window.location.pathname + window.location.search === href) return;
    onNavigate?.();
    window.history.pushState(null, '', href);
  }}/>;
}

function showCurrentLink(list: HTMLOListElement | HTMLUListElement | null) {
  const active = list?.querySelector('[aria-current]');
  if (!list || !active || list.scrollWidth <= list.clientWidth) return;
  const frame = list.getBoundingClientRect();
  const link = active.getBoundingClientRect();
  if (link.left < frame.left || link.right > frame.right) {
    list.scrollLeft += link.left - frame.left - 3;
  }
}

function DocumentItem({ item, status, first = false }: { item: ProgramDocument; status?: string; first?: boolean }) {
  const guide = documentGuides[item.title];
  const pending = item.state === 'soon';
  const word = !item.slug && !pending;
  const cadrage = item.slug === noteCadrageSlug;
  const label = pending ? 'Modèle en préparation'
    : word ? 'Modèle Word'
    : status === 'completed' ? 'Terminé' : status ? 'Brouillon enregistré'
    : item.state === 'outline' ? 'Trame générale à adapter' : 'À commencer';
  const level = item.duty?.label ?? (item.essential && !first ? 'Essentiel' : '');
  const openLabel = cadrage ? 'Ouvrir la note détaillée' : word ? 'Préparer le document Word'
    : item.state === 'outline' ? 'Ouvrir la trame' : 'Ouvrir le document';

  return <li className={`${styles.documentCard} ${first ? styles.documentFirst : ''}`.trim()}>
    <FileText className={styles.documentIcon} aria-hidden="true"/>
    <div className={styles.documentBody}>
      {first && <small className={styles.documentPriority}>{pending ? 'À préparer en premier' : 'À traiter en premier'}</small>}
      <h5>{item.title}</h5>
      <div className={styles.documentMeta}>
        <small className={status === 'completed' ? styles.ok : undefined}>{label}</small>
        {level && <small className={item.duty ? styles.duty : styles.essential}>{level}</small>}
      </div>
      {guide && <p className={styles.documentPurpose}>{guide.purpose}</p>}
      {guide && (first
        ? <div className={styles.documentInstructions}><b>Comment le remplir</b><p>{guide.fill}</p></div>
        : <details className={styles.documentInstructions}>
          <summary>Comment le remplir<span className={styles.hidden}> · {item.title}</span></summary>
          <p>{guide.fill}</p>
        </details>)}
      {item.href && <div className={styles.documentLinks}>
        {cadrage && <a className={styles.documentLink} href="#cadrage">Aller au formulaire de cadrage<ArrowRight aria-hidden="true"/></a>}
        <Link className={styles.documentLink} href={item.href} aria-label={`${openLabel} · ${item.title}`}>
          {openLabel}<ArrowRight aria-hidden="true"/>
        </Link>
      </div>}
    </div>
  </li>;
}

function ThemeUnderstanding({ theme, media, failed, admin }: { theme: ProgramTheme; media: Media[]; failed: boolean; admin: boolean }) {
  const hasVideo = media.some(item => item.resource_type === 'video' && item.url && (youtubeId(item.url) || /^https?:\/\//i.test(item.url)));
  return <div className={styles.understanding}>
    <p>{theme.understand.explanation}</p>
    <div className={styles.example}>
      <strong>Exemple en PME</strong>
      <p>{theme.understand.example}</p>
    </div>
    <div className={styles.videoBrief}>
      <Video aria-hidden="true"/>
      <div>
        <small>{hasVideo ? 'Objectif de la vidéo' : failed ? 'Vidéo indisponible pour le moment' : 'Vidéo à venir'}</small>
        <h5>{theme.video}</h5>
        <p>{theme.videoBrief}</p>
      </div>
    </div>
    {media.length > 0 && <div className={styles.media}>
      {media.map(item => <article key={item.id}>
        {item.resource_type === 'video' && youtubeId(item.url) ? <YoutubeCapsule title={item.title} url={item.url}/> : null}
        <div>
          <h5>{item.title}</h5>
          {(item.description || item.duration_minutes) && <p>{[item.duration_minutes ? `${item.duration_minutes} min` : '', item.description].filter(Boolean).join(' · ')}</p>}
          {!(item.resource_type === 'video' && youtubeId(item.url)) && item.url && /^https?:\/\//i.test(item.url)
            && <a href={item.url} target="_blank" rel="noreferrer">Ouvrir le contenu<ExternalLink aria-hidden="true"/></a>}
        </div>
      </article>)}
    </div>}
    {admin && <Link className={styles.adminLink} href={`/admin/?bloc=${programBlock(theme)}`}>{media.length ? 'Ajouter un autre contenu' : 'Ajouter la vidéo'}</Link>}
  </div>;
}

function Program({ cycle }: { cycle: ActiveRseCycle }) {
  const { companyId, userId } = cycle;
  const employees = cycle.company.employee_count;
  const pillars = cycle.priorities.map(priority => priority.pillar);
  const params = useSearchParams();
  const [data, setData] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState('');
  const [opening, setOpening] = useState<ProgramTheme>(programThemes[0]);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef<string | null>(null);
  const revealTheme = useRef(false);
  const stepsList = useRef<HTMLOListElement>(null);
  const themesList = useRef<HTMLUListElement>(null);

  function revealNextTheme() {
    revealTheme.current = true;
  }

  useEffect(() => {
    let current = true;
    loadProgram(companyId, userId).then(loaded => {
      if (!current) return;
      setData(loaded);
      setOpening(suggestedSteps(pillars).flatMap(step => step.themes).find(theme => !isThemeDone(theme, progressWithCadrage(loaded.progress, loaded.cadrage))) ?? programThemes[0]);
    }).catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
    // Les priorités ne servent qu'à choisir le thème ouvert à l'arrivée.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId, userId]);

  const asked = programSteps.find(item => String(item.id) === params.get('etape'))?.themes[0];
  const theme = programThemes.find(item => item.id === params.get('theme')) ?? asked ?? opening;
  const step = programSteps.find(item => item.themes.includes(theme)) ?? programSteps[0];

  useEffect(() => {
    if (!data || shown.current === theme.id) return;
    if (shown.current !== null) setMessage('');
    // Les onglets conservent leur position. Les liens depuis le bas ouvrent le contenu.
    if (revealTheme.current) {
      revealTheme.current = false;
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'start', inline: 'nearest' });
    }
    shown.current = theme.id;
  }, [data, theme.id]);

  const programReady = data !== null;
  useEffect(() => {
    if (!programReady) return;
    function showSelection() {
      showCurrentLink(stepsList.current);
      showCurrentLink(themesList.current);
    }
    showSelection();
    window.addEventListener('resize', showSelection);
    return () => window.removeEventListener('resize', showSelection);
  }, [programReady, step.id, theme.id]);

  if (failed) return <div role="alert"><p>Votre avancement n’a pas pu être chargé.</p><button type="button" className="button" onClick={() => window.location.reload()}>Réessayer</button></div>;
  if (!data) return <p role="status">Chargement de votre démarche…</p>;

  const progress = progressWithCadrage(data.progress, data.cadrage);
  const starting = theme === startTheme;
  const cadrageRecorded = data.cadrage?.status === 'completed' || (data.cadrage && hasInitialCadrage(data.cadrage.values));
  const completed = programSteps.filter(item => isStepDone(item, progress)).length;
  const skipped = !!progress[skipKey(theme)];
  const position = programThemes.indexOf(theme);
  const previous = programThemes[position - 1];
  const next = programThemes[position + 1];
  const nextStep = next && !step.themes.includes(next) ? programSteps[step.id] : null;
  const firstDocument = theme.documents.find(item => item.title === firstDocumentByTheme[theme.id]) ?? theme.documents[0];
  const remainingDocuments = theme.documents.filter(item => item !== firstDocument);
  const core = remainingDocuments.filter(item => isCore(item, employees));
  const others = remainingDocuments.filter(item => !isCore(item, employees));
  const list = (items: ProgramDocument[], first = false) => <ul className={styles.documents}>
    {items.map(item => <DocumentItem key={item.title} item={item} first={first} status={item.slug && data.documents[item.slug]}/>)}
  </ul>;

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
    {!cycle.diagnostic && <p className={styles.notice}>Le diagnostic donne vos trois priorités : c’est le point de départ. <Link href="/diagnostic/">Faire mon diagnostic</Link></p>}
    <div className={styles.progress}>
      <b>{completed} étape{completed > 1 ? 's' : ''} terminée{completed > 1 ? 's' : ''} sur {programSteps.length}</b>
      <div aria-hidden="true"><i style={{ width: `${programThemes.filter(item => isThemeDone(item, progress)).length / programThemes.length * 100}%` }}/></div>
    </div>
    <div className={styles.layout}>
      <nav className={styles.steps} aria-label="Les huit étapes">
        <ol ref={stepsList}>{programSteps.map(item => {
          const done = isStepDone(item, progress);
          const count = doneThemes(item, progress);
          return <li key={item.id}><ThemeLink theme={item.themes.find(entry => !isThemeDone(entry, progress)) ?? item.themes[0]} aria-current={item === step ? 'step' : undefined} className={done ? styles.stepDone : undefined}>
            <span aria-hidden="true">{done ? <Check/> : item.id}</span>
            <div><b>{item.title}</b><small>{done ? 'Terminée' : `${count} thème${count > 1 ? 's' : ''} sur ${item.themes.length}`}</small>{item.pillar && pillars.includes(item.pillar) && <em>Votre priorité</em>}</div>
          </ThemeLink></li>;
        })}</ol>
      </nav>

      <div className={styles.step}>
        <div className={styles.intro}>
          <small>Étape {step.id} sur {programSteps.length}{step.pillar && ' · Pilier RSE'}{step.pillar && pillars.includes(step.pillar) && ' · Votre priorité'}</small>
          <h2>{step.title}</h2>
          <p className={styles.goal}>{step.understand}</p>
        </div>

        <nav className={styles.themes} aria-label={`Thèmes de l’étape ${step.id}`}>
          <ul ref={themesList}>{step.themes.map(item => {
            const done = isThemeDone(item, progress);
            return <li key={item.id}><ThemeLink theme={item} aria-current={item === theme ? 'true' : undefined}>
              {progress[skipKey(item)] ? <Minus aria-hidden="true"/> : done ? <Check aria-hidden="true"/> : null}{item.title}
              {done && <span className={styles.hidden}>{progress[skipKey(item)] ? ', non concerné' : ', terminé'}</span>}
            </ThemeLink></li>;
          })}</ul>
        </nav>

        <article key={theme.id}>
          <h3 ref={heading} tabIndex={-1}>{theme.title}</h3>
          <p>{theme.why}</p>
          {starting && next && <QuickCadrage companyId={companyId} userId={userId} cadrage={data.cadrage}
            onSaved={cadrage => setData(current => current && ({
              ...current, cadrage, documents: { ...current.documents, [noteCadrageSlug]: cadrage.status },
            }))}
            next={<ThemeLink theme={next} className={styles.cadrageButton}>Continuer vers « Écouter son entourage »<ArrowRight aria-hidden="true"/></ThemeLink>}/>}

          <section aria-labelledby="comprendre"><h4 id="comprendre">Comprendre</h4>
            <ThemeUnderstanding theme={theme} media={data.media.filter(item => item.journey_block === programBlock(theme))} failed={data.mediaFailed} admin={data.admin}/>
          </section>

          <section aria-labelledby="agir"><h4 id="agir">Agir</h4>
            <p className={styles.actionGoal}>{step.actionGoal}</p>
            {theme.id === 'priorites' && cycle.priorities.length > 0 && <div className={styles.priorities}>
              <b>Vos priorités actuelles</b>
              <ol>{cycle.priorities.map(priority => <li key={priority.id}>{priority.pillar}</li>)}</ol>
            </div>}
            {!skipped && <ul className={styles.tasks}>{theme.tasks.map((task, index) => {
              if (starting && index > 0) return null;
              const key = taskKey(theme, index);
              return <li key={key}><label>
                <input type="checkbox" checked={!!progress[key]} aria-labelledby={`${key}-libelle`} aria-describedby={`${key}-aide`} onChange={event => toggle(key, event.target.checked)}/>
                <span><b id={`${key}-libelle`}>{task}</b><small id={`${key}-aide`}>{theme.actionGuidance[index]}</small></span>
              </label></li>;
            })}</ul>}
            {starting && !cadrageRecorded && <div className={styles.cadrageGuide}>
              <p>{theme.actionGuidance[1]}</p>
              <p>{theme.actionGuidance[2]}</p>
              <a className={styles.more} href="#cadrage">Revenir au formulaire de cadrage<ArrowRight aria-hidden="true"/></a>
            </div>}
            {(skipped || canSkip(step, theme, employees)) && <label className={styles.skip}><input type="checkbox" checked={skipped} onChange={event => toggle(skipKey(theme), event.target.checked)}/><span>Mon entreprise n’est pas concernée par ce thème</span></label>}
            <p className={styles.status} role="status">{message}</p>
            {theme.link && <Link className={styles.more} href={theme.link.href}>{theme.link.label}<ArrowRight aria-hidden="true"/></Link>}
          </section>

          <section aria-labelledby="documents"><h4 id="documents">Vos documents</h4>
            <p className={styles.documentsIntro}>{stepDocumentGuides[step.id]}</p>
            {firstDocument && list([firstDocument], true)}
            {core.length > 0 && <><h5 className={styles.documentGroupTitle}>Autres documents à traiter</h5>{list(core)}</>}
            {others.length > 0 && <><h5 className={styles.documentGroupTitle}>Documents complémentaires</h5>{list(others)}</>}
          </section>

          <div className={styles.proof}><FolderCheck aria-hidden="true"/><dl><dt>Preuve à garder</dt><dd>{theme.proof}</dd><dt>Indicateur à suivre</dt><dd>{theme.indicator}</dd></dl></div>

          {!(starting && cadrageRecorded) && <div className={styles.moves}>
            {previous ? <ThemeLink theme={previous} onNavigate={revealNextTheme}><ArrowLeft aria-hidden="true"/>Thème précédent</ThemeLink> : <span/>}
            {next ? <ThemeLink theme={next} onNavigate={revealNextTheme} className={styles.next}>{nextStep ? `Étape ${nextStep.id} : ${nextStep.title}` : next.title}<ArrowRight aria-hidden="true"/></ThemeLink>
              : <Link className={styles.next} href="/report/">Ouvrir ma synthèse<ArrowRight aria-hidden="true"/></Link>}
          </div>}
        </article>
      </div>
    </div>
  </>;
}

export default function ProgramPage() {
  const state = useActiveRseCycle();
  return <div className="modulePage">
    <div className={styles.head}>
      <h1>{programTitle}</h1>
      <p>Après le diagnostic, tirez les grandes lignes, puis avancez pilier par pilier. Commencez par vos priorités : toutes les étapes restent ouvertes.</p>
    </div>
    {state.status === 'loading' && <p role="status">Chargement de votre démarche…</p>}
    {state.status === 'error' && <p role="alert">{state.message}</p>}
    {state.status === 'ready' && <Suspense fallback={<p role="status">Chargement de votre démarche…</p>}><Program cycle={state.cycle}/></Suspense>}
  </div>;
}
