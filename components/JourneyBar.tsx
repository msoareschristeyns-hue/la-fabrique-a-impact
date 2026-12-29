'use client';

import Link from 'next/link';
import { Check } from 'lucide-react';
import { isHere, journeySteps, journeyView } from '../lib/journey';
import { useActiveRseCycle } from './useActiveRseCycle';
import styles from './Journey.module.css';

export default function JourneyBar({ pathname }: { pathname: string }) {
  const state = useActiveRseCycle();
  // Le module a sa propre numérotation : deux « étape 1 » côte à côte prêteraient à confusion.
  if (state.status !== 'ready' || pathname.startsWith('/demarche')) return null;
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
