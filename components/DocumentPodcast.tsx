import Link from 'next/link';
import { Headphones } from 'lucide-react';
import { podcastFor, type PodcastEpisode } from '../lib/documentPodcasts';
import { exerciseFor, exerciseHref } from '../lib/rseExercises';
import styles from './DocumentPodcast.module.css';

export function PodcastTranscript({ episode }: { episode: PodcastEpisode }) {
  return <details className={styles.transcript}>
    <summary>Lire la transcription</summary>
    {episode.chapters.map(([heading, paragraph]) => <section key={heading}>
      <h4>{heading}</h4>
      <p>{paragraph}</p>
    </section>)}
    {episode.sources.length > 0 && <ul aria-label="Sources">
      {episode.sources.map(source => <li key={source.url}>
        <a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
      </li>)}
    </ul>}
  </details>;
}

export function PodcastPlayback({ episode }: { episode: PodcastEpisode }) {
  if (!episode.audio) return <p className={styles.availability}>Transcription disponible. Enregistrement à venir.</p>;
  return <audio controls preload="none" src={episode.audio.src} aria-label={episode.title}>
    <a href={episode.audio.src}>Télécharger l’épisode</a>
  </audio>;
}

export default function DocumentPodcast({ modelId }: { modelId: string }) {
  const episode = podcastFor(modelId);
  if (!episode) return null;
  const exercise = exerciseFor(episode.slug);

  return <section className={styles.episode} aria-label={'Podcast — ' + episode.title}>
    <p className={styles.label}><Headphones size={18} aria-hidden="true"/> Podcast</p>
    <h3>{episode.title}</h3>
    <PodcastPlayback episode={episode}/>
    <PodcastTranscript episode={episode}/>
    <div className={styles.links}>
      {exercise && <Link className="button" href={exerciseHref(exercise)}>{exercise.button}</Link>}
      <Link href={'/learning/podcasts/#' + episode.slug}>Voir l’épisode dans la rubrique Podcasts</Link>
    </div>
  </section>;
}
