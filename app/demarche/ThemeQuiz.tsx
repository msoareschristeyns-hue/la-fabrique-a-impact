'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { programQuizzes } from '../../lib/programQuiz';
import { submitProgramQuiz, type QuizResult } from '../../lib/submitProgramQuiz';
import styles from './demarche.module.css';

export function QuizPreview({ themeId }: { themeId: string }) {
  const questions = programQuizzes[themeId];
  return <section className={styles.quiz} aria-labelledby="qcm-sous-etape">
    <h4 id="qcm-sous-etape">QCM de compréhension</h4>
    <ol>{questions.map(question => <li key={question.prompt}>
      <strong>{question.prompt}</strong>
      <ul>{question.choices.map(choice => <li key={choice}>{choice}</li>)}</ul>
    </li>)}</ol>
  </section>;
}

export default function ThemeQuiz({ companyId, themeId, ready, passedAt, busy, onPassed }: {
  companyId: string; themeId: string; ready: boolean; passedAt?: string; busy: boolean; onPassed: (date: string) => void;
}) {
  const questions = programQuizzes[themeId];
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizResult>();
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || passedAt || busy || submitting || result || Object.keys(answers).length !== questions.length) return;
    setSubmitting(true);
    setFailure('');
    try {
      const response = await submitProgramQuiz(companyId, themeId, questions.map((_, index) => answers[index]));
      setResult(response);
      if (response.passedAt) onPassed(response.passedAt);
    } catch (error) { setFailure(error instanceof Error ? error.message : 'Le QCM n’a pas pu être enregistré.'); }
    finally { setSubmitting(false); }
  }

  return <section className={styles.quiz} aria-labelledby="qcm-sous-etape">
    <h4 id="qcm-sous-etape">QCM de compréhension</h4>
    {!ready && <p>Terminez les tâches et validez les documents requis de cette sous-étape pour accéder au QCM.</p>}
    {ready && passedAt && <p className={styles.quizSuccess} role="status"><CheckCircle2 size={18} aria-hidden="true"/>
      QCM réussi · {questions.length}/{questions.length} bonnes réponses.</p>}
    {ready && (!passedAt || result) && <form onSubmit={submit}>
      {!passedAt && <p>Choisissez une réponse par question. Répondez juste aux {questions.length} questions pour terminer la sous-étape.</p>}
      {result && !passedAt && <p className={styles.validationError} role="status">{result.score}/{questions.length} bonnes réponses. Consultez la correction puis réessayez.</p>}
      {questions.map((question, index) => <fieldset key={question.prompt} className={styles.quizQuestion} disabled={submitting || !!result || !!passedAt}>
        <legend>{index + 1}. {question.prompt}</legend>
        {question.choices.map((choice, option) => <label key={choice}>
          <input type="radio" name={themeId + '-question-' + index} checked={answers[index] === option}
            onChange={() => setAnswers(current => ({ ...current, [index]: option }))}/>
          <span>{choice}</span>
        </label>)}
        {result && <p className={result.correct[index] ? styles.quizCorrect : styles.validationError}>
          <b>{result.correct[index] ? 'Bonne réponse' : 'À revoir'}</b> {question.feedback}
        </p>}
      </fieldset>)}
      {failure && <p className={styles.validationError} role="alert">{failure}</p>}
      {!result && !passedAt && <button className={styles.validateButton} type="submit"
        disabled={busy || submitting || Object.keys(answers).length !== questions.length}>{submitting ? 'Correction…' : 'Valider mes réponses'}</button>}
      {result && !passedAt && <button className={styles.validateButton} type="button" onClick={() => { setResult(undefined); setAnswers({}); }}>
        Refaire le QCM
      </button>}
    </form>}
  </section>;
}
