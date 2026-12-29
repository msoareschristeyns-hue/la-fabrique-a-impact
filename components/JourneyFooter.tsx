'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { isHere, journeyView, stepOfPage } from '../lib/journey';
import { useActiveRseCycle } from './useActiveRseCycle';
import styles from './Journey.module.css';

/** En bas de chaque page du parcours : où l'on en est et quoi faire ensuite. */
export default function JourneyFooter({ pathname }: { pathname: string }) {
  const state = useActiveRseCycle();
  const step = stepOfPage(pathname);
  if (state.status !== 'ready' || !step) return null;
  const { done, next } = journeyView(state.cycle);
  const finished = done[step.id - 1];
  const elsewhere = !isHere(pathname, next);
  return <section className={styles.footer} aria-label="Suite du parcours" aria-live="polite">
    <div>
      <p className={finished ? styles.finished : undefined}>
        {finished ? <><CheckCircle2 aria-hidden="true"/> Étape {step.id} terminée : {step.title}</> : <>Pour terminer l’étape {step.id} : {step.goal}</>}
      </p>
      {(elsewhere || step.id === 4) && <strong>{next.title}</strong>}
    </div>
    {elsewhere && <Link href={next.href}>{next.label}<ArrowRight aria-hidden="true"/></Link>}
  </section>;
}
