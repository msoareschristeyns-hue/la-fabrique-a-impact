'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useActiveRseCycle } from '../../../components/useActiveRseCycle';
import type { ActiveRseCycle } from '../../../lib/activeRseCycle';
import { loadCompanyOrganisation } from '../../../lib/companyOrganisation';
import { noteCadrageSlug } from '../../../lib/noteCadrage';
import { programThemes } from '../../../lib/program';
import { supabase } from '../../../lib/supabase';
import {
  masterHref, masterVersion, masterIdentity, masterFields, fillMasterField, fieldLabel,
  type MasterDocument, type MasterInfo,
} from '../../../lib/masterDocuments';
import { downloadMasterWord, type MasterWord } from '../../../lib/masterWord';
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
      const payload = text.trim().startsWith('[') ? text : text.split('$lafi_releasemodelId: string, cycle: ActiveRseCycle, signal: AbortSignal) {
  const [master, company, organisation, cadrage] = await Promise.all([
    supabase.from('rse_document_masters').select('content').eq('id', modelId)
      .eq('version', masterVersion).abortSignal(signal).maybeSingle(),
    supabase.from('companies').select('siret, name, sector, employee_count')
      .eq('id', cycle.companyId).abortSignal(signal).maybeSingle(),
    loadCompanyOrganisation(cycle.companyId, signal),
    supabase.from('template_workspaces').select('values').eq('company_id', cycle.companyId)
      .eq('resource_slug', noteCadrageSlug).abortSignal(signal).maybeSingle(),
  ]);
  if (master.error || company.error || cadrage.error) throw Error('Impossible de charger le modèle et les données de votre entreprise.');
  const model = master.data?.content as MasterDocument | undefined;
  if (!model || model.id !== modelId || !Array.isArray(model.body)) throw Error('Ce modèle n’est pas encore publié.');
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
  return { model, defaults, fromCompany, processes: organisation.processes };
}

function documentBlocks(lines: string[], fields: FieldValues): MasterWord['blocks'] {
  const blocks: MasterWord['blocks'] = [];
  let table: string[][] | undefined;
  for (const line of lines) {
    const text = fillMasterField(line.slice(2), fields);
    if (line.startsWith('~ ') && table) {
      table.push(line.slice(2).split('|').map(cell => fillMasterField(cell, fields)));
      continue;
    }
    table = undefined;
    if (line.startsWith('# ')) {
      table = [line.slice(2).split('|').map(cell => fillMasterField(cell, fields))];
      blocks.push({ rows: table });
    } else if (line.startsWith('= ')) blocks.push({ heading: text });
    else blocks.push({ text: fillMasterField(line, fields) });
  }
  return blocks;
}

function Editor({ info, cycle, theme }: { info: MasterInfo; cycle: ActiveRseCycle; theme?: string }) {
  const [work, setWork] = useState<Awaited<ReturnType<typeof loadMaster>>>();
  const [fields, setFields] = useState<FieldValues>({});
  const [failure, setFailure] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [message, setMessage] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [reviewed, setReviewed] = useState(false);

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
  const path = theme ? '/demarche/?theme=' + encodeURIComponent(theme) + '#documents' : '/library/modeles/';

  function download(final: boolean) {
    if (final && !ready) return;
    try {
      downloadMasterWord({
        title: work!.model.title, company: fields.nom_entreprise?.trim() || 'Entreprise',
        draft: !final, identity: masterIdentity.map(([label, value]) => [label, fillMasterField(value, fields)]),
        blocks,
      });
      setMessage(final ? 'Le document attendu a été généré. Conservez sa référence pour la validation de l’étape.' : 'Le brouillon Word a été généré.');
    } catch { setMessage('Le téléchargement a échoué. Réessayez.'); }
  }

  return <>
    <section className={styles.card}>
      <h2>Pourquoi ce document ?</h2>
      <p>{work.model.why}</p>
      <h3>Données à reprendre et à compléter</h3><p>{work.model.inputs}</p>
      <h3>Validation et preuves à conserver</h3><p>{work.model.check}</p>
      {work.model.links?.map(([label, url]) => url.startsWith('https://')
        && <p key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></p>)}
    </section>
    <div className={styles.workspace}>
      <section className={styles.card}>
        <h2>Modèle à personnaliser</h2>
        <p>Les données disponibles sont reprises depuis <Link href="/company/">Mon entreprise</Link> et le cadrage. Chaque champ reste modifiable dans ce document.</p>
        {work.processes.length > 1 && keys.some(key => ['processus', 'responsable_processus', 'suivi_et_relais'].includes(key)) &&
          <label>Reprendre un processus de Mon entreprise
            <select defaultValue="" onChange={event => {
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
                value={fields[key] ?? ''} onChange={event => {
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
        <p>{missing.length ? missing.length + ' champs restent à examiner. Vous pouvez aussi compléter le Word après téléchargement.' : 'Tous les champs du modèle sont renseignés.'}</p>
        <details><summary>Aperçu du document</summary>
          {blocks.map((block, i) => 'heading' in block ? <h3 key={i}>{block.heading}</h3>
            : 'text' in block ? <p key={i} style={{whiteSpace: 'pre-wrap'}}>{block.text}</p>
            : <div key={i} className={styles.scroll}><table>
              <thead><tr>{block.rows[0].map((cell, j) => <th key={j} scope="col">{cell}</th>)}</tr></thead>
              <tbody>{block.rows.slice(1).map((row, j) => <tr key={j}>{row.map((cell, k) => <td key={k}>{cell}</td>)}</tr>)}</tbody>
            </table></div>)}
        </details>
        <label className={styles.check}><input type="checkbox" checked={reviewed} onChange={event => setReviewed(event.target.checked)}/>
          J’ai relu les informations et identifié les champs à compléter dans Word.</label>
        <div className={styles.buttons}>
          <button type="button" className="button" onClick={() => download(false)}>Télécharger le brouillon Word</button>
          <button type="button" className="button" disabled={!ready} onClick={() => download(true)}>Générer le document attendu</button>
          <Link className="button" href={path}>{theme ? 'Revenir valider dans la démarche' : 'Revenir aux modèles'}</Link>
        </div>
        {message && <p role="status">{message}</p>}
      </section>
    </div>
  </>;
}

function LibraryModels() {
  const params = useSearchParams();
  const state = useActiveRseCycle();
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState('');
  const [masters, setMasters] = useState<MasterInfo[]>();
  const [failed, setFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [admin, setAdmin] = useState(false);
  const ready = state.status === 'ready';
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
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    async function load() {
      const { data, error } = await supabase.from('rse_document_masters').select('content')
        .eq('version', masterVersion).eq('id', '__index').abortSignal(controller.signal).maybeSingle();
      const index = data?.content as { models?: MasterInfo[] } | null;
      if (controller.signal.aborted) return;
      if (error || !index?.models?.length) setFailed(true);
      else setMasters(index.models);
    }
    load().catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [ready, refresh]);
  const requested = params.get('modele');
  const selected = masters?.find(model => model.id === requested);
  const theme = programThemes.find(item => item.id === params.get('theme'))?.id;
  const searchable = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const list = (masters ?? []).filter(model => (!collection || model.collection === collection)
    && searchable(model.title + ' ' + model.group).includes(searchable(query.trim())));

  return <main className={`modulePage ${styles.root}`}>
    <div className="moduleHead">
      <Link href="/library/">Bibliothèque de modèles</Link>
      <h1>{selected?.title ?? 'Générateur de documents'}</h1>
      {selected && <p>{selected.group}</p>}
    </div>
    {state.status === 'ready' && selected
      ? <Editor key={state.cycle.companyId + ':' + selected.id} info={selected} cycle={state.cycle} theme={theme}/>
      : state.status === 'error' ? <p role="alert">{state.message}</p>
      : failed ? <>
        <p role="alert">Le catalogue des modèles n’est pas disponible pour le moment.{' '}
          <button type="button" className="button" onClick={() => { setFailed(false); setRefresh(value => value + 1); }}>Réessayer</button></p>
        {admin && <PublishCatalog onPublished={() => { setFailed(false); setRefresh(value => value + 1); }}/>}
        <Link className="button" href="/library/generateur/">Ouvrir les autres modèles Word</Link>
      </>
      : !masters ? <p role="status">Chargement des modèles…</p>
      : <section className={styles.card}>
        {requested && <p role="status">Ce modèle n’existe pas. Choisissez un modèle du catalogue.</p>}
        <div className={styles.fields}>
          <label>Rechercher un modèle<input type="search" value={query} onChange={event => setQuery(event.target.value)}/></label>
          <label>Collection<select value={collection} onChange={event => setCollection(event.target.value)}>
            <option value="">Tous les modèles</option><option value="parcours">Démarche pas à pas</option>
            <option value="bibliotheque">Modèles complémentaires</option>
          </select></label>
        </div>
        <p role="status">{list.length} modèles</p>
        <ul>{list.map(model => <li key={model.id}><Link href={masterHref(model.id)}>{model.title}</Link> · {model.group}</li>)}</ul>
      </section>}
  </main>;
}

export default function ModelPage() {
  return <Suspense fallback={<p role="status">Chargement des modèles…</p>}><LibraryModels/></Suspense>;
}
)[1];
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
  const [master, company, organisation, cadrage] = await Promise.all([
    supabase.from('rse_document_masters').select('content').eq('id', modelId)
      .eq('version', masterVersion).abortSignal(signal).maybeSingle(),
    supabase.from('companies').select('siret, name, sector, employee_count')
      .eq('id', cycle.companyId).abortSignal(signal).maybeSingle(),
    loadCompanyOrganisation(cycle.companyId, signal),
    supabase.from('template_workspaces').select('values').eq('company_id', cycle.companyId)
      .eq('resource_slug', noteCadrageSlug).abortSignal(signal).maybeSingle(),
  ]);
  if (master.error || company.error || cadrage.error) throw Error('Impossible de charger le modèle et les données de votre entreprise.');
  const model = master.data?.content as MasterDocument | undefined;
  if (!model || model.id !== modelId || !Array.isArray(model.body)) throw Error('Ce modèle n’est pas encore publié.');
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
  return { model, defaults, fromCompany, processes: organisation.processes };
}

function documentBlocks(lines: string[], fields: FieldValues): MasterWord['blocks'] {
  const blocks: MasterWord['blocks'] = [];
  let table: string[][] | undefined;
  for (const line of lines) {
    const text = fillMasterField(line.slice(2), fields);
    if (line.startsWith('~ ') && table) {
      table.push(line.slice(2).split('|').map(cell => fillMasterField(cell, fields)));
      continue;
    }
    table = undefined;
    if (line.startsWith('# ')) {
      table = [line.slice(2).split('|').map(cell => fillMasterField(cell, fields))];
      blocks.push({ rows: table });
    } else if (line.startsWith('= ')) blocks.push({ heading: text });
    else blocks.push({ text: fillMasterField(line, fields) });
  }
  return blocks;
}

function Editor({ info, cycle, theme }: { info: MasterInfo; cycle: ActiveRseCycle; theme?: string }) {
  const [work, setWork] = useState<Awaited<ReturnType<typeof loadMaster>>>();
  const [fields, setFields] = useState<FieldValues>({});
  const [failure, setFailure] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [message, setMessage] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [reviewed, setReviewed] = useState(false);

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
  const path = theme ? '/demarche/?theme=' + encodeURIComponent(theme) + '#documents' : '/library/modeles/';

  function download(final: boolean) {
    if (final && !ready) return;
    try {
      downloadMasterWord({
        title: work!.model.title, company: fields.nom_entreprise?.trim() || 'Entreprise',
        draft: !final, identity: masterIdentity.map(([label, value]) => [label, fillMasterField(value, fields)]),
        blocks,
      });
      setMessage(final ? 'Le document attendu a été généré. Conservez sa référence pour la validation de l’étape.' : 'Le brouillon Word a été généré.');
    } catch { setMessage('Le téléchargement a échoué. Réessayez.'); }
  }

  return <>
    <section className={styles.card}>
      <h2>Pourquoi ce document ?</h2>
      <p>{work.model.why}</p>
      <h3>Données à reprendre et à compléter</h3><p>{work.model.inputs}</p>
      <h3>Validation et preuves à conserver</h3><p>{work.model.check}</p>
      {work.model.links?.map(([label, url]) => url.startsWith('https://')
        && <p key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></p>)}
    </section>
    <div className={styles.workspace}>
      <section className={styles.card}>
        <h2>Modèle à personnaliser</h2>
        <p>Les données disponibles sont reprises depuis <Link href="/company/">Mon entreprise</Link> et le cadrage. Chaque champ reste modifiable dans ce document.</p>
        {work.processes.length > 1 && keys.some(key => ['processus', 'responsable_processus', 'suivi_et_relais'].includes(key)) &&
          <label>Reprendre un processus de Mon entreprise
            <select defaultValue="" onChange={event => {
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
                value={fields[key] ?? ''} onChange={event => {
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
        <p>{missing.length ? missing.length + ' champs restent à examiner. Vous pouvez aussi compléter le Word après téléchargement.' : 'Tous les champs du modèle sont renseignés.'}</p>
        <details><summary>Aperçu du document</summary>
          {blocks.map((block, i) => 'heading' in block ? <h3 key={i}>{block.heading}</h3>
            : 'text' in block ? <p key={i} style={{whiteSpace: 'pre-wrap'}}>{block.text}</p>
            : <div key={i} className={styles.scroll}><table>
              <thead><tr>{block.rows[0].map((cell, j) => <th key={j} scope="col">{cell}</th>)}</tr></thead>
              <tbody>{block.rows.slice(1).map((row, j) => <tr key={j}>{row.map((cell, k) => <td key={k}>{cell}</td>)}</tr>)}</tbody>
            </table></div>)}
        </details>
        <label className={styles.check}><input type="checkbox" checked={reviewed} onChange={event => setReviewed(event.target.checked)}/>
          J’ai relu les informations et identifié les champs à compléter dans Word.</label>
        <div className={styles.buttons}>
          <button type="button" className="button" onClick={() => download(false)}>Télécharger le brouillon Word</button>
          <button type="button" className="button" disabled={!ready} onClick={() => download(true)}>Générer le document attendu</button>
          <Link className="button" href={path}>{theme ? 'Revenir valider dans la démarche' : 'Revenir aux modèles'}</Link>
        </div>
        {message && <p role="status">{message}</p>}
      </section>
    </div>
  </>;
}

function LibraryModels() {
  const params = useSearchParams();
  const state = useActiveRseCycle();
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState('');
  const [masters, setMasters] = useState<MasterInfo[]>();
  const [failed, setFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const ready = state.status === 'ready';
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    async function load() {
      const { data, error } = await supabase.from('rse_document_masters').select('content')
        .eq('version', masterVersion).eq('id', '__index').abortSignal(controller.signal).maybeSingle();
      const index = data?.content as { models?: MasterInfo[] } | null;
      if (controller.signal.aborted) return;
      if (error || !index?.models?.length) setFailed(true);
      else setMasters(index.models);
    }
    load().catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [ready, refresh]);
  const requested = params.get('modele');
  const selected = masters?.find(model => model.id === requested);
  const theme = programThemes.find(item => item.id === params.get('theme'))?.id;
  const searchable = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const list = (masters ?? []).filter(model => (!collection || model.collection === collection)
    && searchable(model.title + ' ' + model.group).includes(searchable(query.trim())));

  return <main className={`modulePage ${styles.root}`}>
    <div className="moduleHead">
      <Link href="/library/">Bibliothèque de modèles</Link>
      <h1>{selected?.title ?? 'Générateur de documents'}</h1>
      {selected && <p>{selected.group}</p>}
    </div>
    {state.status === 'ready' && selected
      ? <Editor key={state.cycle.companyId + ':' + selected.id} info={selected} cycle={state.cycle} theme={theme}/>
      : state.status === 'error' ? <p role="alert">{state.message}</p>
      : failed ? <p role="alert">Le catalogue des modèles n’est pas disponible pour le moment.{' '}
        <button type="button" className="button" onClick={() => { setFailed(false); setRefresh(value => value + 1); }}>Réessayer</button></p>
      : !masters ? <p role="status">Chargement des modèles…</p>
      : <section className={styles.card}>
        {requested && <p role="status">Ce modèle n’existe pas. Choisissez un modèle du catalogue.</p>}
        <div className={styles.fields}>
          <label>Rechercher un modèle<input type="search" value={query} onChange={event => setQuery(event.target.value)}/></label>
          <label>Collection<select value={collection} onChange={event => setCollection(event.target.value)}>
            <option value="">Tous les modèles</option><option value="parcours">Démarche pas à pas</option>
            <option value="bibliotheque">Modèles complémentaires</option>
          </select></label>
        </div>
        <p role="status">{list.length} modèles</p>
        <ul>{list.map(model => <li key={model.id}><Link href={masterHref(model.id)}>{model.title}</Link> · {model.group}</li>)}</ul>
      </section>}
  </main>;
}

export default function ModelPage() {
  return <Suspense fallback={<p role="status">Chargement des modèles…</p>}><LibraryModels/></Suspense>;
}
