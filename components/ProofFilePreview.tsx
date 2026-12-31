'use client';

import { useEffect, useState } from 'react';
import { openProofZip } from '../lib/proofZip';
import { readProofWorkbook, readWordProof, sheetPreviewColumns, sheetPreviewRows, type ProofParagraph } from '../lib/proofOfficePreview';
import styles from './ProofFilePreview.module.css';

type Workbook = Awaited<ReturnType<typeof readProofWorkbook>>;
type WorkbookRows = Awaited<ReturnType<Workbook['readSheet']>>;
type Parsed = { kind: 'pdf' | 'image'; url: string }
  | { kind: 'word'; blocks: Awaited<ReturnType<typeof readWordProof>>['blocks']; urls: Record<string, string> }
  | { kind: 'spreadsheet'; workbook: Workbook };
type PreviewState = { file: Blob; parsed?: Parsed; error?: string };

const formats: Record<string, string> = {
  pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
};

function Paragraph({ content, urls }: { content: ProofParagraph; urls: Record<string, string> }) {
  const values = content.segments.map((part, index) => {
    if ('image' in part) {
      return urls[part.image] ? <img key={index} src={urls[part.image]} alt="Illustration du document"/> : null;
    }
    return part.bold ? <strong key={index}>{part.text}</strong> : <span key={index}>{part.text}</span>;
  });
  return content.heading ? <h3>{values}</h3> : <p>{values}</p>;
}

function SpreadsheetPreview({ workbook }: { workbook: Workbook }) {
  const [index, setIndex] = useState(0);
  const [sheet, setSheet] = useState<{ index: number; data?: WorkbookRows }>();
  useEffect(() => {
    let active = true;
    workbook.readSheet(workbook.sheets[index]).then(data => {
      if (active) setSheet({ index, data });
    }).catch(() => { if (active) setSheet({ index }); });
    return () => { active = false; };
  }, [workbook, index]);
  const data = sheet?.index === index ? sheet.data : undefined;
  return <section className={styles.spreadsheet} aria-label="Aperçu du classeur">
    <label>Feuille <select value={index} onChange={event => setIndex(Number(event.target.value))}>
      {workbook.sheets.map((tab, index) => <option key={tab.path} value={index}>{tab.name}</option>)}
    </select></label>
    {sheet?.index !== index ? <p role="status">Chargement de la feuille…</p>
      : !data ? <p role="alert">Cette feuille ne peut pas être affichée. Téléchargez le fichier pour la consulter.</p>
      : data.rows.length === 0 ? <p>Cette feuille est vide.</p>
      : <>
        {data.truncated && <p>L’aperçu affiche jusqu’à {sheetPreviewRows} lignes et {sheetPreviewColumns} colonnes. Téléchargez le fichier pour consulter le reste.</p>}
        <div className={styles.tableWrap}><table aria-label={workbook.sheets[index].name}><tbody>
          {data.rows.map((row, i) => <tr key={i}><th scope="row">{i + 1}</th>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}
        </tbody></table></div>
      </>}
  </section>;
}

export default function ProofFilePreview({ file, fileName }: { file: Blob; fileName: string }) {
  const [state, setState] = useState<PreviewState>();
  useEffect(() => {
    let active = true;
    const urls: string[] = [];
    function objectUrl(blob: Blob) {
      const url = URL.createObjectURL(blob);
      urls.push(url);
      return url;
    }

    async function parse(): Promise<Parsed> {
      const extension = fileName.split('.').pop()?.toLowerCase() ?? '';
      const mime = formats[extension];
      if (mime) {
        return { kind: extension === 'pdf' ? 'pdf' : 'image', url: objectUrl(new Blob([file], { type: mime })) };
      }
      if (extension !== 'docx' && extension !== 'xlsx') throw Error('L’aperçu est indisponible pour ce format.');
      const zip = openProofZip(await file.arrayBuffer());
      if (extension === 'xlsx') return { kind: 'spreadsheet', workbook: await readProofWorkbook(zip) };
      const word = await readWordProof(zip);
      if (!active) throw Error('Aperçu fermé.');
      return { kind: 'word', blocks: word.blocks, urls: Object.fromEntries(
        Object.entries(word.images).map(([id, image]) => [id, objectUrl(image)]),
      ) };
    }

    parse().then(parsed => { if (active) setState({ file, parsed }); })
      .catch(() => { if (active) setState({ file, error: 'Le document ne peut pas être prévisualisé. Téléchargez-le pour le consulter.' }); });
    return () => { active = false; urls.forEach(url => URL.revokeObjectURL(url)); };
  }, [file, fileName]);

  if (state?.file !== file) return <p role="status">Préparation de l’aperçu…</p>;
  const parsed = state.parsed;
  if (!parsed) return <p role="alert">{state.error}</p>;
  if (parsed.kind === 'pdf') return <object className={styles.pdf} data={parsed.url} type="application/pdf" aria-label="Aperçu du PDF">
    <p>L’aperçu PDF est indisponible dans ce navigateur. Téléchargez le document pour le consulter.</p>
  </object>;
  if (parsed.kind === 'image') return <img className={styles.image} src={parsed.url} alt="Document joint à la preuve"/>;
  if (parsed.kind === 'spreadsheet') return <SpreadsheetPreview workbook={parsed.workbook}/>;
  if (parsed.kind !== 'word') return null;
  return <article className={styles.word} aria-label="Contenu du document">
    {parsed.blocks.map((block, i) => 'paragraph' in block
      ? <Paragraph key={i} content={block.paragraph} urls={parsed.urls}/>
      : <div key={i} className={styles.tableWrap}><table><tbody>{block.rows.map((row, j) => <tr key={j}>
        {row.map((cell, k) => <td key={k}>{cell.map((item, l) => <Paragraph key={l} content={item} urls={parsed.urls}/>)}</td>)}
      </tr>)}</tbody></table></div>)}
  </article>;
}
