import { exercisesPath } from './rseExercises';

export type NavSection = { label: string; tabs: [href: string, label: string][] };

export const sections: NavSection[] = [
  { label: 'Accueil', tabs: [['/dashboard/', 'Accueil']] },
  { label: 'Mon diagnostic', tabs: [['/diagnostic/', 'Résultats et priorités'], ['/company/', 'Mon entreprise']] },
  { label: 'Ma démarche pas à pas', tabs: [['/demarche/', 'Étapes et validation'], ['/actions/', 'Plan d’action']] },
  { label: 'Mes preuves et documents', tabs: [['/proofs/', 'Mes preuves'], ['/workspace/', 'Mes documents']] },
  { label: 'Valoriser', tabs: [['/report/', 'Ma synthèse'], ['/client-requests/', 'Demandes clients'], ['/progress/', 'Mes résultats']] },
];

export const resources: [href: string, label: string][] = [['/library/', 'Bibliothèque de modèles'], ['/copilot/', 'Copilote RSE'], ['/veille-rse/', 'Veille RSE']];
export const learning: [href: string, label: string] = ['/learning/', 'Sensibilisation'];
export const practice: [href: string, label: string] = [exercisesPath, 'Passer à l’action'];

export const isOn = (pathname: string, href: string) => `${pathname.replace(/\/$/, '')}/`.startsWith(href);
export const sectionOf = (pathname: string) => sections.find(section => section.tabs.some(([href]) => isOn(pathname, href))
  || (section.tabs[0][0] === '/demarche/' && isOn(pathname, '/atelier/')));
