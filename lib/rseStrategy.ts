import { rsePillars, type ActiveRseCycle } from './activeRseCycle';
import { programSteps, skipKey } from './program';
import { documentKey, programDocumentRecorded, programPosition, validStepKey, type ProgramEvidence } from './rseProgramFlow';

export type StrategyAction = {
  id: string;
  title: string;
  description: string | null;
  pillar: string | null;
  priority_id: string | null;
  owner_name: string | null;
  due_date: string | null;
  status: string;
  expected_proof: string | null;
};

export type StrategyProof = {
  id: string;
  title: string;
  proof_type: string;
  pillar: string | null;
  action_id: string | null;
  storage_path: string | null;
  file_name: string | null;
  validated_at: string;
};

export type StrategyTemplate = {
  resource_slug: string;
  status: string;
  values: unknown;
  completed_at: string | null;
};

export type StrategyBlock =
  | { kind: 'text'; text: string }
  | { kind: 'heading'; text: string; href?: string }
  | { kind: 'table'; rows: string[][] };

export type StrategySection = { id: string; title: string; blocks: StrategyBlock[] };

const text = (value: string): StrategyBlock => ({ kind: 'text', text: value });
const heading = (value: string, href?: string): StrategyBlock => ({ kind: 'heading', text: value, href });
const table = (labels: string[], rows: string[][]): StrategyBlock => ({ kind: 'table', rows: [labels, ...rows] });
const statusNames: Record<string, string> = { todo: '� faire', in_progress: 'En cours', done: 'Termin�e' };
const calendarDate = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'medium' });

export function strategyDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : calendarDate.format(date);
}

function fields(values: unknown): [string, string][] {
  return Object.entries((values ?? {}) as Record<string, unknown>)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string' && !!entry[1].trim() && !entry[0].startsWith('__'))
    .map(([label, value]) => [label.replaceAll('_', ' ').replace(/^./, first => first.toLocaleUpperCase('fr')), value.trim()]);
}

function originalFileName(proof: StrategyProof) {
  return (proof.file_name?.split(/[\\/]/).pop() || proof.title)
    .replace(/[<>:"\\/|?*\u0000-\u001f]/g, '-').replace(/[. ]+$/g, '').slice(0, 170) || 'document';
}

export function buildRseStrategy({
  cycle, evidence, actions, templates, proofs, generatedAt,
}: {
  cycle: ActiveRseCycle;
  evidence: ProgramEvidence;
  actions: StrategyAction[];
  templates: StrategyTemplate[];
  proofs: StrategyProof[];
  generatedAt: string;
}) {
  const { diagnostic, priorities, company } = cycle;
  const position = programPosition(evidence.progress);
  const complete = position.completed === position.total && !!diagnostic && priorities.length === 3;
  const priorityById = new Map(priorities.map(priority => [priority.id, priority]));
  const templateBySlug = new Map(templates.map(template => [template.resource_slug, template]));
  const actionById = new Map(actions.map(action => [action.id, action]));
  const attachments = proofs.filter(proof => proof.storage_path).map((proof, index) => ({
    id: proof.id, path: proof.storage_path!, name: `Annexes/${index + 1} - ${originalFileName(proof)}`,
  }));
  const fileByProof = new Map(attachments.map(attachment => [attachment.id, attachment.name]));
  const namedDocuments = new Map<string, { number: number; title: string; data: [string, string][]; href?: string }>();

  const documentSections = programSteps.flatMap(step => {
    const blocks: StrategyBlock[] = step.themes.flatMap(theme => {
      return theme.documents.flatMap(doc => {
        const reference = evidence.progress[documentKey(theme, doc)];
        const template = doc.slug ? templateBySlug.get(doc.slug) : undefined;
        const inWorkspace = !reference || reference === programDocumentRecorded;
        if (!reference && template?.status !== 'completed') return [];
        if (!inWorkspace) return [heading(doc.title), text(`${theme.title} � R�f�rence d�clar�e par l'entreprise - ${reference}`)];

        const data = template?.status === 'completed' ? fields(template.values) : [];
        const href = template?.status === 'completed' ? doc.href : undefined;
        const date = template?.status === 'completed' && template.completed_at ? ` � ${strategyDate(template.completed_at)}` : '';
        let annex = '';
        if (doc.slug && data.length) {
          if (!namedDocuments.has(doc.slug)) {
            namedDocuments.set(doc.slug, { number: namedDocuments.size + 1, title: doc.title, data, href });
          }
          annex = ` � Annexe ${namedDocuments.get(doc.slug)!.number}`;
        }
        const availability = template?.status === 'completed'
          ? 'Document valid� dans la plateforme'
          : 'Validation enregistr�e � version valid�e indisponible dans la plateforme';
        return [heading(doc.title, href), text(`${theme.title} � ${availability}${date}${annex}`)];
      });
    });
    return blocks.length ? [heading(step.title), ...blocks] : [];
  });

  const context = evidence.cadrage?.values ?? {};
  const steering = [
    'P�rim�tre de la d�marche', 'Motivations principales', 'R�f�rent RSE', 'Sponsor de la d�marche',
    'R�f�rent de la d�marche', 'Modalit�s de pilotage', 'Ambition � 12 mois', 'Objectifs � 12 mois', 'Indicateurs de d�part',
  ].filter(key => context[key]?.trim()).map(key => [key, context[key].trim()]);
  const sections: StrategySection[] = [
    { id: 'diagnostic', title: 'R�sultats du diagnostic', blocks: [
      ...(diagnostic ? [
        text(`Diagnostic du ${strategyDate(diagnostic.created_at)} � Score global ${diagnostic.score}/100`),
        table(['Pilier', 'Score'], rsePillars.map(pillar => [pillar,
          diagnostic.pillar_scores?.[pillar] == null ? 'Non �valu�' : `${diagnostic.pillar_scores[pillar]}/100`])),
      ] : [text('Le diagnostic reste � r�aliser.')]),
      ...(steering.length ? [
        heading('Cadrage, objectifs et pilotage'),
        ...steering.flatMap(([label, value]) => [heading(label), text(value)]),
      ] : []),
    ] },
    { id: 'priorites', title: 'Priorit�s RSE', blocks: priorities.length ? priorities.flatMap(priority => [
      heading(`${priority.rank}. ${priority.title || priority.pillar}`),
      ...(priority.rationale ? [text(priority.rationale)] : []),
      text(`${actions.filter(action => action.priority_id === priority.id).length} action(s) rattach�e(s) dans le plan.`),
    ]) : [text('Vos priorit�s seront propos�es � l'issue du diagnostic.')] },
    { id: 'plan', title: 'Plan d'action', blocks: actions.length ? actions.flatMap(action => {
      const priority = action.priority_id ? priorityById.get(action.priority_id) : undefined;
      const subject = priority ? `Priorit� ${priority.rank} � ${priority.title || priority.pillar}` : action.pillar;
      return [
        heading(action.title),
        ...(subject ? [text(subject)] : []),
        ...(action.description ? [text(action.description)] : []),
        table(['Responsable', '�ch�ance', 'Statut'], [[action.owner_name?.trim() || '� d�signer',
          action.due_date ? strategyDate(action.due_date) : '� fixer', statusNames[action.status] ?? action.status]]),
        ...(action.expected_proof ? [text(`Preuve attendue - ${action.expected_proof}`)] : []),
      ];
    }) : [text('Ajoutez vos premi�res actions dans la d�marche.')] },
    { id: 'etapes', title: 'Bilan des huit �tapes', blocks: [
      table(['�tape', 'Suivi'], programSteps.map(step => {
        const validatedAt = evidence.progress[validStepKey(step)];
        const skipped = step.themes.filter(theme => evidence.progress[skipKey(theme)]).length;
        const status = validatedAt ? `Valid�e le ${strategyDate(validatedAt)}` : step.id === position.current?.id ? '� valider' : 'Verrouill�e';
        return [`${step.id}. ${step.title}`, skipped ? `${status} � ${skipped} sujet(s) �cart�(s)` : status];
      })),
    ] },
    { id: 'documents', title: 'Documents et preuves valid�s', blocks: [
      ...(documentSections.length ? documentSections : [text('Les documents valid�s feront partie du registre au fil des �tapes.')]),
      ...(proofs.length ? [
        heading('Preuves valid�es dans � Mes preuves et documents �'),
        table(['Document', 'Validation', 'Emplacement'], proofs.map(proof => [
          `${proof.title} � ${proof.proof_type}`,
          strategyDate(proof.validated_at),
          [proof.action_id ? actionById.get(proof.action_id)?.title : proof.pillar,
            fileByProof.get(proof.id) || 'Entr�e sans fichier joint'].filter(Boolean).join(' � '),
        ])),
      ] : []),
    ] },
  ];

  if (namedDocuments.size) sections.push({
    id: 'annexes', title: 'Annexes des documents renseign�s',
    blocks: [...namedDocuments.values()].flatMap(doc => [
      heading(`${doc.number}. ${doc.title}`, doc.href),
      ...doc.data.flatMap(([label, value]) => [heading(label), text(value)]),
    ]),
  });

  return {
    title: complete ? 'Strat�gie RSE' : 'Synth�se RSE en cours',
    company: company.name || 'Votre entreprise',
    date: strategyDate(generatedAt),
    sector: diagnostic?.sector || company.sector,
    size: diagnostic?.size_band || company.size_band,
    complete, completedSteps: position.completed, totalSteps: position.total,
    score: diagnostic?.score,
    completedActions: actions.filter(action => action.status === 'done').length,
    totalActions: actions.length,
    sections, attachments,
  };
}

export type RseStrategy = ReturnType<typeof buildRseStrategy>;
