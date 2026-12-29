'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Ancienne adresse du parcours, désormais affiché sur l'accueil de l'espace. */
export default function Journey() {
  const router = useRouter();
  useEffect(() => { router.replace('/dashboard/'); }, [router]);
  return <p>Votre parcours est sur l’<Link href="/dashboard/">accueil de votre espace</Link>.</p>;
}
