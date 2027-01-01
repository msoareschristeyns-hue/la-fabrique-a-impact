import Link from 'next/link';
import { FileText, Headphones } from 'lucide-react';
import LearningMediaNav from '../../../components/LearningMediaNav';
import { PodcastPlayback, PodcastTranscript } from '../../../components/DocumentPodcast';
import { documentPodcasts } from '../../../lib/documentPodcasts';
import { exerciseFor, exerciseHref } from '../../../lib/rseExercises';
import { masterHref } from '../../../lib/masterDocuments';
import styles from './page.module.css';

export default function PodcastsPage() {
  return <div className="modulePage">
    <header className="moduleHead">
      <h1>Podcasts RSE</h1>
      <p className="actionLead">Trois épisodes d’environ dix minutes pour agir dans votre entreprise.</p>
    </header>
    <LearningMediaNav active="podcasts"/>
    <section className={styles.list} aria-label="Épisodes Podcasts RSE">
      {documentPodcasts.map(episode => {
        const exercise = exerciseFor(episode.slug);
        return <article className={styles.card} key={episode.modelId} id={episode.slug}
          aria-labelledby={episode.slug + '-title'}>
          <div className={styles.icon}><Headphones size={23} aria-hidden="true"/></div>
          <div className={styles.body}>
            <div className={styles.heading}>
              <h2 id={episode.slug + '-title'}>{episode.title}</h2>
              <span>{episode.audio?.durationLabel ?? 'Env. 10 min à l’oral'}</span>
            </div>
            <p>{episode.summary}</p>
            <PodcastPlayback episode={episode}/>
            <PodcastTranscript episode={episode}/>
            <div className={styles.actions}>
              {exercise && <Link className="button" href={exerciseHref(exercise)}>{exercise.button}</Link>}
              <Link className={styles.model} href={masterHref(episode.modelId)}>
                <FileText size={17} aria-hidden="true"/> {episode.modelLabel}
              </Link>
            </div>
          </div>
        </article>;
      })}
    </section>
  </div>;
}
