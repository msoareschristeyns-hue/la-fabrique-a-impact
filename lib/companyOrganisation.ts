import { supabase } from './supabase';

// Identifiant réservé à la fiche de l’espace, exclu des brouillons de documents.
export const companyOrganisationSlug = 'organisation-entreprise-rse';

export type CompanyProcess = {
  id: string;
  name: string;
  owner: string;
  scope: string;
  followUp: string;
};

export type CompanyOrganisation = {
  direction: string;
  referent: string;
  processes: CompanyProcess[];
};

export type CompanyOrganisationRecord = CompanyOrganisation & { revision: string | null };

const cleanText = (value: unknown) => typeof value === 'string' ? value.trim() : '';

export function readCompanyOrganisation(value: unknown): CompanyOrganisationRecord {
  const data = (value ?? {}) as Partial<CompanyOrganisationRecord>;
  const processes = Array.isArray(data.processes) ? data.processes.flatMap((row, index) => {
    const name = cleanText(row?.name);
    return name ? [{
      id: cleanText(row?.id) || `process-${index}`,
      name,
      owner: cleanText(row?.owner),
      scope: cleanText(row?.scope),
      followUp: cleanText(row?.followUp),
    }] : [];
  }) : [];
  return {
    revision: cleanText(data.revision) || null,
    direction: cleanText(data.direction),
    referent: cleanText(data.referent),
    processes,
  };
}

export function prepareCompanyOrganisation(organisation: CompanyOrganisation): CompanyOrganisation | null {
  const processes = organisation.processes.map(row => ({
    ...row,
    name: row.name.trim(),
    owner: row.owner.trim(),
    scope: row.scope.trim(),
    followUp: row.followUp.trim(),
  })).filter(row => row.name || row.owner || row.scope || row.followUp);
  if (processes.some(row => !row.name)) return null;
  return { direction: organisation.direction.trim(), referent: organisation.referent.trim(), processes };
}

export async function loadCompanyOrganisation(companyId: string, signal?: AbortSignal): Promise<CompanyOrganisationRecord> {
  const query = supabase.from('template_workspaces').select('values')
    .eq('company_id', companyId).eq('resource_slug', companyOrganisationSlug);
  if (signal) query.abortSignal(signal);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return readCompanyOrganisation(data?.values);
}

export async function writeCompanyOrganisation(companyId: string, userId: string, organisation: CompanyOrganisation, revision: string | null) {
  const values = { ...organisation, revision: crypto.randomUUID() };
  const updatedAt = new Date().toISOString();
  const workspaces = supabase.from('template_workspaces');
  const query = revision
    ? workspaces.update({ values, updated_at: updatedAt })
      .eq('company_id', companyId).eq('resource_slug', companyOrganisationSlug).eq('values->>revision', revision)
    : workspaces.insert({
      company_id: companyId, resource_slug: companyOrganisationSlug, template_title: 'Processus et responsables',
      status: 'draft', values, updated_at: updatedAt, created_by: userId,
    });
  const { data, error } = await query.select('resource_slug').maybeSingle();
  if (error?.code === '23505') return null;
  if (error) throw error;
  return data ? values : null;
}
