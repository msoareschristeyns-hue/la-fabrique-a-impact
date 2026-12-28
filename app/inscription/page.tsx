'use client';

import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { readStoredEvaluation } from '../../lib/publicEvaluationStorage';

export default function InscriptionPage() {
  const router = useRouter();
  const [form,setForm]=useState({firstName:'',lastName:'',company:'',email:'',password:''});
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(false);
  const [message,setMessage]=useState('');
  const [account,setAccount]=useState<string | null>(null);
  const [checkingSession,setCheckingSession]=useState(true);
  const field=(key:keyof typeof form)=>(e:ChangeEvent<HTMLInputElement>)=>{
    const value=e.target.value;
    setForm(previous=>({...previous,[key]:value}));
  };

  useEffect(()=>{
    const contact=readStoredEvaluation()?.contact;
    if(!contact)return;
    setForm(previous=>({...previous,
      firstName:previous.firstName||contact.firstname,lastName:previous.lastName||contact.lastname,
      company:previous.company||contact.company,email:previous.email||contact.email}));
  },[]);

  useEffect(()=>{
    let active=true;
    async function checkSession(){
      try{
        const {data:{user}}=await supabase.auth.getUser();
        if(active) setAccount(user?.email || null);
      }finally{
        if(active) setCheckingSession(false);
      }
    }
    void checkSession().catch(()=>{});
    return ()=>{active=false};
  },[]);

  async function submit(e:FormEvent){
    e.preventDefault();
    if(loading)return;
    setLoading(true);setError('');setMessage('');
    const cleanEmail=form.email.trim().toLowerCase();
    const cleanCompany=form.company.trim();
    if(!cleanCompany){setError('Renseignez le nom de votre entreprise.');setLoading(false);return}
    try{
      if(account){
        const {error:metadataError}=await supabase.auth.updateUser({data:{fabrique_company_name:cleanCompany}});
        if(metadataError) throw metadataError;
        const {error:membershipError}=await supabase.rpc('ensure_my_company_membership');
        if(membershipError) throw membershipError;
        router.replace('/diagnostic/');
        return;
      }
      const redirectTo=`${window.location.origin}/connexion/`;
      const {data,error:signError}=await supabase.auth.signUp({
        email:cleanEmail,
        password:form.password,
        options:{emailRedirectTo:redirectTo,data:{first_name:form.firstName.trim(),last_name:form.lastName.trim(),fabrique_company_name:cleanCompany}}
      });
      if(signError||!data.user){
        if(signError?.code==='weak_password') setError('Choisissez un mot de passe plus robuste.');
        else if(signError?.status===429) setError('Trop de tentatives. Patientez avant de réessayer.');
        else if(signError?.code==='signup_disabled') setError('Les inscriptions sont actuellement fermées.');
        else if(signError?.code==='user_already_exists') setError('Si vous avez déjà un compte, utilisez la page de connexion.');
        else setError('La création de compte est momentanément indisponible. Réessayez dans quelques instants.');
        return;
      }
      if(!data.session){
        setMessage('Si cette adresse est disponible, vous recevrez un email de confirmation. Ouvrez le lien dans le même navigateur pour accéder à votre espace entreprise.');
        return;
      }
      router.replace('/diagnostic/');
    }catch{
      setError('La création de compte est momentanément indisponible. Réessayez dans quelques instants.');
    }finally{
      setLoading(false);
    }
  }

  return <main className="auth-page"><section className="auth-card auth-card-wide">
    <Link href="/" className="auth-brand">La Fabrique à Impact</Link><p className="publicEyebrow">COMMENCER SIMPLEMENT</p><h1>Créer mon espace entreprise</h1>
    <p>{account ? `Connecté avec ${account}. Renseignez le nom de votre entreprise pour ouvrir votre espace.` : 'Renseignez vos coordonnées et choisissez le mot de passe de votre espace entreprise.'}</p>
    <form onSubmit={submit} className="auth-form">
      {!account&&<div className="auth-grid"><label>Prénom<input required value={form.firstName} onChange={field('firstName')} autoComplete="given-name" /></label><label>Nom<input required value={form.lastName} onChange={field('lastName')} autoComplete="family-name" /></label></div>}
      <label>Entreprise<input required maxLength={200} value={form.company} onChange={field('company')} autoComplete="organization" /></label>
      {!account&&<><label>Email professionnel<input type="email" required value={form.email} onChange={field('email')} autoComplete="email" /></label>
      <label>Mot de passe<input type="password" minLength={8} required value={form.password} onChange={field('password')} autoComplete="new-password" aria-describedby="password-hint" /><small id="password-hint">8 caractères minimum.</small></label></>}
      {error&&<p role="alert" className="auth-error">{error}</p>}{message&&<p role="status" className="auth-success">{message}</p>}
      <button className="btn primary" disabled={loading||checkingSession}>{loading?'Création…':'Créer mon espace'}</button>
    </form>
    <p className="auth-switch"><Link href="/confidentialite/">Comment vos données sont utilisées</Link></p>
    {message&&<p className="auth-switch"><Link href="/connexion/">Aller à la connexion</Link></p>}
    {!message&&!account&&<p className="auth-switch">Déjà un compte ? <Link href="/connexion/">Se connecter</Link></p>}
  </section></main>;
}
