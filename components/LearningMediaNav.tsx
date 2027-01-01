import Link from 'next/link';
import { Headphones, PlayCircle } from 'lucide-react';
import styles from './LearningMediaNav.module.css';

export default function LearningMediaNav({ active }: { active: 'videos' | 'podcasts' }) {
  return <nav className={styles.nav} aria-label="Formats de sensibilisation">
    <Link href="/learning/" aria-current={active === 'videos' ? 'page' : undefined}>
      <PlayCircle size={19} aria-hidden="true"/> Vidéos et supports
    </Link>
    <Link href="/learning/podcasts/" aria-current={active === 'podcasts' ? 'page' : undefined}>
      <Headphones size={19} aria-hidden="true"/> Podcasts
    </Link>
  </nav>;
}
