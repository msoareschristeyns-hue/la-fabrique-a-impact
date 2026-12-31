'use client';

import { useState } from 'react';
import PrivateModelCatalog from '../../components/PrivateModelCatalog';
import { usePrivateModelIndex } from '../../components/usePrivateModelIndex';
import { useActiveRseCycle } from '../../components/useActiveRseCycle';

export default function Library() {
  const cycle = useActiveRseCycle();
  const [attempt, setAttempt] = useState(0);
  const catalog = usePrivateModelIndex(cycle.status === 'ready', attempt);

  return <div className="modulePage">
    <header className="moduleHead">
      <h1>Bibliothèque de modèles</h1>
      <p className="actionLead">Retrouvez les documents de la démarche et les modèles complémentaires à personnaliser.</p>
    </header>
    {catalog?.models ? <PrivateModelCatalog models={catalog.models}/>
      : cycle.status === 'error' ? <p role="alert">{cycle.message}</p>
      : catalog?.error ? <p role="alert">{catalog.error}{' '}
        <button type="button" className="button" onClick={() => setAttempt(value => value + 1)}>Réessayer</button>
      </p>
      : <p role="status">Chargement des modèles…</p>}
  </div>;
}
