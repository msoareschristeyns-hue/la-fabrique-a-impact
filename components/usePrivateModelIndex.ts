'use client';

import { useEffect, useState } from 'react';
import type { MasterInfo } from '../lib/masterDocuments';
import { fetchMasterIndex } from '../lib/privateLibraryCatalog';

export function usePrivateModelIndex(enabled: boolean, attempt: number) {
  const [result, setResult] = useState<{ attempt: number; models?: MasterInfo[]; error?: string }>();
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetchMasterIndex(controller.signal).then(models => {
      if (!controller.signal.aborted) setResult({ attempt, models });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ attempt, error: error.message });
    });
    return () => controller.abort();
  }, [enabled, attempt]);
  return enabled && result?.attempt === attempt ? result : undefined;
}
