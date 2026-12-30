'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { loadCompanyOrganisation, prepareCompanyOrganisation, writeCompanyOrganisation, type CompanyOrganisationRecord, type CompanyProcess } from '../../lib/companyOrganisation';
import styles from './company.module.css';

const processFields = [
  ['name', 'Nom du processus', 'Ex. Achats et approvisionnements', 120],
  ['owner', 'Responsable du processus', 'Nom ou fonction', 120],
  ['scope', 'Activités ou sites concernés', 'Ex. Matières premières et sous-traitance', 200],
  ['followUp', 'Indicateur ou fréquence de suivi', 'Ex. Taux de service revu chaque mois', 200],
] as const;

export default function CompanyOrganisation({ companyId, userId }: { companyId: string; userId: string }) {
  const [values, setValues] = useState<CompanyOrganisationRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (window.location.hash === '#processus-responsables') {
      document.getElementById('processus-responsables')?.scrollIntoView();
    }
    const controller = new AbortController();
    loadCompanyOrganisation(companyId, controller.signal).then(result => {
      if (!controller.signal.aborted) setValues(result);
    }).catch(() => {
      if (!controller.signal.aborted) setError('Les processus ne peuvent pas être chargés pour le moment.');
    });
    return () => controller.abort();
  }, [companyId]);

  function updateValues(update: (current: CompanyOrganisationRecord) => CompanyOrganisationRecord) {
    setValues(current => current && update(current));
    setMessage('');
  }

  function updateProcess(id: string, field: keyof Omit<CompanyProcess, 'id'>, value: string) {
    updateValues(current => ({
      ...current, processes: current.processes.map(row => row.id === id ? { ...row, [field]: value } : row),
    }));
  }

  function addProcess() {
    const process = { id: crypto.randomUUID(), name: '', owner: '', scope: '', followUp: '' };
    updateValues(current => ({ ...current, processes: [...current.processes, process] }));
  }

  async function saveOrganisation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values || saving) return;
    setError('');
    setMessage('');
    const organisation = prepareCompanyOrganisation(values);
    if (!organisation) {
      setError('Indiquez le nom de chaque processus renseigné.');
      return;
    }
    setSaving(true);
    try {
      const saved = await writeCompanyOrganisation(companyId, userId, organisation, values.revision);
      if (!saved) {
        setError('La fiche a changé depuis son ouverture. Copiez votre saisie, puis rechargez la page.');
        return;
      }
      setValues(saved);
      setMessage('L’organisation et les processus sont enregistrés.');
    } catch {
      setError('La fiche n’a pas pu être enregistrée. Votre saisie reste affichée. Réessayez.');
    } finally {
      setSaving(false);
    }
  }

  if (!values) return <section className={`${styles.form} ${styles.organisation}`}>
    <h2 id="processus-responsables">Processus et responsables</h2>
    {error ? <><p role="alert" className={styles.error}>{error}</p><button className={styles.submit} type="button" onClick={() => window.location.reload()}>Réessayer</button></>
      : <p role="status">Chargement des processus…</p>}
  </section>;

  return <form className={`${styles.form} ${styles.organisation}`} onSubmit={saveOrganisation} aria-labelledby="processus-responsables">
    <h2 id="processus-responsables">Processus et responsables</h2>
    <p>Indiquez qui coordonne la RSE, puis listez vos processus clés et les personnes qui les suivent. Ces informations sont partagées avec les membres de l’espace RSE.</p>
    <fieldset disabled={saving}>
      <div className={styles.formGrid}>
        <label>Direction ou personne qui valide
          <input value={values.direction} maxLength={120} placeholder="Ex. Direction générale" onChange={event => {
            const direction = event.currentTarget.value;
            updateValues(current => ({ ...current, direction }));
          }}/>
        </label>
        <label>Référent RSE
          <input value={values.referent} maxLength={120} placeholder="Nom ou fonction" onChange={event => {
            const referent = event.currentTarget.value;
            updateValues(current => ({ ...current, referent }));
          }}/>
        </label>
      </div>
      <div className={styles.processList}>
        {!values.processes.length && <p className={styles.emptyProcesses}>Ajoutez un premier processus, par exemple les achats, la production ou les ressources humaines.</p>}
        {values.processes.map((row, index) => <fieldset className={styles.process} key={row.id}>
          <legend>Processus {index + 1}</legend>
          <div className={styles.formGrid}>
            {processFields.map(([key, label, placeholder, maxLength]) => <label key={key}>{label}
              <input value={row[key]} placeholder={placeholder} maxLength={maxLength} onChange={event => updateProcess(row.id, key, event.currentTarget.value)}/>
            </label>)}
          </div>
          <button className={styles.processButton} type="button" onClick={() => updateValues(current => ({
            ...current, processes: current.processes.filter(item => item.id !== row.id),
          }))} aria-label={`Retirer le processus ${row.name || index + 1}`}>
            <X aria-hidden="true"/>Retirer
          </button>
        </fieldset>)}
      </div>
      <button className={styles.processButton} type="button" onClick={addProcess}><Plus aria-hidden="true"/>Ajouter un processus</button>
    </fieldset>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {message && <p role="status" className={styles.success}>{message}</p>}
    <button className={styles.submit} disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer les processus et responsables'}</button>
  </form>;
}
