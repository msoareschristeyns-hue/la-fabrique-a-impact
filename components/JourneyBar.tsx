'use client';

import Link from 'next/link';
import { Check } from 'lucide-react';
import { isHere, journeySteps, journeyView } from '../lib/journey';
import { useActiveRseCycle } from './useActiveRseCycle';
import styles from './Journey.module.css';

export default function JourneyBar({ pathname }: { pathname: string }) {
  const state = useActiveRseCycle();
  if (state.status !== 'ready') return null;
  const { done, current, next } = journeyView(state.cycle);
  return <div className={styles.bar}>
    <small>{current ? `Étape ${current.id} sur 5` : 'Parcours terminé'}</small>
    <strong>{current?.title ?? 'Votre plan continue'}</strong>
    <div className={styles.dots} aria-hidden="true">
      {journeySteps.map((step, index) => <span key={step.id} className={done[index] ? styles.dotDone : step === current ? styles.dotCurrent : undefined}>
        {done[index] ? <Check/> : step.id}
      </span>)}
    </div>
    {!pathname.startsWith('/dashboard') && !isHere(pathname, next) && <Link href={next.href}>Continuer</Link>}
  </div>;
}
