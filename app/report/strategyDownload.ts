import type { RseStrategy, StrategySection } from '../../lib/rseStrategy';
import { supabase } from '../../lib/supabase';

const docx = require('../library/generateur/generator.js') as {
  fileName: (company: string, title: string) => string;
  createReport: (report: {
    title: string; company: string; date: string; summary: string; sections: StrategySection[];
  }) => Uint8Array<ArrayBuffer>;
  zip: (files: [string, Uint8Array<ArrayBuffer>][]) => Uint8Array<ArrayBuffer>;
};

function download(bytes: Uint8Array<ArrayBuffer>, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export async function downloadStrategy(strategy: RseStrategy, companyId: string, withAnnexes: boolean) {
  const name = docx.fileName(strategy.company, strategy.title);
  const word = docx.createReport({
    ...strategy,
    summary: [
      [strategy.sector, strategy.size ? `${strategy.size} salari�(s)` : ''].filter(Boolean).join(' � '),
      `${strategy.completedSteps}/${strategy.totalSteps} �tapes valid�es`,
      `${strategy.completedActions}/${strategy.totalActions} actions termin�es`,
    ].filter(Boolean).join(' � '),
  });

  if (!withAnnexes) {
    download(word, name, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    return;
  }

  const files: [string, Uint8Array<ArrayBuffer>][] = [[name, word]];
  for (const attachment of strategy.attachments) {
    if (!attachment.path.startsWith(`${companyId}/`)) {
      throw new Error(`Emplacement inaccessible pour � ${attachment.name} �.`);
    }
    const { data, error } = await supabase.storage.from('fabrique-rse-proofs').download(attachment.path);
    if (error || !data) throw new Error(`Le fichier � ${attachment.name} � n'a pas pu �tre r�cup�r�.`);
    files.push([attachment.name, new Uint8Array(await data.arrayBuffer())]);
  }
  download(docx.zip(files), name.replace(/\.docx$/, '.zip'), 'application/zip');
}
