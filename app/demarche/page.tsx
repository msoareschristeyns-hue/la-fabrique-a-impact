'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState, type ComponentProps } from 'react';
import { ArrowLeft, ArrowRight, Check, ExternalLink, FileText, FolderCheck, LockKeyhole, Minus, Video } from 'lucide-react';
import { noteCadrageSlug } from '../../lib/noteCadrage';
import QuickCadrage from './QuickCadrage';
import ThemeQuiz, { QuizPreview } from './ThemeQuiz';
import SiteVideo, { siteVideoBase } from '../../components/SiteVideo';
import YoutubeCapsule, { youtubeId } from '../../components/YoutubeCapsule';
import { useActiveRseCycle } from '../../components/useActiveRseCycle';
import {
  programBlock, programSteps, programThemes, programTitle, skipKey, taskKey,
  type ProgramDocument, type ProgramProgress, type ProgramTheme,
} from '../../lib/program';
import { documentGuides, stepDocumentGuides } from '../../lib/programDocumentGuides';
import ProofProgress from '../../components/ProofProgress';
import type { LinkedProof } from '../../lib/linkedProofs';
import { masterFor, masterHref } from '../../lib/masterDocuments';
import { loadActiveRseCycle, type ActiveRseCycle } from '../../lib/activeRseCycle';
import {
  activeCycleActionsPending, canOpenProgramTheme, canSkipProgramTheme, documentKey, firstIncompleteTheme, firstProgramDocument, hasProgramDiagnostic, hasSavedCadrage,
  programDocumentValidated, programPosition, progressWithCadrage, relevantProgramDocument, requiredProgramDocuments, stepChecklist, validStepKey, validateProgramStep,
  type ProgramEvidence,
} from '../../lib/rseProgramFlow';
import { loadProgramEvidence, saveProgramEvidence } from '../../lib/rseProgramProgress';
import { supabase } from '../../lib/supabase';
import styles from './demarche.module.css';

type Media = { id: string; title: string; description: string | null; resource_type: string; duration_minutes: number | null; url: string | null; journey_block: string };
type Loaded = ProgramEvidence & { media: Media[]; mediaFailed: boolean; admin: boolean };

const startTheme = programSteps[0].themes[0];

async function loadProgramMedia() {
  const { data, error } = await supabase.from('learning_resources')
    .select('id,title,description,resource_type,duration_minutes,url,journey_block')
    .eq('is_published', true).in('journey_block', programThemes.map(programBlock)).order('sort_order');
  return { media: (data ?? []) as Media[], mediaFailed: !!error };
}

async function loadProgram(companyId: string, userId: string): Promise<Loaded> {
  const [{ evidence }, media, admin] = await Promise.all([
    loadProgramEvidence(companyId),
    loadProgramMedia(),
    supabase.from('platform_admins').select('user_id').eq('user_id', userId).maybeSingle(),
  ]);
  return { ...evidence, ...media, admin: !!admin.data };
}

/** Change de thème sans recharger la page ; le bouton Retour du navigateur continue de fonctionner. */
function ThemeLink({ theme, onNavigate, preview, ...props }: { theme: ProgramTheme; onNavigate?: () => void; preview?: boolean } & Omit<ComponentProps<'a'>, 'href' | 'onClick'>) {
  const href = `/demarche/?theme=${theme.id}${preview ? '&vue=supervision' : ''}`;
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

function DocumentItem({ item, master, status, first = false, required, validated, reference, proof, onValidate, busy, preview }: {
  item: ProgramDocument; status?: string; first?: boolean; required: boolean; validated: boolean;
  master?: string;
  reference?: string; proof?: LinkedProof; onValidate?: (reference: string) => Promise<boolean>; busy: boolean; preview?: boolean;
}) {
  const [entry, setEntry] = useState('');
  const [entryError, setEntryError] = useState('');
  const guide = documentGuides[item.title];
  const pending = item.state === 'soon' && !master;
  const word = !item.slug && !pending;
  const cadrage = item.slug === noteCadrageSlug;
  const label = master ? 'Modèle Word personnalisable' : pending ? 'Modèle en préparation'
    : word ? 'Modèle Word'
    : status === 'completed' ? 'Terminé' : status ? 'Brouillon enregistré'
    : item.state === 'outline' ? 'Trame générale à adapter' : 'À commencer';
  const level = item.duty?.label ?? (item.essential && !first ? 'Essentiel' : '');
  const openLabel = master ? 'Voir la fiche et préparer le document' : cadrage ? 'Ouvrir la note détaillée' : word ? 'Préparer le document Word'
    : item.state === 'outline' ? 'Ouvrir la trame' : 'Ouvrir le document';
  const proofReference = reference?.startsWith('https://') ? reference : status === 'completed' ? item.href : undefined;

  return <li className={`${styles.documentCard} ${first ? styles.documentFirst : ''}`.trim()}>
    <FileText className={styles.documentIcon} aria-hidden="true"/>
    <div className={styles.documentBody}>
      {first && <small className={styles.documentPriority}>{pending ? 'À préparer en premier' : 'À traiter en premier'}</small>}
      <h5>{item.title}</h5>
      <div className={styles.documentMeta}>
        {!validated && <small>{label}</small>}
        {required && !validated && <small className={styles.essential}>Requis pour valider l’étape</small>}
        {level && <small className={item.duty ? styles.duty : styles.essential}>{level}</small>}
      </div>
      {!preview && <ProofProgress proof={proof} subject={item.title} createHref={master || item.href} createLabel={openLabel}
        validatedExternally={validated} validatedHref={proofReference}/>}
      {guide && <p className={styles.documentPurpose}>{guide.purpose}</p>}
      {guide && (first
        ? <div className={styles.documentInstructions}><b>Comment le remplir</b><p>{guide.fill}</p></div>
        : <details className={styles.documentInstructions}>
          <summary>Comment le remplir<span className={styles.hidden}> · {item.title}</span></summary>
          <p>{guide.fill}</p>
        </details>)}
      {(master || item.href) && <div className={styles.documentLinks}>
        {cadrage && onValidate && <a className={styles.documentLink} href="#cadrage">Aller au formulaire de cadrage<ArrowRight aria-hidden="true"/></a>}
        {(preview || proof || validated) && <Link className={styles.documentLink} href={(master || item.href)!} aria-label={`${openLabel} · ${item.title}`}>
          {openLabel}<ArrowRight aria-hidden="true"/>
        </Link>}
        {master && cadrage && item.href && <Link className={styles.documentLink} href={item.href}>
          Compléter la note dans l’espace RSE<ArrowRight aria-hidden="true"/>
        </Link>}
      </div>}
      {reference && <p className={styles.validationReference}>Document validé · {reference}</p>}
      {onValidate && !validated && <details className={styles.documentValidation}>
        <summary>{word || pending ? 'Valider le document préparé' : 'Valider un document équivalent'}</summary>
        <label>Référence ou emplacement du document
          <input value={entry} onChange={event => { setEntry(event.target.value); setEntryError(''); }}
            maxLength={180} placeholder="Ex. Note validée · dossier RSE partagé" disabled={busy}/>
        </label>
        {entryError && <p role="alert">{entryError}</p>}
        <button className={styles.validateButton} type="button" disabled={busy} onClick={async () => {
          if (!entry.trim()) { setEntryError('Indiquez où retrouver le document.'); return; }
          const saved = await onValidate(entry.trim());
          if (!saved) setEntryError('La validation n’a pas été enregistrée. Réessayez.');
        }}>Confirmer la validation du document</button>
      </details>}
      {onValidate && reference && status !== 'completed' && <button className={styles.removeValidation} type="button" disabled={busy} onClick={() => { void onValidate(''); }}>Retirer la validation</button>}
    </div>
  </li>;
}

function ThemeUnderstanding({ theme, media, failed, admin }: { theme: ProgramTheme; media: Media[]; failed: boolean; admin: boolean }) {
  const hasVideo = media.some(item => item.resource_type === 'video' && item.url && (youtubeId(item.url) || /^https?:\/\//i.test(item.url)));
  // La présentation écrite au futur disparaît dès que la vidéo peut être lue sur la page.
  const playable = media.some(item => item.resource_type === 'video' && (youtubeId(item.url) || siteVideoBase(item.url)));
  return <div className={styles.understanding}>
    <p>{theme.understand.explanation}</p>
    <div className={styles.example}>
      <strong>Exemple en PME</strong>
      <p>{theme.understand.example}</p>
    </div>
    {!playable && <div className={styles.videoBrief}>
      <Video aria-hidden="true"/>
      <div>
        <small>{hasVideo ? 'Objectif de la vidéo' : failed ? 'Vidéo indisponible pour le moment' : 'Vidéo à venir'}</small>
        <h5>{theme.video}</h5>
        <p>{theme.videoBrief}</p>
      </div>
    </div>}
    {media.length > 0 && <div className={styles.media}>
      {media.map(item => <article key={item.id}>
        {item.resource_type === 'video' && siteVideoBase(item.url) ? <SiteVideo title={item.title} url={item.url}/> : null}
        {item.resource_type === 'video' && youtubeId(item.url) ? <YoutubeCapsule title={item.title} url={item.url}/> : null}
        <div>
          <h5>{item.title}</h5>
          {(item.description || item.duration_minutes) && <p>{[item.duration_minutes ? `${item.duration_minutes} min` : '', item.description].filter(Boolean).join(' · ')}</p>}
          {!(item.resource_type === 'video' && (youtubeId(item.url) || siteVideoBase(item.url))) && item.url && /^https?:\/\//i.test(item.url)
            && <a href={item.url} target="_blank" rel="noreferrer">Ouvrir le contenu<ExternalLink aria-hidden="true"/></a>}
        </div>
      </article>)}
    </div>}
    {admin && <Link className={styles.adminLink} href={`/admin/?bloc=${programBlock(theme)}`}>{media.length ? 'Ajouter un autre contenu' : 'Ajouter la vidéo'}</Link>}
  </div>;
}

function Program({ cycle, previewData }: { cycle: ActiveRseCycle; previewData?: never } | { cycle?: never; previewData: Loaded }) {
  const preview = !cycle;
  const companyId = cycle?.companyId;
  const userId = cycle?.userId;
  const employees = cycle?.company.employee_count ?? null;
  const pillars = cycle?.priorities.map(priority => priority.pillar) ?? [];
  const params = useSearchParams();
  const [data, setData] = useState<Loaded | null>(previewData ?? null);
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [opening, setOpening] = useState<ProgramTheme>(programThemes[0]);
  const saving = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef<string | null>(null);
  const revealTheme = useRef(false);
  const stepsList = useRef<HTMLOListElement>(null);
  const themesList = useRef<HTMLUListElement>(null);

  function revealNextTheme() {
    revealTheme.current = true;
  }

  useEffect(() => {
    if (!companyId || !userId) return;
    let current = true;
    loadProgram(companyId, userId).then(loaded => {
      if (!current) return;
      setData(loaded);
      const currentStep = programPosition(loaded.progress).current;
      setOpening(currentStep ? firstIncompleteTheme(currentStep, loaded, employees) : programSteps[programSteps.length - 1].themes[0]);
    }).catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [companyId, userId, employees]);

  const asked = programSteps.find(item => String(item.id) === params.get('etape'))?.themes[0];
  const requested = programThemes.find(item => item.id === params.get('theme')) ?? asked ?? opening;
  const requestedStep = programSteps.find(item => item.themes.includes(requested)) ?? programSteps[0];
  const journey = programPosition(data?.progress ?? {});
  const locked = !preview && !!data && !canOpenProgramTheme(requestedStep, requested, data, employees);
  const step = locked ? journey.current ?? requestedStep : requestedStep;
  const theme = locked && data ? firstIncompleteTheme(step, data, employees) : requested;

  useEffect(() => {
    if (!data || shown.current === theme.id) return;
    if (shown.current !== null) { setMessage(''); setError(''); }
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

  const progress = progressWithCadrage(data);
  const starting = theme === startTheme;
  const note = startTheme.documents.find(item => item.slug === noteCadrageSlug);
  const cadrageRecorded = hasSavedCadrage(data.cadrage) || (!!note && programDocumentValidated(data, startTheme, note));
  const editable = !preview && journey.current?.id === step.id;
  const checklist = stepChecklist(step, data, employees);
  const pendingThemes = checklist.filter(item => !item.done);
  const pendingActions = cycle && step.id === 1 ? activeCycleActionsPending(cycle.priorities, cycle.actions) : [];
  const currentTheme = checklist.find(item => item.theme === theme)!;
  const { skipped } = currentTheme;
  const position = programThemes.indexOf(theme);
  const previous = programThemes[position - 1];
  const nextTheme = programThemes[position + 1];
  const next = preview || step.themes.includes(nextTheme) ? nextTheme : undefined;
  const canGoNext = !!next && (preview || canOpenProgramTheme(step, next, data, employees));
  const firstDocument = firstProgramDocument(theme);
  const required = skipped ? [] : requiredProgramDocuments(theme, employees);
  const remainingDocuments = theme.documents.filter(item => item !== firstDocument);
  const core = remainingDocuments.filter(item => relevantProgramDocument(item, employees));
  const others = remainingDocuments.filter(item => !relevantProgramDocument(item, employees));
  const visiblePriorities = theme.id === 'priorites' || theme.id === 'plan' ? cycle?.priorities ?? []
    : step.themes[0] === theme ? cycle?.priorities.filter(priority => priority.pillar === step.pillar) ?? [] : [];

  function assertCurrent(current: ProgramEvidence) {
    if (programPosition(current.progress).current?.id !== step.id) {
      throw new Error('Cette étape a été validée depuis votre dernière ouverture. Rechargez la page pour voir la suite.');
    }
  }

  async function save(change: (current: ProgramEvidence) => ProgramProgress, verify?: () => Promise<void>) {
    if (!companyId || !userId || saving.current) return false;
    saving.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (verify) await verify();
      const updated = await saveProgramEvidence(companyId, userId, current => {
        assertCurrent(current);
        return change(current);
      });
      setData(current => current && ({ ...current, ...updated }));
      setMessage('Avancement enregistré.');
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'L’enregistrement a échoué. Vérifiez votre connexion et réessayez.');
      return false;
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  function toggle(key: string, checked: boolean) {
    void save(current => {
      const result = { ...current.progress };
      if (checked) result[key] = new Date().toISOString();
      else delete result[key];
      return result;
    });
  }

  async function validateStep() {
    if (!editable || pendingThemes.length || pendingActions.length || saving.current) return;
    const saved = await save(current => validateProgramStep(step, current, employees), step.id === 1 ? async () => {
      const latest = await loadActiveRseCycle();
      if (latest.companyId !== companyId || !hasProgramDiagnostic(latest.diagnostic, latest.priorities)
        || activeCycleActionsPending(latest.priorities, latest.actions).length > 0) {
        throw new Error('Vérifiez qu’une action est prévue pour chacune des trois priorités.');
      }
    } : undefined);
    if (!saved) return;
    const following = programSteps.find(item => item.id === step.id + 1);
    if (following) {
      revealNextTheme();
      window.history.pushState(null, '', `/demarche/?theme=${following.themes[0].id}`);
    }
  }

  const list = (items: ProgramDocument[], first = false) => <ul className={styles.documents}>
    {items.map(item => {
      const key = documentKey(theme, item);
      const master = masterFor(step.id, item.title);
      return <DocumentItem key={item.title} item={item} master={master && masterHref(master, theme.id) + '&document=' + encodeURIComponent(key)} first={first} required={required.includes(item)} preview={preview}
        status={item.slug && data.documents[item.slug]} validated={programDocumentValidated(data, theme, item)}
        reference={data.progress[key]} proof={data.proofDocuments?.[key]} busy={busy} onValidate={editable && !skipped ? reference => save(current => {
          const result = { ...current.progress };
          if (reference) result[key] = reference;
          else delete result[key];
          return result;
        }) : undefined}/>;
    })}
  </ul>;

  return <>
    {locked && <p className={styles.notice} role="status">L’accès à « {requested.title} » est verrouillé. Terminez d’abord « {theme.title} » et son QCM.</p>}
    {!preview && <div className={styles.progress}>
      <b>{journey.completed} sur {journey.total} étapes validées</b>
      <div aria-hidden="true"><i style={{ width: `${journey.completed / journey.total * 100}%` }}/></div>
    </div>}
    {!preview && !journey.current && <p className={styles.completion}>Les huit étapes sont validées. <Link href="/report/">Ouvrir et télécharger ma stratégie RSE</Link></p>}
    <div className={styles.layout}>
      <nav className={styles.steps} aria-label="Les huit étapes">
        <ol ref={stepsList}>{programSteps.map(item => {
          const done = item.id <= journey.completed;
          const inaccessible = !preview && !!journey.current && item.id > journey.current.id;
          const title = <div><b>{item.title}</b>{!preview && <small>{done ? 'Validée' : inaccessible ? 'Verrouillée' : 'À valider'}</small>}{item.pillar && pillars.includes(item.pillar) && <em>Votre priorité</em>}</div>;
          return <li key={item.id}>{inaccessible
            ? <div className={styles.stepLocked}><span aria-hidden="true"><LockKeyhole/></span>{title}</div>
            : <ThemeLink theme={preview ? item.themes[0] : firstIncompleteTheme(item, data, employees)} preview={preview} aria-current={item === step ? 'step' : undefined} className={done ? styles.stepDone : undefined}>
              <span aria-hidden="true">{done ? <Check/> : item.id}</span>{title}
            </ThemeLink>}</li>;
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
            const result = checklist.find(entry => entry.theme === item)!;
            const done = !preview && (result.done || !editable);
            const canOpen = preview || canOpenProgramTheme(step, item, data, employees);
            return <li key={item.id}>{canOpen ? <ThemeLink theme={item} preview={preview} aria-current={item === theme ? 'true' : undefined}>
              {done && (result.skipped ? <Minus aria-hidden="true"/> : <Check aria-hidden="true"/>)}{item.title}
              {done && <span className={styles.hidden}>{result.skipped ? ', non concerné' : ', terminé'}</span>}
            </ThemeLink> : <span className={styles.themeLocked} aria-disabled="true">
              <LockKeyhole aria-hidden="true"/>{item.title}<span className={styles.hidden}>, verrouillé</span>
            </span>}</li>;
          })}</ul>
        </nav>

        <article key={theme.id}>
          <h3 ref={heading} tabIndex={-1}>{theme.title}</h3>
          <p>{theme.why}</p>
          {starting && editable && next && cycle && <QuickCadrage companyId={cycle.companyId} userId={cycle.userId} cadrage={data.cadrage}
            onSaved={cadrage => setData(current => current && ({
              ...current, cadrage, documents: { ...current.documents, [noteCadrageSlug]: cadrage.status },
            }))}
            next={canGoNext ? <ThemeLink theme={next} className={styles.cadrageButton}>Continuer vers « Écouter son entourage »<ArrowRight aria-hidden="true"/></ThemeLink> : null}/>}

          <section aria-labelledby="comprendre"><h4 id="comprendre">Comprendre</h4>
            <ThemeUnderstanding theme={theme} media={data.media.filter(item => item.journey_block === programBlock(theme))} failed={data.mediaFailed} admin={data.admin}/>
          </section>

          <section aria-labelledby="agir"><h4 id="agir">Agir</h4>
            <p className={styles.actionGoal}>{step.actionGoal}</p>
            {cycle && visiblePriorities.length > 0 && <div className={styles.priorities}>
              <b>Actions issues du diagnostic</b>
              <ul>{visiblePriorities.map(priority => {
                const actions = cycle.actions.filter(action => action.priority_id === priority.id);
                return <li key={priority.id}><strong>{priority.title || priority.pillar}</strong>
                  {actions.length ? <ul>{actions.map(action => <li key={action.id}><Link href={`/actions/#action-${action.id}`}>{action.title}</Link>
                    <small> · {action.status === 'done' ? 'Terminée' : action.owner_name || 'Responsable à préciser'}{action.due_date ? ` · ${new Date(`${action.due_date}T00:00:00`).toLocaleDateString('fr-FR')}` : ''}</small>
                  </li>)}</ul> : <p>Aucune action retenue. <Link href="/diagnostic/#priorites">Choisir une action</Link></p>}
                </li>;
              })}</ul>
              <Link className={styles.more} href="/actions/">Ouvrir le plan d’action<ArrowRight aria-hidden="true"/></Link>
            </div>}
            {!skipped && <ul className={styles.tasks}>{theme.tasks.map((task, index) => {
              if (!preview && starting && index > 0) return null;
              const key = taskKey(theme, index);
              return <li key={key}><label>
                {!preview && <input type="checkbox" disabled={!editable || busy} checked={!!progress[key]} aria-labelledby={`${key}-libelle`} aria-describedby={`${key}-aide`} onChange={event => toggle(key, event.target.checked)}/>}
                <span><b id={`${key}-libelle`}>{task}</b><small id={`${key}-aide`}>{theme.actionGuidance[index]}</small></span>
              </label></li>;
            })}</ul>}
            {starting && editable && !cadrageRecorded && <div className={styles.cadrageGuide}>
              <p>{theme.actionGuidance[1]}</p>
              <p>{theme.actionGuidance[2]}</p>
              <a className={styles.more} href="#cadrage">Revenir au formulaire de cadrage<ArrowRight aria-hidden="true"/></a>
            </div>}
            {!preview && (skipped || canSkipProgramTheme(step, theme, employees)) && <label className={styles.skip}><input type="checkbox" disabled={!editable || busy} checked={!!skipped} onChange={event => toggle(skipKey(theme), event.target.checked)}/><span>Mon entreprise n’est pas concernée par ce thème</span></label>}
            {theme.link && <Link className={styles.more} href={theme.link.href === '/priorities/' ? '/diagnostic/#priorites' : theme.link.href}>{theme.link.label}<ArrowRight aria-hidden="true"/></Link>}
          </section>

          <section aria-labelledby="documents"><h4 id="documents">{starting ? 'Modèles et documents attendus' : 'Vos documents attendus'}</h4>
            <p className={styles.documentsIntro}>{stepDocumentGuides[step.id]}</p>
            {firstDocument && list([firstDocument], true)}
            {core.length > 0 && <><h5 className={styles.documentGroupTitle}>Autres documents à traiter</h5>{list(core)}</>}
            {others.length > 0 && <><h5 className={styles.documentGroupTitle}>Documents complémentaires</h5>{list(others)}</>}
          </section>

          <div className={styles.proof}><FolderCheck aria-hidden="true"/><dl><dt>Preuve à garder</dt><dd>{theme.proof}</dd><dt>Indicateur à suivre</dt><dd>{theme.indicator}</dd></dl></div>

          {cycle ? <ThemeQuiz companyId={cycle.companyId} themeId={theme.id} ready={currentTheme.ready} passedAt={data.quizPasses?.[theme.id]} busy={busy}
            onPassed={date => setData(current => current && ({ ...current, quizPasses: { ...current.quizPasses, [theme.id]: date } }))}/>
            : <QuizPreview themeId={theme.id}/>}

          {!preview && <section className={styles.stageValidation} aria-labelledby="validation-etape">
            <h4 id="validation-etape">{editable ? 'Validation de l’étape' : 'Étape validée'}</h4>
            {editable ? <>
              {pendingThemes.length > 0 && <ul>{pendingThemes.map(({ theme: item, tasks, docs, quizPassed }) => <li key={item.id}>
                {item === theme ? <a href={tasks ? '#agir' : docs.length ? '#documents' : '#qcm-sous-etape'}>{item.title}</a>
                  : canOpenProgramTheme(step, item, data, employees) ? <ThemeLink theme={item} onNavigate={revealNextTheme}>{item.title}</ThemeLink> : <span>{item.title}</span>}
                {' · '}{[tasks ? `${tasks} action${tasks > 1 ? 's' : ''} à confirmer` : '', docs.length ? `${docs.length} document${docs.length > 1 ? 's' : ''} à valider` : '', !quizPassed ? 'QCM à réussir' : ''].filter(Boolean).join(' et ')}
              </li>)}</ul>}
              {pendingActions.length > 0 && <p><Link href="/diagnostic/#priorites">Choisissez une action, un responsable et une échéance pour chacune de vos trois priorités.</Link></p>}
              <button className={styles.validateButton} type="button" onClick={validateStep}
                disabled={busy || pendingThemes.length > 0 || pendingActions.length > 0}>
                {step.id === programSteps.length ? 'Valider la démarche RSE' : `Valider l’étape ${step.id} et continuer`}
              </button>
            </> : <p>Validée le {new Date(data.progress[validStepKey(step)]).toLocaleDateString('fr-FR')}.</p>}
            {error && <p className={styles.validationError} role="alert">{error}</p>}
            {message && <p className={styles.status} role="status">{message}</p>}
          </section>}
          <div className={styles.moves}>
            {previous ? <ThemeLink theme={previous} preview={preview} onNavigate={revealNextTheme}><ArrowLeft aria-hidden="true"/>Thème précédent</ThemeLink> : <span/>}
            {next && (canGoNext
              ? <ThemeLink theme={next} preview={preview} onNavigate={revealNextTheme} className={styles.next}>{next.title}<ArrowRight aria-hidden="true"/></ThemeLink>
              : <span className={styles.nextLocked}><LockKeyhole aria-hidden="true"/>Sous-étape suivante verrouillée</span>)}
          </div>
        </article>
      </div>
    </div>
  </>;
}

function SupervisionPreview() {
  const [data, setData] = useState<Loaded>();
  const [denied, setDenied] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const role = await supabase.rpc('is_lafi_super_admin').abortSignal(controller.signal);
      if (controller.signal.aborted) return;
      if (role.error) throw role.error;
      if (role.data !== true) { setDenied(true); return; }
      const media = await loadProgramMedia();
      if (!controller.signal.aborted) setData({ progress: {}, documents: {}, ...media, admin: true });
    }
    void load().catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);

  if (denied) return <p role="alert">La consultation du parcours est réservée aux super administrateurs.</p>;
  if (failed) return <p role="alert">Impossible de vérifier l’accès à la consultation du parcours. Rechargez la page pour réessayer.</p>;
  if (!data) return <p role="status">Vérification de l’accès au parcours…</p>;

  return <div className="modulePage">
    <div className={styles.head}>
      <Link href="/admin/supervision/">Retour à la super administration</Link>
      <h1>{programTitle}</h1>
      <p>Consultation du parcours · Toutes les étapes et leurs QCM sont accessibles en lecture seule.</p>
    </div>
    <Program previewData={data}/>
  </div>;
}

function CompanyProgramPage() {
  const state = useActiveRseCycle();
  return <div className="modulePage">
    <div className={styles.head}>
      <h1>{programTitle}</h1>
      <p>Après les tâches et les documents requis d’une sous-étape, réussissez son QCM pour débloquer la suivante.</p>
    </div>
    {state.status === 'loading' && <p role="status">Chargement de votre démarche…</p>}
    {state.status === 'error' && <p role="alert">{state.message}</p>}
    {state.status === 'ready' && (hasProgramDiagnostic(state.cycle.diagnostic, state.cycle.priorities)
      ? <Program key={state.cycle.companyId} cycle={state.cycle}/>
      : <p className={styles.notice}>Faites d’abord votre diagnostic pour obtenir vos priorités. <Link href={state.cycle.diagnostic ? '/diagnostic/?nouveau=1' : '/diagnostic/'}>Lancer mon diagnostic</Link></p>)}
  </div>;
}

function ProgramView() {
  const params = useSearchParams();
  return params.get('vue') === 'supervision' ? <SupervisionPreview/> : <CompanyProgramPage/>;
}

export default function ProgramPage() {
  return <Suspense fallback={<p role="status">Chargement de votre démarche…</p>}><ProgramView/></Suspense>;
}
