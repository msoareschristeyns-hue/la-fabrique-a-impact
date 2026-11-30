'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

export default function ConnexionPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState<'email' | 'password' | null>(null);
  const [retryAt, setRetryAt] = useState(0);

  useEffect(() => {
    let active = true;
    const url = new URL(window.location.href);
    const fragment = new URLSearchParams(url.hash.slice(1));
    const returnedWithError = url.searchParams.has('error') || fragment.has('error');
    const returnedWithCode = url.searchParams.has('code');
    async function restore() {
      try {
        // The browser client completes PKCE using the verifier from this browser.
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (!active) return;
        if (data.session && !sessionError) {
          router.replace('/dashboard/');
          return;
        }
        if (returnedWithError || returnedWithCode) {
          setError('Ce lien n’est plus utilisable dans ce navigateur. Demandez un nouveau lien et ouvrez-le dans le même navigateur.');
          window.history.replaceState(null, '', url.pathname);
        }
      } catch {
        if (active && (returnedWithError || returnedWithCode)) setError('La connexion a été interrompue. Réessayez depuis ce navigateur.');
      }
    }
    void restore();
    return () => { active = false; };
  }, [router]);

  async function requestLink(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    if (Date.now() < retryAt) {
      setInfo('Patientez une minute avant de demander un nouveau lien.');
      return;
    }
    setLoading('email');
    setError('');
    setInfo('');
    try {
      const { error: requestError } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: {
          shouldCreateUser: false,
          emailRedirectTo: new URL('/connexion/', window.location.origin).href,
        },
      });
      if (requestError && (requestError.status === 429 || requestError.status === 0 || (requestError.status ?? 0) >= 500)) {
        setError('Impossible d’envoyer un lien pour le moment. Réessayez dans une minute ou utilisez l’accès de secours.');
      } else {
        // Keep the response identical for existing and unknown addresses.
        setInfo('Si cette adresse correspond à un compte, vous recevrez un lien. Vérifiez vos indésirables et ouvrez-le dans le même navigateur.');
      }
      setRetryAt(Date.now() + 60_000);
    } catch {
      setError('Le service de connexion est momentanément indisponible. Réessayez dans quelques instants.');
    } finally {
      setLoading(null);
    }
  }

  async function passwordSignIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setLoading('password');
    setError('');
    setInfo('');
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (signInError || !data.user) {
        setError('Connexion impossible. Vérifiez vos identifiants et la confirmation de votre adresse.');
        return;
      }
      router.replace('/dashboard/');
    } catch {
      setError('Le service de connexion est momentanément indisponible. Réessayez dans quelques instants.');
    } finally {
      setLoading(null);
    }
  }

  return <main className="auth-page"><section className="auth-card">
    <Link href="/" className="auth-brand">La Fabrique à Impact</Link>
    <p className="publicEyebrow">VOTRE ESPACE PRIVÉ</p>
    <h1>Se connecter sans mot de passe</h1>
    <p>Recevez un lien de connexion par email pour retrouver vos actions et vos preuves.</p>
    <form onSubmit={requestLink} className="auth-form">
      <label>Adresse email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
      <button className="btn primary" disabled={Boolean(loading)}>{loading === 'email' ? 'Demande en cours…' : 'Recevoir mon lien de connexion'}</button>
    </form>
    {error && <p role="alert" className="auth-error">{error}</p>}
    {info && <p role="status" className="auth-success">{info}</p>}
    <p className="auth-switch"><Link href="/demo/">Essayer la démo sans compte</Link> · <Link href="/inscription/">Créer mon compte</Link></p>
    <details>
      <summary>Accès de secours avec mot de passe</summary>
      <form onSubmit={passwordSignIn} className="auth-form" style={{ marginTop: 12 }}>
        <label>Adresse email du compte<input type="email" value={email} required onChange={e => setEmail(e.target.value)} autoComplete="username" /></label>
        <label>Mot de passe<input type="password" required value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" /></label>
        <button className="btn primary" disabled={Boolean(loading)}>{loading === 'password' ? 'Connexion…' : 'Se connecter avec mon mot de passe'}</button>
      </form>
    </details>
  </section></main>;
}
