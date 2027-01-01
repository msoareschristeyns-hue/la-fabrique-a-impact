'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, FileText, Mail } from 'lucide-react';
import { masterHref } from '../../lib/masterDocuments';
import { watchEmail, watchItems, type WatchItem } from '../../lib/rseWatch';
import { supabase } from '../../lib/supabase';
import { readWatchDocument, watchCategory, watchColumns, watchSourceUrl, watchTable } from '../../lib/rseWatchEditorial';
import styles from './page.module.css';

export default function RseWatchPage() {
  const [published, setPublished] = useState<WatchItem[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    void supabase.from(watchTable)
      .select(watchColumns).eq('category', watchCategory).eq('is_published', true)
      .order('updated_at', { ascending: false }).limit(100)
      .abortSignal(controller.signal).then(({ data, error }) => {
        if (error || controller.signal.aborted) return;
        const toLabel = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });
        setPublished((data ?? []).flatMap(readWatchDocument).map(entry => {
          const iso = entry.source_date!;
          return {
              id: entry.id,
              published: { iso, label: toLabel.format(new Date(iso)) },
              topic: entry.topic!, title: entry.title!, summary: entry.summary!, action: entry.action!,
              audience: entry.audience ?? undefined, deadline: entry.deadline ?? undefined,
              source: { label: entry.source_label!, url: watchSourceUrl(entry.source_url!) },
              model: entry.model_id && entry.model_label ? { id: entry.model_id, label: entry.model_label } : undefined,
          };
        }));
      });
    return () => controller.abort();
  }, []);
  const latest = [...new Map([...watchItems, ...published].map(item => [watchSourceUrl(item.source.url), item])).values()]
    .sort((a, b) => b.published.iso.localeCompare(a.published.iso));

  return <div className="modulePage">
    <header className="moduleHead">
      <h1>Veille RSE</h1>
      <p className="actionLead">Les nouveautés utiles aux TPE et PME, avec une action à engager et un modèle pour avancer.</p>
    </header>
    <ul className={styles.list} aria-label="Actualités RSE">
      {latest.map(item => <li key={item.id}>
        <article className={styles.item} aria-labelledby={item.id}>
          <div className={styles.meta}><span>{item.topic}</span><time dateTime={item.published.iso}>{item.published.label}</time></div>
          <h2 id={item.id}>{item.title}</h2>
          <p>{item.summary}</p>
          <dl className={styles.action}>
            {item.audience && <div><dt>Entreprises concernées</dt><dd>{item.audience}</dd></div>}
            <div><dt>À faire</dt><dd>{item.action}</dd></div>
            {item.deadline && <div><dt>Échéance</dt><dd>{item.deadline}</dd></div>}
          </dl>
          <div className={styles.links}>
            {item.model && <Link href={masterHref(item.model.id)}><FileText size={17} aria-hidden="true"/> {item.model.label}</Link>}
            <a href={item.source.url} target="_blank" rel="noreferrer">Source {item.source.label} <ArrowUpRight size={17} aria-hidden="true"/></a>
            <a href={watchEmail(item)} aria-label={'Préparer un e-mail · ' + item.title}><Mail size={17} aria-hidden="true"/> Préparer un e-mail</a>
          </div>
        </article>
      </li>)}
    </ul>
  </div>;
}
