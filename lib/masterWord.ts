type Block = { heading: string } | { text: string } | { rows: string[][] };
export type MasterWord = {
  company: string; title: string; draft: boolean; identity: string[][]; blocks: Block[];
};

const engine = require('../app/library/generateur/generator.js') as {
  createMaster(data: MasterWord): Uint8Array;
  fileName(company: string, title: string): string;
};

export function downloadMasterWord(data: MasterWord) {
  const bytes = Uint8Array.from(engine.createMaster(data));
  const url = URL.createObjectURL(new Blob([bytes.buffer], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = engine.fileName(data.company, (data.draft ? 'Brouillon - ' : '') + data.title);
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
