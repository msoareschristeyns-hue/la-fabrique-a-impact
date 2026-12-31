'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Download } from 'lucide-react';
import { Suspense, useEffect, useRef, useState } from 'react';
import { refreshJourney } from '../../../components/useActiveRseCycle';
import ProofFilePreview from '../../../components/ProofFilePreview';
import { proofThemes } from '../../../lib/generatedProofs';
import { fileLabel, proofColumns, proofsBucket, saveProofValidation, type ProofRecord } from '../../../lib/proofReview';
import { supabase } from '../../../lib/supabase';
import styles from './page.module.css';

type LoadedProof = { proof: ProofRecord; companyId: string; canValidate: boolean; actionTitle?: string };
type Attachment = { file: Blob; url: string };

function ProofView({ id }: { id: string }) {
  const [detail, setDetail] = useState<LoadedProof>();
  const [loadError, setLoadError] = useState('');
  const [attachment, setAttachment] = useState<Attachment>();
  const [fileError, setFileError] = useState('');
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [notice, setNotice] = useState('');
  const activeSave = useRef(false);

  useEffect(() => {
    if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) {
      setLoadError('Cette référence de preuve est introuvable.');
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      const session = await supabase.auth.getUser();
      if (session.error || !session.data.user) throw Error('Reconnectez-vous pour ouvrir la preuve.');
      const membership = await supabase.from('company_members').select('company_id,role')
        .eq('user_id', session.data.user.id).limit(1).abortSignal(signal).maybeSingle();
      if (membership.error || !membership.data) throw Error('Aucune entreprise accessible pour ce compte.');
      const companyId = membership.data.company_id as string;
      const result = await supabase.from('proofs').select(proofColumns).eq('company_id', companyId)
        .eq('id', id).abortSignal(signal).maybeSingle();
      if (result.error || !result.data) throw Error('Cette preuve est introuvable dans votre coffre.');
      const proof = result.data as ProofRecord;
      const action = proof.action_id ? await supabase.from('actions').select('title').eq('company_id', companyId)
        .eq('id', proof.action_id).abortSignal(signal).maybeSingle() : undefined;
      if (!signal.aborted) setDetail({
        proof, companyId, canValidate: ['owner', 'admin'].includes(membership.data.role),
        actionTitle: action?.data?.title,
      });
    }

    load().catch(error => { if (!signal.aborted) setLoadError(error.message); });
    return () => controller.abort();
  }, [id]);

  const path = detail?.proof.storage_path;
  useEffect(() => {
    if (!path) return;
    let active = true;
    let url = '';
    setAttachment(undefined);
    setFileError('');
    supabase.storage.from(proofsBucket).download(path).then(({ data, error }) => {
      if (!active) return;
      if (error || !data || !data.size) { setFileError('Le document joint n’a pas pu être ouvert.'); return; }
      url = URL.createObjectURL(data);
      setAttachment({ file: data, url });
    }).catch(() => { if (active) setFileError('Le document joint n’a pas pu être ouvert.'); });
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [path, retry]);

  if (loadError) return <div className="modulePage"><p role="alert">{loadError}</p><Link className="button" href="/proofs/">Retour à Mes preuves</Link></div>;
  if (!detail) return <div className="modulePage"><p role="status">Chargement de la preuve…</p></div>;
  const { proof, actionTitle, canValidate, companyId } = detail;
  const theme = proofThemes.find(item => item.theme.id === proof.journey_theme);
  const back = proof.action_id ? '/actions/#action-' + encodeURIComponent(proof.action_id)
    : theme ? '/demarche/?theme=' + encodeURIComponent(theme.theme.id) + '#documents' : undefined;
  const attachedName = fileLabel(proof);

  async function changeValidation() {
    if (!canValidate || !attachment || activeSave.current) return;
    activeSave.current = true;
    setSaving(true);
    setValidationError('');
    setNotice('');
    try {
      const result = await saveProofValidation(companyId, proof);
      setDetail(current => current && ({ ...current, proof: { ...current.proof, validated_at: result.at } }));
      setNotice(!result.changed ? 'Le statut a été actualisé.' : result.at ? 'Preuve validée.' : 'Validation retirée.');
      refreshJourney();
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'La validation a échoué.');
    } finally { activeSave.current = false; setSaving(false); }
  }

  return <div className={'modulePage ' + styles.page}>
    <nav className={styles.navigation} aria-label="Retour depuis la preuve">
      {back && <Link href={back}><ArrowLeft size={16} aria-hidden="true"/>{proof.action_id ? 'Retour à l’action' : 'Retour à l’étape'}</Link>}
      <Link href="/proofs/">Mes preuves</Link>
    </nav>
    <header className={styles.header}>
      <div>
        <h1>{proof.title}</h1>
        {back && <p><Link href={back}>{actionTitle ?? theme?.label ?? 'Action liée'}</Link></p>}
        {proof.note && <p>{proof.note}</p>}
      </div>
      <span className={proof.validated_at ? styles.validated : styles.pending}>
        {proof.validated_at ? 'Preuve validée' : proof.storage_path ? 'Preuve à valider' : 'Fichier manquant'}
      </span>
    </header>
    <section className={styles.document} aria-labelledby="titre-apercu">
      <div className={styles.toolbar}>
        <div><h2 id="titre-apercu">Aperçu du document</h2>{proof.storage_path && <small>{attachedName}</small>}</div>
        <div className={styles.actions}>
          {attachment && <a className="button ghost" href={attachment.url} download={attachedName}><Download size={17} aria-hidden="true"/> Télécharger</a>}
          {canValidate && proof.storage_path && <button className="button" type="button" disabled={saving || !attachment} onClick={changeValidation}>
            <CheckCircle2 size={17} aria-hidden="true"/>
            {saving ? 'Enregistrement…' : proof.validated_at ? 'Retirer la validation' : 'Valider cette preuve'}
          </button>}
        </div>
      </div>
      {notice && <p role="status">{notice}</p>}
      {validationError && <p role="alert">{validationError}</p>}
      {!proof.storage_path ? <p>Aucun document n’est joint à cette preuve.</p>
        : fileError ? <p role="alert">{fileError}{' '}<button type="button" onClick={() => setRetry(value => value + 1)}>Réessayer</button></p>
        : attachment ? <ProofFilePreview file={attachment.file} fileName={attachedName}/>
        : <p role="status">Chargement du document…</p>}
    </section>
  </div>;
}

function ProofSelection() {
  const id = useSearchParams().get('id') ?? '';
  return <ProofView key={id} id={id}/>;
}

export default function ProofDetailPage() {
  return <Suspense fallback={<div className="modulePage"><p role="status">Chargement de la preuve…</p></div>}><ProofSelection/></Suspense>;
}
