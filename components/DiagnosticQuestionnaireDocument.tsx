'use client';

import { useState } from 'react';
import { questions, levels } from '../lib/diagnosticQuestions';
import type { ActiveRseCycle } from '../lib/activeRseCycle';
import { supabase } from '../lib/supabase';
import { downloadMasterWord } from '../lib/masterWord';

export default function DiagnosticQuestionnaireDocument({ cycle }: { cycle: ActiveRseCycle }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const diagnostic = cycle.diagnostic;
  if (!diagnostic) return null;

  async function download() {
    if (!diagnostic || busy) return;
    setBusy(true);
    setMessage('');
    setError(false);
    try {
      const { data, error: failed } = await supabase.from('diagnostic_answers')
        .select('question_key,pillar,answer').eq('diagnostic_id', diagnostic.id);
      if (failed) throw failed;
      const answers = new Map((data ?? []).map(row => [row.question_key, row]));
      const known = new Set(questions.map(q => q.id));
      const answerLabel = (answer: unknown) =>
        levels.find(level => level.value === answer)?.label ?? 'Réponse non disponible';
      const rows = questions.map(q => [q.pillar, q.label, answerLabel(answers.get(q.id)?.answer)]);
      for (const row of answers.values()) {
        if (!known.has(row.question_key)) rows.push([row.pillar, row.question_key, answerLabel(row.answer)]);
      }
      downloadMasterWord({
        title: 'Questionnaire de diagnostic RSE', company: cycle.company.name ?? 'Entreprise', draft: false,
        identity: [
          ['Date du diagnostic', new Date(diagnostic.created_at).toLocaleDateString('fr-FR')],
          ['Score enregistré', String(diagnostic.score) + '/100'],
          ['Réponses enregistrées', String(answers.size)],
        ],
        blocks: [
          { heading: 'Réponses enregistrées' },
          { text: 'Restitution des réponses déclarées lors du diagnostic.' },
          { rows: [['Pilier', 'Question', 'Réponse'], ...rows] },
          { heading: 'Priorités enregistrées' },
          ...cycle.priorities.map(p => ({ text: p.rank + '. ' + p.title })),
        ],
      });
      setMessage(answers.size ? 'Le document Word a été généré.' : 'Le document indique que les réponses détaillées sont indisponibles pour ce diagnostic.');
    } catch {
      setError(true);
      setMessage('Le questionnaire n’a pas pu être exporté. Réessayez.');
    } finally { setBusy(false); }
  }

  return <div style={{ margin: '10px 0 16px' }}>
    <button className="button" type="button" disabled={busy} onClick={download}>
      {busy ? 'Préparation en cours…' : 'Télécharger le questionnaire et ses réponses (Word)'}
    </button>
    {message && <p role={error ? 'alert' : 'status'}>{message}</p>}
  </div>;
}
