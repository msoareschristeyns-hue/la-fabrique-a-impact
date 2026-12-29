'use client';

import { useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import styles from './YoutubeCapsule.module.css';

export function youtubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    let id: string | null = null;
    if (host === 'youtu.be') id = u.pathname.split('/').filter(Boolean)[0] ?? null;
    if (['youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(host)) {
      const parts = u.pathname.split('/').filter(Boolean);
      id = u.pathname === '/watch' ? u.searchParams.get('v') : ['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] ?? null : null;
    }
    return id && /^[\w-]+$/.test(id) ? id : null;
  } catch { return null; }
}

/** La vidéo n'est chargée qu'au clic. */
export default function YoutubeCapsule({ title, url, onStart }: { title: string; url: string | null; onStart?: () => void }) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(url);
  if (!id) return null;
  return <div className={styles.capsule}>
    <div className={styles.frame}>
      {playing
        ? <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`} title={title} referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen/>
        : <button type="button" onClick={() => { setPlaying(true); onStart?.(); }} aria-label={`Lire ${title}`}>
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy"/>
          <span><Play aria-hidden="true"/></span>
        </button>}
    </div>
    <a href={url!} target="_blank" rel="noreferrer">Ouvrir sur YouTube<ExternalLink aria-hidden="true"/></a>
  </div>;
}
