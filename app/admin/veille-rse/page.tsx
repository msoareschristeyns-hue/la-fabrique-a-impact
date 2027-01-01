'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../../../lib/supabase';
import { watchItems } from '../../../lib/rseWatch';
import {
  readWatchBatch, readWatchDocument, readWatchDraft, watchCategory, watchColumns, watchDocument,
  watchDraftId, watchFieldNames, watchFields, watchOptionalFields, watchSourceUrl, watchTable,
  type WatchEntry, type WatchStatus,
} from '../../../lib/rseWatchEditorial';
import styles from './page.module.css';

const statusLabels: Record<WatchStatus, string> = { draft: 'À valider', published: 'Publiée', archived: 'Écartée' };
const initialSources = new Set(watchItems.map(item => watchSourceUrl(item.source.url)));

async function loadEntries() {
  const { data, error } = await supabase.from(watchTable).select(watchColumns).eq('category', watchCategory).order('updated_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).flatMap(readWatchDocument).sort((a, b) => b.source_date!.localeCompare(a.source_date!));
}

export default function WatchAdministration() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [entries, setEntries] = useState<WatchEntry[]>([]);
  const [selected, setSelected] = useState<WatchEntry | null>(null);
  const [filter, setFilter] = useState<WatchStatus>('draft');
  const [json, setJson] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [problem, setProblem] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function initialize() {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) return false;
      const { data, error } = await supabase.from('platform_admins').select('user_id').eq('user_id', user.id).maybeSingle();
      if (error) throw error;
      return Boolean(data);
    }
    void initialize().then(async admin => {
      if (cancelled) return;
      setAllowed(admin);
      if (!admin) return;
      const rows = await loadEntries();
      if (!cancelled) setEntries(rows);
    }).catch(() => {
      if (!cancelled) setProblem('Impossible de charger la veille. Actualisez la page pour réessayer.');
    });
    return () => { cancelled = true; };
  }, []);

  async function importDrafts(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setProblem('');
    setNotice('');
    try {
      const valid = readWatchBatch(json);
      const unique = [...new Map(valid.map(draft => [draft.source_url, draft])).values()]
        .filter(draft => !initialSources.has(draft.source_url!));
      const documents = await Promise.all(unique.map(async draft => ({
        ...watchDocument(draft, 'draft'), id: await watchDraftId(draft.source_url!),
      })));
      const result = documents.length
        ? await supabase.from(watchTable).upsert(documents, { onConflict: 'id', ignoreDuplicates: true }).select('id')
        : { data: [], error: null };
      if (result.error) {
        setProblem('Impossible d’importer les fiches. Réessayez.');
        return;
      }
      const added = result.data?.length ?? 0;
      setJson('');
      setSelected(null);
      setFilter('draft');
      setNotice(added + ' brouillon(s) ajouté(s), ' + (valid.length - added) + ' doublon(s) ignoré(s).');
      try {
        setEntries(await loadEntries());
      } catch {
        setProblem('Les fiches ont été importées. Actualisez la page pour les afficher.');
      }
    } catch (error) {
      setProblem(error instanceof SyntaxError ? 'Le texte ne correspond pas à un tableau JSON valide.'
        : error instanceof Error ? error.message : 'L’import a échoué.');
    } finally {
      setBusy(false);
    }
  }

  async function saveReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || busy) return;
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const target = button instanceof HTMLButtonElement ? button.value : '';
    const status = target === 'published' || target === 'archived' || target === 'draft' ? target : selected.status;
    setBusy(true);
    setProblem('');
    setNotice('');
    try {
      const fields = readWatchDraft(selected);
      const updatedAt = new Date(Math.max(Date.now(), Date.parse(selected.revision) + 1)).toISOString();
      const { data, error } = await supabase.from(watchTable)
        .update({ ...watchDocument(fields, status), updated_at: updatedAt })
        .eq('id', selected.id).eq('category', watchCategory).eq('updated_at', selected.revision)
        .select(watchColumns).maybeSingle();
      if (error) {
        setProblem(error.code === '23505' ? 'Une autre fiche utilise déjà cette source.' : 'Impossible d’enregistrer la fiche.');
        return;
      }
      const saved = data && readWatchDocument(data)[0];
      if (!saved) {
        setProblem('Cette fiche a été modifiée ailleurs. Actualisez la page avant de reprendre.');
        return;
      }
      setEntries(current => current.map(row => row.id === saved.id ? saved : row));
      setSelected(status === selected.status ? saved : null);
      setNotice(status === 'published' ? 'Fiche publiée dans la Veille RSE.'
        : status === 'archived' ? 'Fiche écartée.' : 'Brouillon enregistré.');
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'La fiche n’a pas pu être enregistrée.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="modulePage">
    <header className="moduleHead">
      <Link href="/admin/">Administration</Link>
      <h1>Administrer la veille RSE</h1>
    </header>
    {problem && <p role="alert">{problem}</p>}
    {notice && <p role="status">{notice}</p>}
    {allowed === null && !problem && <p role="status">Vérification des droits…</p>}
    {allowed === false && <p>Cette page est réservée aux administrateurs de la plateforme.</p>}
    {allowed && <>
      <details className={styles.card}>
        <summary>Importer les brouillons de veille</summary>
        <form className={styles.form} onSubmit={importDrafts}>
          <label>Fiches de veille au format JSON
            <textarea required rows={7} maxLength={150000} value={json} onChange={event => setJson(event.target.value)} />
          </label>
          <div><button type="submit" className="button" disabled={busy}>Importer en brouillon</button></div>
        </form>
      </details>
      <div className={styles.layout}>
        <section className={styles.card}>
          <label className={styles.field}>Statut des fiches
            <select value={filter} onChange={event => { setFilter(event.target.value as WatchStatus); setSelected(null); }}>
              {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <ul className={styles.entries}>
            {entries.filter(row => row.status === filter).map(row => <li key={row.id}>
              <button type="button" className="secondaryButton" disabled={busy} onClick={() => { setSelected(row); setNotice(''); setProblem(''); }}>
                {row.title}
              </button>
              <small>{row.source_label} · {row.source_date}</small>
            </li>)}
          </ul>
          {!entries.some(row => row.status === filter) && <p>Aucune fiche dans ce statut.</p>}
        </section>
        {selected && <form className={styles.card + ' ' + styles.form} onSubmit={saveReview}>
          <h2>{statusLabels[selected.status]} · Fiche de veille</h2>
          {watchFieldNames.map(name => <label key={name}>{watchFields[name][0]}
            {name === 'summary' || name === 'action'
              ? <textarea rows={3} maxLength={watchFields[name][1]} required value={selected[name] ?? ''}
                  onChange={event => setSelected({ ...selected, [name]: event.target.value })} />
              : <input type={name === 'source_date' ? 'date' : name === 'source_url' ? 'url' : 'text'}
                  maxLength={watchFields[name][1]} required={!watchOptionalFields.has(name)} readOnly={name === 'source_url'} value={selected[name] ?? ''}
                  onChange={event => setSelected({ ...selected, [name]: event.target.value })} />}
          </label>)}
          <div className={styles.buttons}>
            <button type="submit" className="secondaryButton" disabled={busy}>Enregistrer les modifications</button>
            {selected.status === 'draft' && <>
              <button type="submit" value="published" className="button" disabled={busy}>Valider et publier</button>
              <button type="submit" value="archived" className="secondaryButton" disabled={busy}>Écarter</button>
            </>}
            {selected.status !== 'draft' && <button type="submit" value="draft" className="secondaryButton" disabled={busy}>
              Repasser en brouillon
            </button>}
          </div>
        </form>}
      </div>
    </>}
  </div>;
}
