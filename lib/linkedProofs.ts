export type AttachedProof = { id: string; storage_path: string | null; validated_at: string | null };
export type LinkedProof = { id: string; status: 'pending' | 'validated' };

/** Les pièces reçues en premier sont les plus récentes. Une validation couvre l’attendu. */
export function indexLinkedProofs<T extends AttachedProof>(rows: readonly T[], keyFor: (row: T) => string | null) {
  const proofs: Record<string, LinkedProof> = {};
  for (const row of rows) {
    const key = keyFor(row);
    if (!key || !row.storage_path) continue;
    const previous = proofs[key];
    if (!previous || (previous.status === 'pending' && row.validated_at)) {
      proofs[key] = { id: row.id, status: row.validated_at ? 'validated' : 'pending' };
    }
  }
  return proofs;
}
