import part1 from './catalog-source/part1';
import part2 from './catalog-source/part2';
import part3 from './catalog-source/part3';
import part4 from './catalog-source/part4';
import part5 from './catalog-source/part5';

export type SourceCatalogItem={
  id:string;
  title:string;
  category:string;
  type:string;
  priority:string;
  model:string;
  refCount:number;
  legalReview:string;
};

type RawRow=readonly [string,string,string,string,string,string,number,string];
// Documents ajoutés par La Fabrique au catalogue d’origine.
const additions=[
  ['02-021','Présentation de la démarche à l’équipe','02 Gouvernance et strategie RSE','Guide','P1','LA FABRIQUE',0,'Selon contexte'],
  ['12-029','Guide : qu’est-ce qu’une bonne preuve ?','12 Mesure reporting audit et amelioration','Guide','P1','LA FABRIQUE',0,'Selon contexte'],
  ['08-029','Fiche fortes chaleurs et risques climatiques','08 Environnement climat et energie','Plan','P1','LA FABRIQUE',0,'Oui'],
  ['11-020','Fiche des réflexes de cybersécurité','11 Donnees numerique et IA responsable','Guide','P1','LA FABRIQUE',0,'Selon contexte'],
] as const;
// Titres d’origine remplacés : nom changé par la loi, ou trop étroit pour une petite entreprise.
const renamed:Record<string,string>={
  '06-034':'Trame d’entretien de parcours professionnel',
  '07-003':'Plan d’actions de prévention',
};
const raw=[...part1,...part2,...part3,...part4,...part5,...additions] as ReadonlyArray<RawRow>;

export const sourceCatalog:SourceCatalogItem[]=raw.map(r=>({
  id:r[0],title:renamed[r[0]]??r[1],category:r[2],type:r[3],priority:r[4],model:r[5],refCount:r[6],legalReview:r[7]
}));
export const sourceCatalogCount=sourceCatalog.length;
export const sourceCatalogCategories=Array.from(new Set(sourceCatalog.map(x=>x.category)));
export const sourceCatalogTypes=Array.from(new Set(sourceCatalog.map(x=>x.type))).sort((a,b)=>a.localeCompare(b,'fr'));
export const sourceCatalogPriorities=['P1','P2','P3'];
export const sourceCatalogModels=Array.from(new Set(sourceCatalog.map(x=>x.model)));
export function sourceCatalogById(id:string){return sourceCatalog.find(x=>x.id===id)}
