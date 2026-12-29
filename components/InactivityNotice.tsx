'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Clock3 } from 'lucide-react';
import { daysBetween, inactivityDays, loadLastActivity } from '../lib/activity';
import styles from './InactivityNotice.module.css';

export default function InactivityNotice({ companyId, title, label, href }: {
  companyId: string; title: string; label: string; href: string;
}) {
  const [last, setLast] = useState<Date | null>(null);

  useEffect(() => {
    let current = true;
    loadLastActivity(companyId).then(date => { if (current) setLast(date); }).catch(() => {});
    return () => { current = false; };
  }, [companyId]);

  const days = last ? daysBetween(last, new Date()) : 0;
  if (!last || days < inactivityDays) return null;
  return <section className={styles.notice} aria-label="Reprise de votre démarche">
    <Clock3 aria-hidden="true"/>
    <div>
      <strong>Aucune avancée enregistrée depuis {days} jours</strong>
      <p>Dernière mise à jour le {last.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}. Pour reprendre : {title}</p>
    </div>
    <Link href={href}>{label}</Link>
  </section>;
}
