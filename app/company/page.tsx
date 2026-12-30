'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { formatSiret, parseEmployeeCount, parseSiret, sizeBand } from '../../lib/companyProfile';
import CompanyOrganisation from './CompanyOrganisation';
import { refreshJourney } from '../../components/useActiveRseCycle';
import styles from './company.module.css';

const sectors = ['Industrie', 'Commerce', 'Services', 'BTP', 'Transport & logistique', 'Autre'];
type Profile = { id: string; name: string; band: string; canEdit: boolean; hasDiagnostic: boolean; userId: string };

export default function Company() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sector, setSector] = useState('');
  const [headcount, setHeadcount] = useState('');
  const [siret, setSiret] = useState('');
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let current = true;
    async function load() {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw userError ?? new Error('Session absente');
      const { data, error: memberError } = await supabase.from('company_members')
        .select('company_id,role,companies(name,sector,size_band,employee_count,siret)').eq('user_id', user.id).limit(1).maybeSingle();
      if (memberError || !data) throw memberError ?? new Error('Entreprise absente');
      const { data: diagnostic, error: diagnosticError } = await supabase.from('diagnostics').select('id').eq('company_id', data.company_id).limit(1).maybeSingle();
      if (diagnosticError) throw diagnosticError;
      const company = data.companies as unknown as { name: string; sector: string | null; size_band: string | null; employee_count: number | null; siret: string | null };
      if (!current) return;
      setProfile({ id: data.company_id, name: company.name, band: company.size_band ?? '', canEdit: ['owner', 'admin'].includes(data.role), hasDiagnostic: !!diagnostic, userId: user.id });
      setSector(company.sector ?? '');
      setHeadcount(company.employee_count === null ? '' : String(company.employee_count));
      setSiret(company.siret ? formatSiret(company.siret) : '');
    }
    load().catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!profile || saving) return;
    setError(''); setMessage('');
    const count = parseEmployeeCount(headcount);
    const cleanSiret = siret.trim() ? parseSiret(siret) : null;
    if (!sector) return setError('Choisissez votre secteur d’activité.');
    if (count === null) return setError('Indiquez votre effectif en nombre entier, par exemple 28.');
    if (siret.trim() && !cleanSiret) return setError('Le SIRET n’est pas valide : vérifiez ses 14 chiffres.');
    setSaving(true);
    const { error: updateError } = await supabase.from('companies').update({
      sector, employee_count: count, size_band: `${sizeBand(count)} personnes`, siret: cleanSiret, updated_at: new Date().toISOString(),
    }).eq('id', profile.id);
    setSaving(false);
    if (updateError) return setError('Votre fiche n’a pas pu être enregistrée. Réessayez.');
    refreshJourney();
    if (profile.hasDiagnostic) setMessage('Votre fiche est enregistrée.');
    else router.push('/diagnostic/');
  }

  if (failed) return <div className="modulePage"><h1>Mon entreprise</h1><p role="alert">Votre fiche ne peut pas être chargée pour le moment.</p><button className="button" type="button" onClick={() => window.location.reload()}>Réessayer</button></div>;
  if (!profile) return <p role="status">Chargement de votre fiche…</p>;

  return <div className="modulePage">
    <h1>Mon entreprise</h1>
    <p className={styles.lead}>Votre secteur et votre effectif servent à classer vos priorités et à savoir ce qu’un client peut vous demander.</p>
    <form className={styles.form} onSubmit={save} noValidate>
      <p className={styles.name}>{profile.name}</p>
      <fieldset disabled={!profile.canEdit}>
        <label>Secteur d’activité
          <select value={sector} onChange={event => setSector(event.target.value)}>
            <option value="">Choisir</option>
            {sectors.map(item => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>Nombre de salariés
          <input inputMode="numeric" maxLength={9} value={headcount} placeholder="Ex. 28" aria-describedby="headcount-help" onChange={event => setHeadcount(event.target.value)}/>
          <small id="headcount-help">{!headcount && profile.band ? `Tranche déjà enregistrée : ${profile.band}. Indiquez le nombre exact.` : 'Sans compter les dirigeants non salariés.'}</small>
        </label>
        <label>SIRET <em>(facultatif)</em>
          <input inputMode="numeric" maxLength={20} value={siret} placeholder="14 chiffres" onChange={event => setSiret(event.target.value)}/>
        </label>
      </fieldset>
      {!profile.canEdit && <p>Seul un responsable de l’espace peut modifier cette fiche.</p>}
      {error && <p role="alert" className={styles.error}>{error}</p>}
      {message && <p role="status" className={styles.success}>{message}</p>}
      {profile.canEdit && <button className={styles.submit} disabled={saving}>{saving ? 'Enregistrement…' : profile.hasDiagnostic ? 'Enregistrer' : 'Enregistrer et passer au diagnostic'}</button>}
    </form>
    <CompanyOrganisation key={`${profile.id}:${profile.userId}`} companyId={profile.id} userId={profile.userId}/>
  </div>;
}
