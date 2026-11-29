import type { getPublicRseEvaluation } from '../lib/publicRseEvaluation';
import styles from './PublicRsePriorities.module.css';

type Priorities = ReturnType<typeof getPublicRseEvaluation>['priorities'];

export default function PublicRsePriorities({ priorities }: { priorities: Priorities }) {
  return (
    <ol className={styles.priorities} role="list">
      {priorities.map(({ title, action, indicator }) => (
        <li key={title}>
          <div>
            <h3>{title}</h3>
            <p>{action}</p>
            <p className={styles.indicator}><strong>Repère de suivi</strong> · {indicator}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
