type Q={id:string;label:string;pillar:string;key:string};
export const groups=[
  {pillar:'Stratégie & gouvernance',key:'strategy',questions:['Vos engagements et objectifs RSE sont-ils formalisés ?','Une personne est-elle clairement responsable du pilotage de la démarche RSE ?','Suivez-vous régulièrement des objectifs ou indicateurs RSE ?']},
  {pillar:'Environnement',key:'environment',questions:['Suivez-vous vos principaux impacts environnementaux (énergie, eau, déchets, émissions) ?','Avez-vous engagé des actions concrètes pour réduire vos consommations ou vos déchets ?','Mesurez-vous les résultats de vos actions environnementales ?']},
  {pillar:'Social & conditions de travail',key:'social',questions:['Avez-vous des actions structurées sur la santé, la sécurité ou les conditions de travail ?','Les compétences et besoins de formation de vos collaborateurs sont-ils suivis ?','Suivez-vous des indicateurs sociaux simples (absentéisme, turnover, accidents, formation) ?']},
  {pillar:'Achats responsables',key:'purchases',questions:['Intégrez-vous des critères RSE dans le choix de certains fournisseurs ?','Avez-vous formalisé vos attentes responsables auprès de vos fournisseurs ?','Évaluez-vous les risques ou performances RSE de vos fournisseurs stratégiques ?']},
  {pillar:'Ancrage territorial',key:'territory',questions:['Identifiez-vous vos principales parties prenantes locales ?','Votre entreprise mène-t-elle des actions ou partenariats avec son territoire ?','Savez-vous mesurer ou valoriser votre contribution locale (emplois, achats locaux, partenariats) ?']},
  {pillar:'Clients & marché',key:'clients',questions:['Pouvez-vous fournir facilement des preuves RSE à vos clients et donneurs d’ordre ?','Identifiez-vous les exigences RSE de vos principaux clients ou marchés ?','Valorisez-vous vos engagements RSE de manière factuelle dans vos offres ou réponses commerciales ?']}
];
export const questions:Q[]=groups.flatMap(g=>g.questions.map((label,i)=>({id:g.key+'_'+(i+1),label,pillar:g.pillar,key:g.key})));
export const levels=[{label:'Pas encore',value:0},{label:'En partie',value:1},{label:'Structuré',value:2}];
