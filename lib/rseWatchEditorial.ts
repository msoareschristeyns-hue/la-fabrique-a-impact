export const watchFields = {
  source_url: ['Lien direct de la source', 1500],
  source_label: ['Nom de la source', 100],
  source_date: ['Date de publication de la source', 10],
  topic: ['Type ou thème', 100],
  title: ['Titre', 180],
  summary: ['Ce qui change', 1800],
  audience: ['Entreprises concernées', 300],
  action: ['Action conseillée', 1000],
  deadline: ['Échéance', 200],
  model_id: ['Identifiant du modèle', 5],
  model_label: ['Nom du modèle', 130],
} as const;

export type WatchField = keyof typeof watchFields;
export type WatchDraft = Record<WatchField, string | null>;
export type WatchStatus = 'draft' | 'published' | 'archived';
export type WatchEntry = WatchDraft & { id: string; revision: string; status: WatchStatus };
export const watchFieldNames = Object.keys(watchFields) as WatchField[];
export const watchTable = 'platform_documents';
export const watchCategory = 'veille-rse';
export const watchDocumentType = 'veille-rse';
export const watchColumns = 'id,title,description,url,is_published,updated_at';
export const watchOptionalFields = new Set<WatchField>(['deadline', 'model_id', 'model_label']);

export function watchSourceUrl(text: string) {
  const url = new URL(text);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Utilisez une source HTTPS.');
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (key.toLowerCase().startsWith('utm_')) url.searchParams.delete(key);
  }
  return url.href;
}

export function readWatchDraft(input: unknown): WatchDraft {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Une fiche doit être un objet.');
  const fields = input as Record<string, unknown>;
  const draft = {} as WatchDraft;
  for (const name of watchFieldNames) {
    const [label, limit] = watchFields[name];
    const raw = fields[name];
    if (raw != null && typeof raw !== 'string') throw new Error(label + ' doit être un texte.');
    const value = typeof raw === 'string' ? raw.trim() : '';
    if (!value && !watchOptionalFields.has(name)) throw new Error(label + ' est obligatoire.');
    if (value.length > limit) throw new Error(label + ' est trop long.');
    draft[name] = value || null;
  }

  const date = draft.source_date!;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Indiquez une date au format AAAA-MM-JJ.');
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date || date.startsWith('0000-')) {
    throw new Error('La date de la source est invalide.');
  }

  draft.source_url = watchSourceUrl(draft.source_url!);
  if (draft.source_url.length > watchFields.source_url[1]) throw new Error('Le lien normalisé est trop long.');
  if (Boolean(draft.model_id) !== Boolean(draft.model_label) || (draft.model_id && !/^\d{2}-\d{2}$/.test(draft.model_id))) {
    throw new Error('Renseignez le nom et un identifiant de modèle au format 00-00, ou laissez les deux vides.');
  }
  return draft;
}

export function readWatchBatch(text: string) {
  const entries: unknown = JSON.parse(text);
  if (!Array.isArray(entries) || entries.length < 1 || entries.length > 25) throw new Error('Importez un tableau de 1 à 25 fiches.');
  return entries.map((entry, index) => {
    try {
      return readWatchDraft(entry);
    } catch (error) {
      throw new Error('Fiche ' + (index + 1) + ' · ' + (error instanceof Error ? error.message : 'Format invalide.'));
    }
  });
}

export async function watchDraftId(sourceUrl: string) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('lafi-veille-rse:' + sourceUrl)));
  const bytes = digest.slice(0, 16);
  bytes[6] = (bytes[6] & 15) | 128;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

type StoredWatch = {
  id: string;
  title: string;
  description: string | null;
  url: string | null;
  is_published: boolean;
  updated_at: string;
};

export function watchDocument(draft: WatchDraft, status: WatchStatus) {
  const { title, source_url, ...details } = draft;
  return {
    title: title!,
    url: source_url!,
    description: JSON.stringify({ ...details, archived: status === 'archived' }),
    is_published: status === 'published',
    category: watchCategory,
    document_type: watchDocumentType,
  };
}

export function readWatchDocument(row: StoredWatch): WatchEntry[] {
  try {
    const details = JSON.parse(row.description ?? '');
    const draft = readWatchDraft({ ...details, title: row.title, source_url: row.url });
    return [{
      ...draft, id: row.id, revision: row.updated_at,
      status: row.is_published ? 'published' : details.archived === true ? 'archived' : 'draft',
    }];
  } catch {
    return [];
  }
}
