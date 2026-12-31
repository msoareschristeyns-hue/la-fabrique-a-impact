import Link from 'next/link';
import { ArrowUpRight, FileText, Mail } from 'lucide-react';
import { masterHref } from '../../lib/masterDocuments';
import { watchEmail, watchItems } from '../../lib/rseWatch';
import styles from './page.module.css';

export default function RseWatchPage() {
  const latest = [...watchItems].sort((a, b) => b.published.iso.localeCompare(a.published.iso));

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
            <div><dt>À faire</dt><dd>{item.action}</dd></div>
            {item.deadline && <div><dt>Échéance</dt><dd>{item.deadline}</dd></div>}
          </dl>
          <div className={styles.links}>
            <Link href={masterHref(item.model.id)}><FileText size={17} aria-hidden="true"/> {item.model.label}</Link>
            <a href={item.source.url} target="_blank" rel="noreferrer">Source {item.source.label} <ArrowUpRight size={17} aria-hidden="true"/></a>
            <a href={watchEmail(item)} aria-label={'Préparer un e-mail · ' + item.title}><Mail size={17} aria-hidden="true"/> Préparer un e-mail</a>
          </div>
        </article>
      </li>)}
    </ul>
  </div>;
}
