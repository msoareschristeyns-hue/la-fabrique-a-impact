'use client';

import { useState } from 'react';
import styles from './SiteVideo.module.css';

const folder = '/storage/v1/object/public/fabrique-videos/';

/** Adresse sans extension d’une vidéo hébergée par la plateforme : .mp4, .vtt et .jpg portent le même nom. */
export function siteVideoBase(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return /^https?:$/.test(u.protocol) && u.pathname.startsWith(folder) && u.pathname.endsWith('.mp4')
      ? `${u.origin}${u.pathname.slice(0, -4)}` : null;
  } catch { return null; }
}

/** Rien n’est téléchargé avant la lecture, sauf l’image de couverture. */
export default function SiteVideo({ title, url }: { title: string; url: string | null }) {
  const [failed, setFailed] = useState(false);
  const base = siteVideoBase(url);
  if (!base) return null;
  return <>
    <video className={styles.video} controls playsInline preload="none" crossOrigin="anonymous" src={`${base}.mp4`} poster={`${base}.jpg`}
      aria-label={title} onError={() => setFailed(true)} onPlaying={() => setFailed(false)}>
      <track kind="captions" srcLang="fr" label="Français" src={`${base}.vtt`} default/>
    </video>
    {failed && <p className={styles.error} role="alert">La vidéo n’a pas pu être chargée. Vérifiez votre connexion, puis rechargez la page.</p>}
  </>;
}
