import { Headphones } from 'lucide-react';
import { podcastFor } from '../lib/documentPodcasts';
import styles from './DocumentPodcast.module.css';

export default function DocumentPodcast({ modelId }: { modelId: string }) {
  const episode = podcastFor(modelId);
  if (!episode) return null;

  return <details className={styles.episode}>
    <summary><Headphones size={18} aria-hidden="true"/> Transcription du podcast</summary>
    <div>
      <p><strong>{episode.title}</strong></p>
      {episode.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </div>
  </details>;
}
