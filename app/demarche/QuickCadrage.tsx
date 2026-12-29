'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Check, FileText } from 'lucide-react';
import { hasInitialCadrage, initialCadrageFields, noteCadrageSlug } from '../../lib/noteCadrage';
import { supabase } from '../../lib/supabase';
import styles from './demarche.module.css';

export type Cadrage = { values: Record<string, string>; status: string };
type Props = {
  companyId: string;
  userId: string;
  cadrage?: Cadrage;
  onSaved: (cadrage: Cadrage) => void;
  next: ReactNode;
};

const readField = (values: Record<string, string>, key: string) => values[key]?.trim() ?? '';

async function saveCadrage(companyId: string, userId: string, initial: Record<string, string>, draft: Record<string, string>): Promise<Cadrage> {
  const { data: current, error } = await supabase.from('template_workspaces')
    .select('values,status,updated_at').eq('company_id', companyId).eq('resource_slug', noteCadrageSlug).maybeSingle();
  if (error) throw error;

  const values = { ...(current?.values as Record<string, string> | undefined) };
  const status = current?.status ?? 'draft';
  if (status === 'completed') throw new CadrageConflict();

  for (const { key } of initialCadrageFields) {
    const value = readField(draft, key);
    const original = readField(initial, key);
    const latest = readField(values, key);
    if (value !== original && latest !== original && latest !== value) throw new CadrageConflict();
    if (value !== original) values[key] = value;
  }
  if (!hasInitialCadrage(values)) throw new CadrageConflict();

  const updatedAt = new Date().toISOString();
  if (current) {
    const { data: updated, error: writeError } = await supabase.from('template_workspaces')
      .update({ values, updated_at: updatedAt })
      .eq('company_id', companyId).eq('resource_slug', noteCadrageSlug)
      .eq('updated_at', current.updated_at).eq('status', status).select('resource_slug').maybeSingle();
    if (writeError) throw writeError;
    if (!updated) throw new CadrageConflict();
  } else {
    const { error: writeError } = await supabase.from('template_workspaces').insert({
      company_id: companyId, resource_slug: noteCadrageSlug, template_title: 'Note de cadrage RSE',
      values, status, created_by: userId, updated_at: updatedAt,
    });
    if (writeError?.code === '23505') throw new CadrageConflict();
    if (writeError) throw writeError;
  }
  return { values, status };
}

class CadrageConflict extends Error {}

export default function QuickCadrage({ companyId, userId, cadrage, onSaved, next }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const firstQuestion = useRef<HTMLTextAreaElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const confirmation = useRef<HTMLParagraphElement>(null);
  const focusConfirmation = useRef(false);
  const completed = cadrage?.status === 'completed';
  const recorded = completed || (cadrage && hasInitialCadrage(cadrage.values));

  useEffect(() => {
    if (editing) firstQuestion.current?.focus();
    else if (focusConfirmation.current) {
      focusConfirmation.current = false;
      confirmation.current?.focus();
    }
  }, [editing]);

  function openForm() {
    setDraft(cadrage?.values ?? {});
    setError('');
    setEditing(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (!hasInitialCadrage(draft)) {
      setError('Répondez aux quatre questions pour enregistrer votre cadrage.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      onSaved(await saveCadrage(companyId, userId, cadrage?.values ?? {}, draft));
      focusConfirmation.current = true;
      setEditing(false);
    } catch (reason) {
      setError(reason instanceof CadrageConflict
        ? 'La note a été modifiée entre-temps. Copiez vos réponses avant de recharger la page.'
        : 'Le cadrage n’a pas pu être enregistré. Vos réponses sont toujours affichées. Réessayez.');
    } finally {
      setSaving(false);
    }
  }

  return <section className={styles.cadrage} aria-labelledby="cadrage">
    <h4 id="cadrage">Votre point de départ</h4>
    {recorded
      ? <p ref={confirmation} className={styles.cadrageStatus} tabIndex={-1}><Check aria-hidden="true"/>{completed ? 'Note de cadrage terminée' : 'Cadrage enregistré'}</p>
      : <p>Répondez à quatre questions pour commencer votre note de cadrage RSE. Vous pourrez la compléter au fil de votre démarche.</p>}
    <div className={styles.cadrageActions}>
      {!completed && <button type="button" ref={opener} className={recorded ? styles.cadrageSecondary : styles.cadrageButton}
        aria-expanded={editing} aria-controls="cadrage-form" onClick={openForm} hidden={editing}>
        <FileText aria-hidden="true"/>{recorded ? 'Modifier le cadrage' : 'Cadrer ma démarche RSE'}
      </button>}
      {recorded && !editing && next}
    </div>
    <div id="cadrage-form" hidden={!editing}>
      {editing && <form className={styles.cadrageForm} onSubmit={submit} aria-busy={saving}>
        {initialCadrageFields.map(({ key, question, example, rows }, index) => <label key={key}>
          <span>{question}</span>
          <textarea ref={index === 0 ? firstQuestion : undefined} value={draft[key] ?? ''} rows={rows}
            aria-describedby={`cadrage-exemple-${index}`} readOnly={saving} required
            onChange={event => {
              const value = event.currentTarget.value;
              setDraft(current => ({ ...current, [key]: value }));
            }}/>
          <small id={`cadrage-exemple-${index}`}>{example}</small>
        </label>)}
        {error && <p className={styles.cadrageError} role="alert">{error}</p>}
        <div className={styles.cadrageActions}>
          <button type="submit" className={styles.cadrageButton} disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer mon cadrage'}</button>
          <button type="button" className={styles.cadrageSecondary} disabled={saving} onClick={() => {
            setEditing(false);
            requestAnimationFrame(() => opener.current?.focus());
          }}>Annuler</button>
        </div>
      </form>}
    </div>
  </section>;
}
