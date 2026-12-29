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
          // The stored session may belong to a deleted account: ask the server before
          // redirecting, otherwise the private space would send the visitor straight back here.
          const { data: { user }, error: userError } = await supabase.auth.getUser();
          if (!active) return;
          const refused = userError?.name === 'AuthSessionMissingError' || userError?.status === 401 || userError?.status === 403;
          if (user || !refused) {
            router.replace('/dashboard/');
            return;
          }
          await supabase.auth.signOut({ scope: 'local' });
          if (active) setError('Votre session n’est plus valable. Reconnectez-vous.');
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
        setError('Impossible d’envoyer un lien pour le moment. Réessayez dans une minute ou connectez-vous avec votre mot de passe.');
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
      if (signInError || !data.session) {
        if (signInError?.status === 429) setError('Trop de tentatives. Patientez quelques instants avant de réessayer.');
        else if (signInError && (!signInError.status || signInError.status >= 500)) setError('Le service de connexion est momentanément indisponible. Réessayez dans quelques instants.');
        else setError('Connexion impossible. Vérifiez vos identifiants et la confirmation de votre adresse.');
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
    <h1>Se connecter</h1>
    <p>Utilisez l’adresse email de votre compte et votre mot de passe pour accéder à votre espace entreprise.</p>
    <form onSubmit={passwordSignIn} className="auth-form" aria-label="Connexion avec mot de passe">
      <label>Adresse email du compte<input type="email" value={email} required onChange={e => setEmail(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} /></label>
      <label>Mot de passe<input type="password" required value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" /></label>
      <button className="btn primary" disabled={Boolean(loading)}>{loading === 'password' ? 'Connexion…' : 'Se connecter à mon espace'}</button>
    </form>
    {error && <p role="alert" className="auth-error">{error}</p>}
    {info && <p role="status" className="auth-success">{info}</p>}
    <details>
      <summary>Autre moyen de connexion : recevoir un lien par email</summary>
      <form onSubmit={requestLink} className="auth-form" aria-label="Connexion par lien email" style={{ marginTop: 12 }}>
        <label>Adresse email pour le lien<input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" autoCapitalize="none" spellCheck={false} /></label>
        <button className="btn primary" disabled={Boolean(loading)}>{loading === 'email' ? 'Demande en cours…' : 'Recevoir mon lien de connexion'}</button>
      </form>
    </details>
    <p className="auth-switch"><Link href="/demo/">Essayer la démo sans compte</Link> · <Link href="/inscription/">Créer mon compte</Link></p>
  </section></main>;
}
