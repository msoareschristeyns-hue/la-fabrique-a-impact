type Block = { heading: string } | { text: string } | { rows: string[][] };
export type MasterWord = {
  company: string; title: string; draft: boolean; identity: string[][]; blocks: Block[];
};

const engine = require('../app/library/generateur/generator.js') as {
  createMaster(data: MasterWord): Uint8Array;
  fileName(company: string, title: string): string;
};

export function buildMasterFile(data: MasterWord) {
  const bytes = Uint8Array.from(engine.createMaster(data));
  const name = engine.fileName(data.company, (data.draft ? 'Brouillon - ' : '') + data.title);
  return new File([bytes.buffer], name, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

export function downloadMasterWord(data: MasterWord | File) {
  const file = data instanceof File ? data : buildMasterFile(data);
  const url = URL.createObjectURL(file);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = file.name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
