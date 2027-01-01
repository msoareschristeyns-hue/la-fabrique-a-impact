'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, BookOpen, ClipboardCheck } from 'lucide-react';
import { Suspense, useEffect, useRef, useState } from 'react';
import LearningMediaNav from '../../components/LearningMediaNav';
import { useActiveRseCycle } from '../../components/useActiveRseCycle';
import { masterHref } from '../../lib/masterDocuments';
import {
  cleanExerciseAnswers, exerciseAnswerLimit, exerciseFor, exerciseHref, exercises, exercisesPath,
  type RseExercise,
} from '../../lib/rseExercises';
import { loadExerciseDraft, saveExerciseDraft } from '../../lib/rseExerciseWorkspace';
import styles from './page.module.css';

function ExerciseForm({ exercise, companyId, userId }: { exercise: RseExercise; companyId: string; userId: string }) {
  const router = useRouter();
  const [answers, setAnswers] = useState(() => cleanExerciseAnswers(exercise, undefined));
  const [draft, setDraft] = useState<Awaited<ReturnType<typeof loadExerciseDraft>>>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const inFlight = useRef(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    loadExerciseDraft(companyId, exercise, controller.signal).then(result => {
      if (controller.signal.aborted) return;
      setDraft(result);
      setAnswers(result?.answers ?? cleanExerciseAnswers(exercise, undefined));
      setStatus('ready');
    }).catch(() => {
      if (!controller.signal.aborted) setStatus('error');
    });
    return () => controller.abort();
  }, [companyId, exercise, attempt]);

  async function submit(toPlan: boolean) {
    if (inFlight.current) return;
    const values = cleanExerciseAnswers(exercise, answers);
    setError('');
    setNotice('');
    if (!Object.values(values).some(Boolean)) {
      setError('Renseignez au moins une réponse pour enregistrer l’exercice.');
      return;
    }
    if (toPlan && exercise.fields.slice(0, 2).some(({ key }) => !values[key])) {
      setError('Complétez les deux premières réponses pour préparer la mesure.');
      return;
    }

    inFlight.current = true;
    setSaving(true);
    try {
      const unchanged = draft && exercise.fields.every(({ key }) => draft.answers[key] === values[key]);
      const updated = unchanged ? draft : await saveExerciseDraft(companyId, userId, exercise, values, draft);
      if (!updated) {
        setError('Cet exercice a changé dans un autre onglet ou auprès d’un collègue. Copiez vos réponses avant de recharger la dernière version.');
        return;
      }
      setDraft(updated);
      setAnswers(updated.answers);
      if (toPlan) {
        router.push('/actions/?exercice=' + exercise.slug);
      } else {
        setNotice('Exercice enregistré dans votre espace entreprise.');
      }
    } catch {
      setError('L’exercice n’a pas pu être enregistré. Vos réponses sont toujours affichées.');
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  if (status === 'loading') return <p role="status">Chargement de l’exercice…</p>;
  if (status === 'error') return <p role="alert">Impossible de charger l’exercice.{' '}
    <button type="button" className="secondaryButton" onClick={() => { setStatus('loading'); setAttempt(n => n + 1); }}>
      Réessayer
    </button>
  </p>;

  return <form className={styles.form} onSubmit={event => {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter;
    void submit(button instanceof HTMLButtonElement && button.value === 'plan');
  }}>
    {exercise.fields.map(field => <label key={field.key}>
      <span>{field.label}</span>
      <span className={styles.hint} id={field.key + '-aide'}>{field.hint}</span>
      <textarea rows={3} maxLength={exerciseAnswerLimit} value={answers[field.key]}
        aria-describedby={field.key + '-aide'} disabled={saving}
        onChange={event => setAnswers(current => ({ ...current, [field.key]: event.target.value }))}/>
    </label>)}
    {notice && <p className={styles.notice} role="status">{notice}</p>}
    {error && <p className={styles.error} role="alert">{error}</p>}
    <div className={styles.buttons}>
      <button value="save" type="submit" className="secondaryButton" disabled={saving}>Enregistrer l’exercice</button>
      <button value="plan" type="submit" className="button" disabled={saving}>Ajouter une mesure au plan d’action</button>
    </div>
    <p className={styles.hint}>Vous pourrez préciser la mesure, son responsable et son échéance dans le plan d’action.</p>
  </form>;
}

function Exercises() {
  const params = useSearchParams();
  const slug = params.get('exercice');
  const selected = exerciseFor(slug);
  const cycle = useActiveRseCycle();

  return <div className="modulePage">
    <header className="moduleHead">
      <h1>Passer à l’action</h1>
      <p className="actionLead">Choisissez une situation de votre entreprise et préparez une mesure à suivre.</p>
    </header>
    <LearningMediaNav active="exercises"/>
    {slug && !selected && <p role="status">Cet exercice n’existe pas. Choisissez un exercice dans la liste.</p>}
    {selected
      ? <section className={styles.panel} aria-labelledby="titre-exercice">
          <div className={styles.top}>
            <Link href={exercisesPath}>Tous les exercices</Link>
            <span>{selected.duration}</span>
          </div>
          <h2 id="titre-exercice">{selected.title}</h2>
          <p>{selected.objective}</p>
          <div className={styles.links}>
            <Link href={masterHref(selected.modelId)}><BookOpen size={17} aria-hidden="true"/> {selected.modelLabel}</Link>
            <Link href={'/learning/podcasts/#' + selected.slug}>Revenir au podcast</Link>
          </div>
          {cycle.status === 'ready'
            ? <ExerciseForm key={cycle.cycle.companyId + ':' + selected.slug} exercise={selected}
                companyId={cycle.cycle.companyId} userId={cycle.cycle.userId}/>
            : cycle.status === 'error' ? <p role="alert">{cycle.message}</p> : <p role="status">Chargement de votre espace…</p>}
        </section>
      : <section className={styles.grid} aria-label="Exercices RSE">
          {exercises.map(exercise => <article key={exercise.slug} className={styles.card}>
            <div className={styles.meta}><ClipboardCheck size={19} aria-hidden="true"/> <span>{exercise.duration}</span></div>
            <h2>{exercise.title}</h2>
            <p>{exercise.objective}</p>
            <Link className="button" href={exerciseHref(exercise)}>{exercise.button}<ArrowRight size={17} aria-hidden="true"/></Link>
          </article>)}
        </section>}
  </div>;
}

export default function ExercisePage() {
  return <Suspense fallback={<p role="status">Chargement des exercices…</p>}><Exercises/></Suspense>;
}
