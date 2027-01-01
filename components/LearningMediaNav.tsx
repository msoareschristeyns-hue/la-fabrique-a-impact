import Link from 'next/link';
import { ClipboardCheck, Headphones, PlayCircle } from 'lucide-react';
import { exercisesPath } from '../lib/rseExercises';
import styles from './LearningMediaNav.module.css';

export default function LearningMediaNav({ active }: { active: 'videos' | 'podcasts' | 'exercises' }) {
  return <nav className={styles.nav} aria-label="Formats de sensibilisation">
    <Link href="/learning/" aria-current={active === 'videos' ? 'page' : undefined}>
      <PlayCircle size={19} aria-hidden="true"/> Vidéos et supports
    </Link>
    <Link href="/learning/podcasts/" aria-current={active === 'podcasts' ? 'page' : undefined}>
      <Headphones size={19} aria-hidden="true"/> Podcasts
    </Link>
    <Link href={exercisesPath} aria-current={active === 'exercises' ? 'page' : undefined}>
      <ClipboardCheck size={19} aria-hidden="true"/> Passer à l’action
    </Link>
  </nav>;
}
