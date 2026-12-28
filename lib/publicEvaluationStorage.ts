import { getPublicRseEvaluation } from './publicRseEvaluation';

const key = 'fabrique-impact-public-evaluation';
const questionCount = 12;

export type PublicContact = { email: string; firstname: string; lastname: string; company: string };
export type StoredEvaluation = { answers: number[]; contact: PublicContact; createdAt: Date };

export function saveStoredEvaluation(answers: number[], contact: PublicContact) {
  try {
    const { score } = getPublicRseEvaluation(answers);
    localStorage.setItem(key, JSON.stringify({ answers, score, contact, created_at: new Date().toISOString() }));
  } catch {
    // Un navigateur peut bloquer le stockage. Le résultat reste affiché.
  }
}

// Le contenu du navigateur n'est pas fiable : tout est revérifié, et le score recalculé.
export function readStoredEvaluation(): StoredEvaluation | null {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null');
    const answers = raw?.answers;
    if (!Array.isArray(answers) || answers.length !== questionCount) return null;
    if (!answers.every(answer => Number.isInteger(answer) && answer >= 0 && answer <= 3)) return null;
    const createdAt = new Date(raw.created_at);
    if (Number.isNaN(createdAt.getTime())) return null;
    const text = (value: unknown) => typeof value === 'string' ? value.trim().slice(0, 200) : '';
    return {
      answers, createdAt,
      contact: {
        email: text(raw.contact?.email), firstname: text(raw.contact?.firstname),
        lastname: text(raw.contact?.lastname), company: text(raw.contact?.company),
      },
    };
  } catch {
    return null;
  }
}

export function clearStoredEvaluation() {
  try { localStorage.removeItem(key); } catch { /* Stockage indisponible : rien à effacer. */ }
}
