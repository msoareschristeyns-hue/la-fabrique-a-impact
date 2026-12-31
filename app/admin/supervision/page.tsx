'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, Building2, ClipboardList, Clock3, Mail, Search, ShieldCheck, UserRoundPlus } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { programSteps, programThemes } from '../../../lib/program';
import { supabase } from '../../../lib/supabase';
import styles from './page.module.css';

type View = 'registrations' | 'companies';
type RegistrationStatus = 'pending' | 'to_link' | 'linked';
type JourneyStatus = 'to_start' | 'running' | 'finished';

type Registration = {
  id: string; email: string | null; full_name: string | null; declared_company: string | null;
  companies: { id: string; name: string; role: string }[];
  registration_status: RegistrationStatus; created_at: string; email_confirmed_at: string | null; last_sign_in_at: string | null;
};
type Company = {
  id: string; name: string; sector: string | null; employee_count: number | null; created_at: string;
  diagnostic_score: number | null; diagnostic_at: string | null; journey_updated_at: string | null;
  completed_steps: number; current_step: number | null; current_theme: string | null; quizzes_passed: number;
  journey_status: JourneyStatus;
};
type Detail = {
  company: Company;
  members: { id: string; name: string | null; email: string | null; role: string; last_sign_in_at: string | null }[];
  activity: { actions: number; actionsDone: number; proofs: number; proofsValidated: number };
  journey: { id: string; step: number; qcm_at: string | null; skipped: boolean; tasks_done: number; tasks_total: number; docs_done: number; docs_total: number }[];
  validatedSteps: Record<string, string>;
};
type Dashboard = {
  totals: { registrations: number; recent: number; pending: number; companies: number; ongoing: number; finished: number };
  rows: (Registration | Company)[];
  totalRows: number;
};

const pageSize = 20;
const registrations = { pending: 'Email à confirmer', to_link: 'Entreprise à rattacher', linked: 'Compte rattaché' };
const journeys = { to_start: 'À démarrer', running: 'En cours', finished: 'Terminé' };
const companyRoles: Record<string, string> = { owner: 'Propriétaire', admin: 'Administrateur', member: 'Membre', advisor: 'Conseiller' };
const dateFormat = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'medium' });
const dateTimeFormat = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'medium', timeStyle: 'short' });
function dateLabel(value: string | null | undefined, showTime = false) {
  const date = value ? new Date(value) : undefined;
  return date && !Number.isNaN(date.valueOf()) ? (showTime ? dateTimeFormat : dateFormat).format(date) : '—';
}

function CompanyDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const [detail, setDetail] = useState<Detail>();
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    supabase.rpc('super_admin_company', { p_company: id }).abortSignal(controller.signal).then(result => {
      if (controller.signal.aborted) return;
      if (result.error) setError('Le suivi de cette entreprise est indisponible.');
      else if (!result.data) setError('Cette entreprise est introuvable.');
      else setDetail(result.data as Detail);
    });
    return () => controller.abort();
  }, [id, retry]);

  useEffect(() => { if (detail) title.current?.focus(); }, [detail]);

  return <section className={styles.panel} aria-labelledby="titre-client">
    <button className={styles.back} type="button" onClick={onClose}><ArrowLeft size={16}/> Retour à la liste</button>
    <h2 id="titre-client" ref={title} tabIndex={-1}>{detail?.company.name ?? 'Fiche entreprise'}</h2>
    {error ? <p role="alert">{error} <button type="button" className={styles.back} onClick={() => { setError(''); setRetry(value => value + 1); }}>Réessayer</button></p>
      : !detail ? <p role="status">Chargement du suivi…</p>
      : <>
        <p className={styles.muted}>{[detail.company.sector, detail.company.employee_count === null ? null : detail.company.employee_count + ' salariés', 'Entreprise créée le ' + dateLabel(detail.company.created_at)].filter(Boolean).join(' · ')}</p>
        <dl className={styles.summary}>
          <div><dt>Diagnostic</dt><dd>{detail.company.diagnostic_score === null ? 'À réaliser' : detail.company.diagnostic_score + '/100'}</dd></div>
          <div><dt>Étapes validées</dt><dd>{detail.company.completed_steps}/{programSteps.length}</dd></div>
          <div><dt>QCM réussis</dt><dd>{detail.company.quizzes_passed}/{programThemes.length}</dd></div>
          <div><dt>Actions terminées</dt><dd>{detail.activity.actionsDone}/{detail.activity.actions}</dd></div>
          <div><dt>Preuves validées</dt><dd>{detail.activity.proofsValidated}/{detail.activity.proofs}</dd></div>
        </dl>
        <h3>Étapes et sous-étapes</h3>
        <div className={styles.steps}>
          {programSteps.map(step => {
            const validated = detail.validatedSteps[step.id];
            const active = step.id === detail.company.current_step;
            const stageThemes = detail.journey.filter(theme => theme.step === step.id);
            return <details key={step.id} open={active || undefined}>
              <summary><b>{step.id}. {step.title}</b><span>{validated ? 'Validée le ' + dateLabel(validated) : active ? 'Étape actuelle' : 'À venir'}</span></summary>
              <div className={styles.tableWrap}>
                <table>
                  <thead><tr><th scope="col">Sous-étape</th><th scope="col">Tâches</th><th scope="col">Documents validés</th><th scope="col">QCM</th></tr></thead>
                  <tbody>{stageThemes.map((theme, index) => {
                    const ready = theme.skipped || (theme.tasks_done === theme.tasks_total && theme.docs_done === theme.docs_total);
                    const unlocked = active && stageThemes.slice(0,index).every(previous => previous.qcm_at && (
                      previous.skipped || (previous.tasks_done === previous.tasks_total && previous.docs_done === previous.docs_total)
                    ));
                    return <tr key={theme.id}>
                    <th scope="row">{programThemes.find(item => item.id === theme.id)?.title ?? theme.id}</th>
                    <td>{theme.skipped ? 'Non concerné' : theme.tasks_done + '/' + theme.tasks_total}</td>
                    <td>{theme.skipped ? 'Non concerné' : theme.docs_done + '/' + theme.docs_total}</td>
                    <td>{theme.qcm_at ? <span className={styles.done}>Réussi le {dateLabel(theme.qcm_at)}</span> : validated ? '—' :
                      ready && unlocked ? 'À réussir' : 'À débloquer'}</td>
                    </tr>;
                  })}</tbody>
                </table>
              </div>
            </details>;
          })}
        </div>
        <h3>Comptes rattachés</h3>
        {detail.members.length ? <div className={styles.tableWrap}><table>
          <thead><tr><th scope="col">Compte</th><th scope="col">Rôle</th><th scope="col">Dernière connexion</th></tr></thead>
          <tbody>{detail.members.map(member => <tr key={member.id}>
            <th scope="row">{member.name ?? member.email ?? 'Compte'}{member.name && member.email && <small>{member.email}</small>}</th>
            <td>{companyRoles[member.role] ?? member.role}</td><td>{dateLabel(member.last_sign_in_at, true)}</td>
          </tr>)}</tbody>
        </table></div> : <p>Aucun compte rattaché.</p>}
      </>}
  </section>;
}

export default function SupervisionPage() {
  const [view, setView] = useState<View>('registrations');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState<Dashboard>();
  const [resultView, setResultView] = useState<View>();
  const [error, setError] = useState('');
  const [restricted, setRestricted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState('');
  const returnFocus = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    supabase.rpc('super_admin_dashboard', {
      p_view: view, p_query: query, p_filter: filter, p_offset: page * pageSize,
    }).abortSignal(controller.signal).then(response => {
      if (controller.signal.aborted) return;
      setLoading(false);
      if (response.error) {
        setResult(undefined);
        if (response.error.code === '42501') setRestricted(true);
        else setError('Le tableau de bord est indisponible pour le moment.');
      } else {
        const data = response.data as Dashboard;
        if (page > 0 && data.totalRows <= page * pageSize) setPage(Math.max(0, Math.ceil(data.totalRows / pageSize) - 1));
        else { setResult(data); setResultView(view); }
      }
    });
    return () => controller.abort();
  }, [view, query, filter, page, refresh]);

  function chooseView(next: View, nextFilter = 'all') {
    setView(next); setFilter(nextFilter); setPage(0); setSearch(''); setQuery(''); setCompany('');
  }

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery(search.trim()); setPage(0);
  }

  function showCompany(id: string, button: HTMLButtonElement) {
    returnFocus.current = button;
    setCompany(id);
  }

  function closeCompany() {
    setCompany('');
    requestAnimationFrame(() => returnFocus.current?.focus());
  }

  const totals = result?.totals;
  const cards = totals ? [
    { label: 'Inscriptions', count: totals.registrations, icon: UserRoundPlus, view: 'registrations', filter: 'all' },
    { label: 'Nouvelles · 30 jours', count: totals.recent, icon: Clock3, view: 'registrations', filter: 'recent' },
    { label: 'Emails à confirmer', count: totals.pending, icon: Mail, view: 'registrations', filter: 'pending' },
    { label: 'Entreprises', count: totals.companies, icon: Building2, view: 'companies', filter: 'all' },
    { label: 'Parcours en cours', count: totals.ongoing, icon: ClipboardList, view: 'companies', filter: 'running' },
    { label: 'Parcours terminés', count: totals.finished, icon: ShieldCheck, view: 'companies', filter: 'finished' },
  ] as const : [];

  return <main className="modulePage">
    <header className={styles.header}>
      <Link href="/admin/" className={styles.back}><ArrowLeft size={16}/> Administration</Link>
      <h1>Super administration</h1>
      <p className="actionLead">Suivez les inscriptions, les entreprises et leur progression dans la démarche RSE.</p>
    </header>
    {restricted ? <p role="alert">Ce tableau de bord est réservé au super administrateur.</p> : <>
      {cards.length > 0 && <section className={styles.cards} aria-label="Indicateurs de la plateforme">
        {cards.map(({ label, count, icon: Icon, view, filter }) => <button key={label} type="button" onClick={() => chooseView(view, filter)}>
          <Icon size={18} aria-hidden="true"/><strong>{count}</strong><span>{label}</span>
        </button>)}
      </section>}
      {company && <CompanyDetail key={company} id={company} onClose={closeCompany}/>}
      <section className={styles.panel} aria-labelledby="titre-super-liste">
        <div className={styles.toolbar}>
          <nav aria-label="Vues de supervision">
            <button type="button" aria-pressed={view === 'registrations'} onClick={() => chooseView('registrations')}>Inscriptions</button>
            <button type="button" aria-pressed={view === 'companies'} onClick={() => chooseView('companies')}>Parcours clients</button>
          </nav>
          <button type="button" className={styles.back} onClick={() => setRefresh(value => value + 1)} disabled={loading}>Actualiser</button>
        </div>
        <h2 id="titre-super-liste">{view === 'registrations' ? 'Toutes les inscriptions' : 'Suivi des entreprises'}</h2>
        <form className={styles.filters} onSubmit={applySearch}>
          <label>Rechercher<input value={search} onChange={event => setSearch(event.target.value)} type="search" maxLength={120}
            placeholder={view === 'registrations' ? 'Nom, email ou entreprise' : 'Entreprise ou secteur'}/></label>
          <label>Statut<select value={filter} onChange={event => { setFilter(event.target.value); setPage(0); }}>
            <option value="all">Tous les statuts</option>
            {view === 'registrations' && <option value="recent">Création dans les 30 derniers jours</option>}
            {Object.entries(view === 'registrations' ? registrations : journeys).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
          </select></label>
          <button className="button" type="submit"><Search size={16} aria-hidden="true"/> Rechercher</button>
        </form>
        {error ? <p role="alert">{error}</p> : loading || resultView !== view ? <p role="status">Chargement des données…</p> : result && <>
          <p role="status" className={styles.muted}>{result.totalRows} résultat{result.totalRows > 1 ? 's' : ''}</p>
          {result.rows.length > 0 && <div className={styles.tableWrap}>{view === 'registrations' ? <table>
            <thead><tr><th scope="col">Compte</th><th scope="col">Entreprise</th><th scope="col">Création du compte</th><th scope="col">Statut</th><th scope="col">Dernière connexion</th></tr></thead>
            <tbody>{(result.rows as Registration[]).map(row => <tr key={row.id}>
              <th scope="row">{row.full_name ?? row.email ?? 'Compte'}{row.full_name && row.email && <small>{row.email}</small>}</th>
              <td>{row.companies.length ? row.companies.map(item => <button className={styles.rowLink} type="button" key={item.id}
                onClick={event => showCompany(item.id, event.currentTarget)}>{item.name}<ArrowRight size={14} aria-hidden="true"/></button>) : row.declared_company ?? '—'}</td>
              <td>{dateLabel(row.created_at, true)}</td><td>{registrations[row.registration_status]}</td><td>{dateLabel(row.last_sign_in_at, true)}</td>
            </tr>)}</tbody>
          </table> : <table>
            <thead><tr><th scope="col">Entreprise</th><th scope="col">Diagnostic</th><th scope="col">Étape actuelle</th><th scope="col">Avancement</th><th scope="col">Mise à jour du parcours</th></tr></thead>
            <tbody>{(result.rows as Company[]).map(row => <tr key={row.id}>
              <th scope="row"><button className={styles.rowLink} type="button" onClick={event => showCompany(row.id, event.currentTarget)}>
                {row.name}<ArrowRight size={14} aria-hidden="true"/></button>{row.sector && <small>{row.sector}</small>}</th>
              <td>{row.diagnostic_score === null ? 'À réaliser' : row.diagnostic_score + '/100'}</td>
              <td>{row.journey_status === 'running' ? <>
                {row.current_step}. {programSteps.find(step => step.id === row.current_step)?.title}
                <small>{programThemes.find(theme => theme.id === row.current_theme)?.title ?? 'Étape à valider'}</small>
              </> : journeys[row.journey_status]}</td>
              <td><progress value={row.completed_steps} max={programSteps.length} aria-label={'Avancement de ' + row.name}/>
                <small>{row.completed_steps}/{programSteps.length} étapes · {row.quizzes_passed} QCM</small></td>
              <td>{dateLabel(row.journey_updated_at, true)}</td>
            </tr>)}</tbody>
          </table>}</div>}
          {result.totalRows > pageSize && <nav className={styles.pagination} aria-label="Pagination">
            <button type="button" disabled={page === 0} onClick={() => setPage(current => current - 1)}>Précédent</button>
            <span>Page {page + 1} sur {Math.ceil(result.totalRows / pageSize)}</span>
            <button type="button" disabled={(page + 1) * pageSize >= result.totalRows} onClick={() => setPage(current => current + 1)}>Suivant</button>
          </nav>}
        </>}
      </section>
    </>}
  </main>;
}
