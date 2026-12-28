'use client';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { getPublicRseEvaluation } from '../lib/publicRseEvaluation';
import { clearStoredEvaluation, readStoredEvaluation, type StoredEvaluation } from '../lib/publicEvaluationStorage';
import { canImportPublicEvaluation, importPublicEvaluation } from '../lib/importPublicEvaluation';

export default function ResumePublicEvaluation() {
  const [stored, setStored] = useState<StoredEvaluation | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const found = readStoredEvaluation();
    if (!found) return;
    let active = true;
    canImportPublicEvaluation().then(allowed => { if (active && allowed) setStored(found); }).catch(() => {});
    return () => { active = false; };
  }, []);

  if (!stored) return null;
  const { score, priorities } = getPublicRseEvaluation(stored.answers);

  async function resume() {
    if (!stored || saving) return;
    setSaving(true); setError('');
    try {
      await importPublicEvaluation(stored.answers);
      clearStoredEvaluation();
      window.location.href = '/priorities/';
    } catch {
      setError('Vos résultats n’ont pas pu être repris. Réessayez, ou répondez au diagnostic complet ci-dessous.');
      setSaving(false);
    }
  }

  return <section className="resumeEvaluation" aria-labelledby="resume-title">
    <h2 id="resume-title">Reprendre votre diagnostic gratuit</h2>
    <p>Réalisé le {stored.createdAt.toLocaleDateString('fr-FR')}{stored.contact.company && <> pour <strong>{stored.contact.company}</strong></>}. Score : <strong>{score}/100</strong>.</p>
    <ol>{priorities.map(priority => <li key={priority.title}>{priority.title}</li>)}</ol>
    {error && <p role="alert" className="resumeError">{error}</p>}
    <div>
      <button type="button" className="pilotagePrimary" disabled={saving} onClick={resume}>{saving ? 'Reprise en cours…' : 'Reprendre ces résultats'} <ArrowRight /></button>
      <button type="button" className="pilotageSecondary" disabled={saving} onClick={() => { clearStoredEvaluation(); setStored(null); }}>Les effacer de ce navigateur</button>
    </div>
    <p className="resumeHint">Vous pouvez aussi répondre directement aux 18 questions ci-dessous.</p>
    <style jsx>{`
      .resumeEvaluation{background:#f1faf5;border:1px solid #c9e4d6;border-radius:14px;padding:20px;margin-bottom:16px;color:#173f47;font-size:14px;line-height:1.5}
      h2{margin:0 0 6px;font-size:20px}p{margin:0}ol{margin:10px 0 16px;padding-left:22px}
      div{display:flex;flex-wrap:wrap;gap:10px}.resumeHint{margin-top:12px;color:#52686c}.resumeError{color:#863c2b;margin-bottom:12px}
    `}</style>
  </section>;
}
