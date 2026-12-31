'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, ClipboardList, Eye, FilePenLine, FolderCheck, Target, X } from 'lucide-react';
import { frameworkNames, type FrameworkName } from '../lib/frameworkReadiness';
import { documentBlocks, documentIdentity, masterHref, type MasterDocument, type MasterInfo } from '../lib/masterDocuments';
import { fetchMasterDocument, frameworkSelections } from '../lib/privateLibraryCatalog';
import MasterDocumentContent from './MasterDocumentContent';
import styles from './PrivateModelCatalog.module.css';

const shortcuts = [
  { id: '08-02', title: 'Preuves RSE', text: 'Lister les justificatifs, leur emplacement et leur statut.', href: '/proofs/', label: 'Ouvrir mes preuves', icon: FolderCheck },
  { id: '01-04', title: 'Priorités RSE', text: 'Justifier les enjeux retenus et les décisions de priorisation.', href: '/diagnostic/#priorites', label: 'Ouvrir mes priorités', icon: Target },
  { id: '01-05', title: 'Plan d’action RSE', text: 'Formaliser les objectifs, les actions, les responsables et les échéances.', href: '/actions/', label: 'Ouvrir mon plan d’action', icon: ClipboardList },
];

const territorialGroup = 'Territoire et zones d’activité';
const territorialModels = ['06-01', '06-02', '06-03', '10-014', '10-014A', '10-015', '10-017', '10-019', '10-020'];

const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

function useModelPreview(modelId: string) {
  const [document, setDocument] = useState<MasterDocument>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetchMasterDocument(modelId, controller.signal).then(data => {
      if (!controller.signal.aborted) setDocument(data);
    }).catch(error => {
      if (!controller.signal.aborted) setError(error.message);
    });
    return () => controller.abort();
  }, [modelId, attempt]);
  return { document, error, retry: () => { setError(''); setAttempt(value => value + 1); } };
}

function ModelPreview({ model }: { model: MasterInfo }) {
  const { document, error, retry } = useModelPreview(model.id);
  const [expanded, setExpanded] = useState(false);

  return <section className={styles.preview} aria-label="Fiche d’usage du modèle">
    <h3>{model.title}</h3>
    {error ? <p role="alert">{error}{' '}<button type="button" onClick={retry}>Réessayer</button></p>
      : !document ? <p role="status">Chargement de la fiche d’usage…</p>
      : <dl>
        <dt>Pourquoi ce document ?</dt><dd>{document.why}</dd>
        <dt>Données à reprendre et à compléter</dt><dd>{document.inputs}</dd>
        <dt>Validation et preuves à conserver</dt><dd>{document.check}</dd>
        <dt>Plan du document</dt><dd><ul>{document.body.filter(line => line.startsWith('= ')).map((line, index) => <li key={index}>{line.slice(2)}</li>)}</ul></dd>
      </dl>}
    <div className={styles.previewActions}>
      <Link className="button" href={masterHref(model.id)}><FilePenLine size={17} aria-hidden="true"/> Créer la preuve</Link>
      <button type="button" className="button ghost" disabled={!document} aria-expanded={expanded} aria-controls="apercu-dans-fiche"
        onClick={() => setExpanded(value => !value)}>
        <Eye size={17} aria-hidden="true"/> {expanded ? 'Masquer l’aperçu' : 'Aperçu du document'}
      </button>
    </div>
    <div id="apercu-dans-fiche" className={styles.inlineDocument} hidden={!expanded}>
      {expanded && document && <MasterDocumentContent title={document.title} identity={documentIdentity({})} blocks={documentBlocks(document.body, {})}/>}
    </div>
  </section>;
}

function WordPreview({ model, onClose }: { model: MasterInfo; onClose: () => void }) {
  const panel = useRef<HTMLDialogElement>(null);
  const { document, error, retry } = useModelPreview(model.id);

  useEffect(() => {
    const dialog = panel.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return <dialog ref={panel} className={styles.wordDialog} aria-labelledby="document-preview-title" onClose={onClose}>
    <header className={styles.wordHeader}>
      <div>
        <h2 id="document-preview-title">Aperçu du document</h2>
        <p>Consultez la trame complète et ses tableaux avant de la personnaliser.</p>
      </div>
      <button type="button" className={styles.closePreview} onClick={() => panel.current?.close()} aria-label="Fermer l’aperçu">
        <X size={20} aria-hidden="true"/>
      </button>
    </header>
    <div className={styles.wordBody}>
      {error ? <p role="alert">{error}{' '}<button type="button" onClick={retry}>Réessayer</button></p>
        : !document ? <p role="status">Chargement du document…</p>
        : <MasterDocumentContent title={document.title} identity={documentIdentity({})} blocks={documentBlocks(document.body, {})}/>}
    </div>
    <footer className={styles.wordFooter}>
      <Link className="button" href={masterHref(model.id)}><FilePenLine size={17} aria-hidden="true"/> Créer la preuve</Link>
    </footer>
  </dialog>;
}

export default function PrivateModelCatalog({ models }: { models: MasterInfo[] }) {
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState('');
  const [group, setGroup] = useState('');
  const [framework, setFramework] = useState<FrameworkName | ''>('');
  const [previewId, setPreviewId] = useState('');
  const [wordId, setWordId] = useState('');
  const groupOptions = useMemo(() => [...new Set(models.filter(model => !collection || model.collection === collection)
    .map(model => model.group))].sort((a, b) => a.localeCompare(b, 'fr')), [collection, models]);
  const filter = normalize(query.trim());
  const list = models.filter(model => (!collection || model.collection === collection)
    && (!group || model.group === group || (group === territorialGroup && territorialModels.includes(model.id)))
    && (!framework || frameworkSelections[framework].includes(model.id))
    && normalize(model.title + ' ' + model.group + ' ' + model.id).includes(filter));
  const preview = models.find(model => model.id === previewId);
  const word = models.find(model => model.id === wordId);

  function showPreview(id: string) {
    if (previewId === id) { setPreviewId(''); return; }
    setPreviewId(id);
    requestAnimationFrame(() => document.getElementById('apercu-modele')?.focus());
  }

  return <section className={styles.catalog} aria-labelledby="modeles-rse">
    {word && <WordPreview key={word.id} model={word} onClose={() => setWordId('')}/>}
    <div className={styles.shortcuts}>
      {shortcuts.filter(item => models.some(model => model.id === item.id)).map(({ id, title, text, href, label, icon: Icon }) => (
        <article className={styles.shortcut} key={id}>
          <div className={styles.icon}><Icon size={20} aria-hidden="true"/></div>
          <h2>{title}</h2><p>{text}</p>
          <div className={styles.links}>
            <Link href={masterHref(id)}>Créer la preuve <ArrowRight size={16} aria-hidden="true"/></Link>
            <button type="button" className={styles.textButton} aria-label={'Fiche d’usage · ' + title} onClick={() => {
              setQuery(''); setCollection(''); setGroup(''); setFramework(''); showPreview(id);
            }}><BookOpen size={16} aria-hidden="true"/> Fiche d’usage</button>
            <button type="button" className={styles.textButton} aria-label={'Aperçu du document · ' + title} onClick={() => setWordId(id)}>
              <Eye size={16} aria-hidden="true"/> Aperçu du document
            </button>
            <Link href={href}>{label}</Link>
          </div>
        </article>
      ))}
    </div>

    <div className={styles.panel}>
      <div className={styles.heading}>
        <h2 id="modeles-rse">Modèles de documents RSE</h2>
        <p>Consultez la fiche d’usage, prévisualisez la trame et créez la preuve à partir de « Mon entreprise ».</p>
      </div>
      <div className={styles.filters}>
        <label>Rechercher un modèle<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Titre, thème ou référence"/></label>
        <label>Collection<select value={collection} onChange={event => { setCollection(event.target.value); setGroup(''); }}>
          <option value="">Toutes les collections</option>
          <option value="parcours">Démarche pas à pas</option>
          <option value="bibliotheque">Modèles complémentaires</option>
        </select></label>
        <label>Thème ou étape<select value={group} onChange={event => setGroup(event.target.value)}>
          <option value="">Tous les thèmes</option>
          <option>{territorialGroup}</option>
          {groupOptions.map(value => <option key={value}>{value}</option>)}
        </select></label>
        <label>Référentiel<select value={framework} onChange={event => setFramework(event.target.value as FrameworkName | '')}>
          <option value="">Tous les référentiels</option>
          {frameworkNames.map(name => <option key={name}>{name}</option>)}
        </select></label>
      </div>
      {framework && <p className={styles.frameworkNote}>Sélection de documents utiles pour préparer {framework}, à compléter selon votre périmètre et les critères qui s’appliquent à votre entreprise.{' '}
        <Link href={'/frameworks/plan/?framework=' + encodeURIComponent(framework)}>Ouvrir le plan de préparation</Link>
      </p>}
      <div className={styles.resultInfo}>
        <p role="status">{list.length} {list.length === 1 ? 'modèle' : 'modèles'}{list.length !== models.length && ' sur ' + models.length}</p>
        {(query || collection || group || framework) && <button type="button" className={styles.textButton} onClick={() => {
          setQuery(''); setCollection(''); setGroup(''); setFramework(''); setPreviewId('');
        }}>Réinitialiser les filtres</button>}
      </div>
      {preview && list.some(model => model.id === preview.id) && <div tabIndex={-1} id="apercu-modele" className={styles.previewTarget}>
        <ModelPreview key={preview.id} model={preview}/>
      </div>}
      {list.length === 0 ? <p>Aucun modèle ne correspond à ces filtres.</p> :
        <ul className={styles.list}>{list.map(model => <li key={model.id}>
          <div><h3>{model.title}</h3><span>{model.group}</span></div>
          <div className={styles.rowActions}>
            <button type="button" className={styles.textButton} aria-label={'Fiche d’usage · ' + model.title} aria-pressed={preview?.id === model.id}
              onClick={() => showPreview(model.id)}><BookOpen size={16} aria-hidden="true"/> Fiche d’usage</button>
            <button type="button" className={styles.textButton} aria-label={'Aperçu du document · ' + model.title} onClick={() => setWordId(model.id)}>
              <Eye size={16} aria-hidden="true"/> Aperçu du document
            </button>
            <Link href={masterHref(model.id)} aria-label={'Créer la preuve · ' + model.title}><FilePenLine size={16} aria-hidden="true"/> Créer la preuve</Link>
          </div>
        </li>)}</ul>}
    </div>
  </section>;
}
