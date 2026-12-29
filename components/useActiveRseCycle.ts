'use client';

import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { loadActiveRseCycle, type ActiveRseCycle } from '../lib/activeRseCycle';

export type CycleState =
  | { status: 'loading' }
  | { status: 'ready'; cycle: ActiveRseCycle }
  | { status: 'error'; message: string };

const CycleContext = createContext<CycleState>({ status: 'loading' });
const changed = 'journey-updated';

/** À appeler après chaque enregistrement qui peut faire avancer le parcours. */
export function refreshJourney() {
  window.dispatchEvent(new Event(changed));
}

/** Un seul chargement du cycle, partagé par le menu, l'accueil et le bas de chaque page. */
export function ActiveRseCycleProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [state, setState] = useState<CycleState>({ status: 'loading' });

  useEffect(() => {
    let request = 0;
    function load() {
      const mine = ++request;
      loadActiveRseCycle().then(cycle => {
        if (mine === request) setState({ status: 'ready', cycle });
      }).catch(error => {
        if (mine === request) setState({
          status: 'error',
          message: error instanceof Error ? error.message : 'Impossible de charger votre cycle RSE pour le moment.',
        });
      });
    }
    load();
    window.addEventListener(changed, load);
    return () => { request = -1; window.removeEventListener(changed, load); };
  }, [pathname]);

  return createElement(CycleContext.Provider, { value: state }, children);
}

export const useActiveRseCycle = () => useContext(CycleContext);
