'use client';

import DocumentPodcast from '../../../components/DocumentPodcast';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import PrivateModelCatalog from '../../../components/PrivateModelCatalog';
import { usePrivateModelIndex } from '../../../components/usePrivateModelIndex';
import MasterDocumentContent from '../../../components/MasterDocumentContent';
import { refreshJourney, useActiveRseCycle } from '../../../components/useActiveRseCycle';
import type { ActiveRseCycle } from '../../../lib/activeRseCycle';
import { fetchMasterDocument } from '../../../lib/privateLibraryCatalog';
import { loadCompanyOrganisation } from '../../../lib/companyOrganisation';
import { noteCadrageSlug } from '../../../lib/noteCadrage';
import { programThemes } from '../../../lib/program';
import { programProofLinks, proofHref, proofThemes, registerGeneratedProof, type ProofDestination } from '../../../lib/generatedProofs';
import { supabase } from '../../../lib/supabase';
import {
  masterVersion, documentIdentity, documentBlocks, masterFields, fieldLabel,
  type MasterDocument, type MasterInfo,
} from '../../../lib/masterDocuments';
import { buildMasterFile, downloadMasterWord, type MasterWord } from '../../../lib/masterWord';
import styles from '../generateur/generator.module.css';

type FieldValues = Record<string, string>;

function PublishCatalog({ onPublished }: { onPublished: () => void }) {
  const [file, setFile] = useState<File>();
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function publish() {
    if (!file || busy) return;
    setBusy(true);
    setStatus('');
    try {
      if (file.size > 2_000_000) throw Error('Le fichier dépasse la taille maximale.');
      const text = await file.text();
      const payload = text.trim().startsWith('[') ? text : text.split('$lafi_release$')[1];
      if (!payload) throw Error('Choisissez le lot produit par l’import des modèles Drive.');
      const rows = JSON.parse(payload) as {
        version: string; id: string; content: MasterDocument | { id: string; models: MasterInfo[] };
      }[];
      if (!Array.isArray(rows) || rows.length !== 107 || new Set(rows.map(row => row.id)).size !== 107
        || rows.some(row => row.version !== masterVersion || row.id !== row.content?.id)) {
        throw Error('Ce fichier ne correspond pas à la version et au nombre de modèles attendus.');
      }
      const index = rows.find(row => row.id === '__index')?.content;
      if (!index || !('models' in index) || !Array.isArray(index.models) || index.models.length !== 106
        || new Set(index.models.map(model => model.id)).size !== 106
        || index.models.some(model => !rows.some(row => row.id === model.id && 'body' in row.content
          && Array.isArray(row.content.body) && row.content.body.length && row.content.title === model.title
          && typeof row.content.why === 'string' && typeof row.content.inputs === 'string' && typeof row.content.check === 'string'))) {
        throw Error('Le fichier ne contient pas les 106 modèles et leurs fiches.');
      }
      const { error } = await supabase.from('rse_document_masters')
        .upsert(rows, { onConflict: 'version,id', ignoreDuplicates: true });
      if (error) throw Error('La publication a échoué. Vérifiez vos droits et l’accès à la base.');
      setStatus('Le catalogue a été publié.');
      onPublished();
    } catch (error) {
      setStatus(error instanceof SyntaxError ? 'Le fichier est invalide.' : error instanceof Error ? error.message : 'La publication a échoué.');
    } finally { setBusy(false); }
  }

  return <section className={styles.card}>
    <h2>Publier le catalogue privé</h2>
    <p>Importer le fichier généré depuis la version Drive approuvée.</p>
    <label>Fichier d’import des modèles<input type="file" accept=".json,.sql,application/json" onChange={event => {
      setFile(event.target.files?.[0]);
      setStatus('');
    }}/></label>
    <button className="button" type="button" disabled={!file || busy} onClick={publish}>
      {busy ? 'Publication…' : 'Publier les modèles'}
    </button>
    {status && <p role="status">{status}</p>}
  </section>;
}

async function loadMaster(modelId: string, cycle: ActiveRseCycle, signal: AbortSignal) {
  const [master, company, organisation, cadrage, actions] = await Promise.all([
    fetchMasterDocument(modelId, signal),
    supabase.from('companies').select('siret, name, sector, employee_count')
      .eq('id', cycle.companyId).abortSignal(signal).maybeSingle(),
    loadCompanyOrganisation(cycle.companyId, signal),
    supabase.from('template_workspaces').select('values').eq('company_id', cycle.companyId)
      .eq('resource_slug', noteCadrageSlug).abortSignal(signal).maybeSingle(),
    supabase.from('actions').select('id,title').eq('company_id', cycle.companyId).order('title').abortSignal(signal),
  ]);
  if (company.error || cadrage.error || actions.error) throw Error('Impossible de charger les données de votre entreprise.');
  const model = master;
  const note = (cadrage.data?.values ?? {}) as FieldValues;
  const { diagnostic } = cycle;
  const name = company.data?.name ?? cycle.company.name ?? '';
  const siret = company.data?.siret ?? '';
  const priorities = cycle.priorities.map(p => p.title).join(', ');
  const singleProcess = organisation.processes.length === 1 ? organisation.processes[0] : undefined;
  const processSummary = organisation.processes.map(p => [p.name, p.owner, p.scope, p.followUp].filter(Boolean).join(' — ')).join('\n');
  const fromCompany: FieldValues = {
    nom_entreprise: name, siren: /^\d{14}$/.test(siret) ? siret.slice(0, 9) : '', siret,
    activites: company.data?.sector ?? '', secteur: company.data?.sector ?? '',
    effectif: company.data?.employee_count?.toString() ?? '',
    responsable: organisation.referent, responsable_processus: singleProcess?.owner ?? '',
    processus: singleProcess?.name ?? '', processus_responsable_suivi: processSummary,
    suivi_et_relais: singleProcess?.followUp ?? '',
  };
  const defaults: FieldValues = {
    ...fromCompany,
    perimetre: note['Périmètre de la démarche'] ?? '',
    responsable: note['Référent RSE'] || fromCompany.responsable,
    motifs_et_attentes: note['Motivations principales'] ?? '',
    priorites: priorities, priorites_retenues: priorities,
    resultat_diagnostic: diagnostic ? diagnostic.score + '/100' : '',
    bareme_et_version: diagnostic?.ranking_version ?? '',
    version: '1.0',
    date: new Intl.DateTimeFormat('fr-FR').format(new Date()),
  };
  return { model, defaults, fromCompany, processes: organisation.processes, actions: (actions.data ?? []) as { id: string; title: string }[] };
}

function Editor({ info, cycle, theme, actionId, documentKey, actionReturn }: {
  info: MasterInfo; cycle: ActiveRseCycle; theme?: string; actionId?: string; documentKey?: string; actionReturn?: string;
}) {
  const [work, setWork] = useState<Awaited<ReturnType<typeof loadMaster>>>();
  const [fields, setFields] = useState<FieldValues>({});
  const [failure, setFailure] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [message, setMessage] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [selection, setSelection] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [savedProof, setSavedProof] = useState('');
  const [saveError, setSaveError] = useState('');
  const pending = useRef<{ id: string; file: File; target: ProofDestination }>();
  const inFlight = useRef(false);
  const links = useMemo(() => programProofLinks(info.id), [info.id]);

  useEffect(() => {
    const controller = new AbortController();
    loadMaster(info.id, cycle, controller.signal).then(result => {
      if (!controller.signal.aborted) { setFields(result.defaults); setWork(result); }
    }).catch(error => {
      if (!controller.signal.aborted) setFailure(error instanceof Error ? error.message : 'Le modèle n’a pas pu être chargé.');
    });
    return () => controller.abort();
  }, [info.id, cycle, attempt]);

  const keys = useMemo(() => work ? masterFields(work.model) : [], [work]);
  if (failure) return <p role="alert">{failure} <button type="button" className="button" onClick={() => { setFailure(''); setAttempt(i => i + 1); }}>Réessayer</button></p>;
  if (!work) return <p role="status">Chargement du modèle…</p>;

  const required = ['nom_entreprise', 'perimetre', 'responsable', 'version', 'date'];
  const missing = keys.filter(key => !fields[key]?.trim());
  const ready = reviewed && required.every(key => fields[key]?.trim());
  const blocks = documentBlocks(work.model.body, fields);
  const path = theme ? '/demarche/?theme=' + encodeURIComponent(theme) + '#documents' : actionReturn ?? '/library/#modeles-rse';

  const actionOptions = work.actions.map(action => ({
    key: 'action:' + action.id, label: action.title, destination: { actionId: action.id },
  }));
  const stepOptions = proofThemes.map(({ theme, step, label }) => ({
    key: 'theme:' + theme.id, label, destination: { theme: theme.id, pillar: step.pillar },
  }));
  const expected = links.find(link => link.key === documentKey && link.destination.theme === theme);
  const fromAction = actionOptions.find(option => option.destination.actionId === actionId);
  const fromTheme = stepOptions.find(option => option.destination.theme === theme);
  const current = selection ?? fromAction?.key ?? expected?.key ?? fromTheme?.key ?? '';
  const choice = [...actionOptions, ...links, ...stepOptions].find(option => option.key === current);
  const locked = Boolean(pending.current || savedProof);
  const attachmentLocked = Boolean(fromAction || expected || fromTheme);

  function word(draft: boolean): MasterWord {
    return {
      title: work!.model.title, company: fields.nom_entreprise?.trim() || 'Entreprise',
      draft, identity: documentIdentity(fields), blocks,
    };
  }

  function downloadDraft() {
    try {
      downloadMasterWord(word(true));
      setMessage('Le brouillon a été généré.');
    } catch { setMessage('Le téléchargement a échoué. Réessayez.'); }
  }

  async function createProof() {
    if (inFlight.current || savedProof || !choice || (!ready && !pending.current)) return;
    inFlight.current = true;
    setSaving(true);
    setSaveError('');
    setMessage('');
    try {
      const job = pending.current ?? { id: crypto.randomUUID(), file: buildMasterFile(word(false)), target: choice.destination };
      pending.current = job;
      const id = await registerGeneratedProof(cycle.companyId, info.id, job.id, job.file, job.target);
      pending.current = undefined;
      setSavedProof(id);
      refreshJourney();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'La preuve n’a pas pu être enregistrée. Réessayez.');
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  return <>
    <section className={styles.card}>
      <h2>Pourquoi ce document ?</h2>
      <p>{work.model.why}</p>
      <h3>Données à reprendre et à compléter</h3><p>{work.model.inputs}</p>
      <h3>Validation et preuves à conserver</h3><p>{work.model.check}</p>
      <DocumentPodcast modelId={info.id}/>
      {work.model.links?.map(([label, url]) => url.startsWith('https://')
        && <p key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></p>)}
    </section>
    <div className={styles.workspace}>
      <section className={styles.card}>
        <h2>Modèle à personnaliser</h2>
        <p>Les données disponibles sont reprises depuis <Link href="/company/">Mon entreprise</Link> et le cadrage. Chaque champ reste modifiable dans ce document.</p>
        {work.processes.length > 1 && keys.some(key => ['processus', 'responsable_processus', 'suivi_et_relais'].includes(key)) &&
          <label>Reprendre un processus de Mon entreprise
            <select defaultValue="" disabled={locked} onChange={event => {
              const process = work.processes.find(item => item.id === event.target.value);
              if (!process) return;
              setFields(current => ({ ...current, processus: process.name, responsable_processus: process.owner, suivi_et_relais: process.followUp }));
              setReviewed(false);
            }}>
              <option value="">Choisir un processus</option>
              {work.processes.map(process => <option key={process.id} value={process.id}>{process.name}</option>)}
            </select>
          </label>}
        <div className={styles.fields}>
          {keys.filter(key => showAll || !work.defaults[key] || required.includes(key)).map(key => (
            <label key={key}>{fieldLabel(key)}
              {work.fromCompany[key] && <small>Mon entreprise</small>}
              <textarea rows={2} style={{width: '100%', minWidth: 0, font: 'inherit'}} maxLength={3000}
                value={fields[key] ?? ''} readOnly={locked} onChange={event => {
                  const value = event.target.value;
                  setFields(current => ({ ...current, [key]: value }));
                  setReviewed(false);
                }}/>
            </label>
          ))}
        </div>
        <button type="button" className="button" onClick={() => setShowAll(value => !value)}>
          {showAll ? 'Masquer les autres champs préremplis' : 'Afficher tous les champs'}
        </button>
      </section>
      <section className={styles.card}>
        <h2 id="document-attendu">Document attendu</h2>
        <p>{missing.length ? missing.length + ' champs restent à examiner. Vous pouvez aussi compléter le document après téléchargement.' : 'Tous les champs du modèle sont renseignés.'}</p>
        <details><summary>Aperçu du document</summary>
          <MasterDocumentContent title={work.model.title} identity={documentIdentity(fields)} blocks={blocks}/>
        </details>
        {attachmentLocked ? <p><b>Rattachement</b> · {choice?.label}</p> : <label>Rattacher la preuve
          <select value={current} disabled={locked} onChange={event => setSelection(event.target.value)}>
            <option value="">Choisir une action ou une étape</option>
            {actionOptions.length > 0 && <optgroup label="Plan d’action">{actionOptions.map(option =>
              <option key={option.key} value={option.key}>{option.label}</option>)}</optgroup>}
            {links.length > 0 && <optgroup label="Documents attendus pour ce modèle">{links.map(option =>
              <option key={option.key} value={option.key}>{option.label}</option>)}</optgroup>}
            <optgroup label="Étapes de la démarche">{stepOptions.map(option =>
              <option key={option.key} value={option.key}>{option.label}</option>)}</optgroup>
          </select>
        </label>}
        <label className={styles.check}><input type="checkbox" disabled={locked} checked={reviewed} onChange={event => setReviewed(event.target.checked)}/>
          J’ai relu les informations et identifié les champs à compléter dans le document.</label>
        <div className={styles.buttons}>
          <button type="button" className="button" onClick={downloadDraft}>Télécharger le brouillon</button>
          {!savedProof && <button type="button" className="button" disabled={saving || !choice || (!ready && !pending.current)} onClick={createProof}>
            {saving ? 'Enregistrement…' : pending.current ? 'Réessayer l’enregistrement' : 'Créer la preuve'}
          </button>}
          {savedProof && <Link className="button" href={proofHref(savedProof)}>Ouvrir dans Mes preuves</Link>}
          <Link className="button" href={path}>{theme ? 'Revenir à la démarche' : actionReturn ? 'Revenir au plan d’action' : 'Revenir aux modèles'}</Link>
        </div>
        {message && <p role="status">{message}</p>}
        {saveError && <p role="alert">{saveError}</p>}
        {savedProof && <p role="status">Le document est enregistré dans Mes preuves et attend sa validation.</p>}
      </section>
    </div>
  </>;
}

function LibraryModels() {
  const params = useSearchParams();
  const state = useActiveRseCycle();
  const [refresh, setRefresh] = useState(0);
  const [admin, setAdmin] = useState(false);
  const catalog = usePrivateModelIndex(state.status === 'ready', refresh);
  const masters = catalog?.models;
  const failed = catalog?.error;
  const userId = state.status === 'ready' ? state.cycle.userId : null;
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    supabase.from('platform_admins').select('user_id').eq('user_id', userId)
      .abortSignal(controller.signal).maybeSingle().then(({ data }) => {
        if (!controller.signal.aborted) setAdmin(!!data);
      });
    return () => controller.abort();
  }, [userId]);
  const requested = params.get('modele');
  const actionId = params.get('action') ?? '';
  const actionAnchor = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(actionId) ? '#action-' + actionId : '';
  const requestedDocument = params.get('document') ?? undefined;
  const actionReturn = params.get('depuis') === 'plan' ? '/actions/' + actionAnchor : undefined;
  const selected = masters?.find(model => model.id === requested);
  const theme = programThemes.find(item => item.id === params.get('theme'))?.id;

  return <main className={`modulePage ${styles.root}`}>
    <div className="moduleHead">
      <Link href="/library/">Bibliothèque de modèles</Link>
      <h1>{selected?.title ?? 'Bibliothèque de modèles'}</h1>
      {selected && <p>{selected.group}</p>}
    </div>
    {state.status === 'ready' && selected
      ? <Editor key={[state.cycle.companyId, selected.id, theme, requestedDocument, actionId].join(':')} info={selected} cycle={state.cycle}
          theme={theme} actionId={actionAnchor ? actionId : undefined} documentKey={requestedDocument} actionReturn={actionReturn}/>
      : state.status === 'error' ? <p role="alert">{state.message}</p>
      : failed ? <>
        <p role="alert">Le catalogue des modèles n’est pas disponible pour le moment.{' '}
          <button type="button" className="button" onClick={() => { setRefresh(value => value + 1); }}>Réessayer</button></p>
        {admin && <PublishCatalog onPublished={() => { setRefresh(value => value + 1); }}/>}
      </>
      : !masters ? <p role="status">Chargement des modèles…</p>
      : <>
        {requested && <p role="status">Ce modèle n’existe pas. Choisissez un modèle du catalogue.</p>}
        <PrivateModelCatalog models={masters}/>
      </>}
  </main>;
}

export default function ModelPage() {
  return <Suspense fallback={<p role="status">Chargement des modèles…</p>}><LibraryModels/></Suspense>;
}
