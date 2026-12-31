import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { proofHref } from '../lib/generatedProofs';
import type { LinkedProof } from '../lib/linkedProofs';
import styles from './ProofProgress.module.css';

const labels = {
  missing: 'Preuve à créer',
  pending: 'Preuve à valider',
  validated: 'Preuve validée',
  unavailable: 'Statut de la preuve indisponible',
};

export default function ProofProgress({ proof, subject, createHref, createLabel = 'Créer la preuve',
  validatedExternally = false, validatedHref, unavailable = false }: {
  proof?: LinkedProof;
  subject: string;
  createHref?: string;
  createLabel?: string;
  validatedExternally?: boolean;
  validatedHref?: string;
  unavailable?: boolean;
}) {
  const status = unavailable ? 'unavailable' : proof?.status ?? (validatedExternally ? 'validated' : 'missing');
  const href = proof ? proofHref(proof.id) : status === 'validated' ? validatedHref : createHref;
  const label = proof || status === 'validated' ? 'Ouvrir la preuve' : createLabel;
  return <div className={styles.progress}>
    <span className={styles[status]}>{labels[status]}</span>
    {href && <Link href={href} aria-label={label + ' · ' + subject}>
      {label}<ArrowRight size={14} aria-hidden="true"/>
    </Link>}
  </div>;
}
