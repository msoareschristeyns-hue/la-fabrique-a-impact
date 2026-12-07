import { useEffect, useState } from 'react';
import { loadActiveRseCycle, type ActiveRseCycle } from '../lib/activeRseCycle';

type CycleState =
  | { status: 'loading' }
  | { status: 'ready'; cycle: ActiveRseCycle }
  | { status: 'error'; message: string };

export function useActiveRseCycle(enabled = true, pathname?: string) {
  const [state, setState] = useState<CycleState>({ status: 'loading' });

  useEffect(() => {
    if (!enabled) {
      setState({ status: 'loading' });
      return;
    }
    let current = true;
    setState({ status: 'loading' });
    loadActiveRseCycle().then(cycle => {
      if (current) setState({ status: 'ready', cycle });
    }).catch(error => {
      if (current) {
        setState({
          status: 'error',
          message: error instanceof Error ? error.message : 'Impossible de charger votre cycle RSE pour le moment.',
        });
      }
    });
    return () => { current = false; };
  }, [enabled, pathname]);

  return state;
}
