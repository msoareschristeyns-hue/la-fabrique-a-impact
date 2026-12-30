'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PrioritiesPage() {
  const router = useRouter();
  useEffect(() => { router.replace('/diagnostic/#priorites'); }, [router]);
  return <p role="status">Ouverture des priorités dans Mon diagnostic…</p>;
}
