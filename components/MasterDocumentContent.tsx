import type { MasterWord } from '../lib/masterWord';
import styles from './MasterDocumentContent.module.css';

export default function MasterDocumentContent({ title, identity, blocks }: Pick<MasterWord, 'title' | 'identity' | 'blocks'>) {
  return <article className={styles.document} aria-label="Contenu du document Word">
    <h3>{title}</h3>
    <dl className={styles.identity}>{identity.map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    {blocks.map((block, index) => {
      if ('heading' in block) return <h4 key={index}>{block.heading}</h4>;
      if ('text' in block) return <p key={index}>{block.text}</p>;
      const [columns, ...rows] = block.rows;
      return <div key={index} className={styles.tableWrap}><table>
        <thead><tr>{columns.map((cell, index) => <th key={index} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
      </table></div>;
    })}
  </article>;
}
