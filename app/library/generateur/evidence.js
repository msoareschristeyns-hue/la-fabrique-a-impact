(function(root){
const labels={
 criterion:'Exigence ou question (référence précise)',
 claim:'Affirmation ou réponse proposée',
 scope:'Périmètre et période réellement couverts',
 ref:'Identifiant ou titre communicable de la pièce',
 revision:'Version ou identifiant unique de la pièce',
 date:'Date de la pièce',
 owner:'Service émetteur ou propriétaire de la pièce',
 limit:'Limite de couverture ou motif de non-applicabilité',
 locator:'Localisation interne (non exportée vers le tiers)',
 action:'Action, pilote et échéance (interne)'
};
const decisions={'pending':'À vérifier','partial':'Partiellement étayée','supported':'Étayée selon la revue interne','na':'Non applicable'};
const requiredAnswer=['criterion','claim','scope','status'];
const requiredEvidence=['ref','revision','date','owner'];
const txt=(x)=>String(x??'').trim();
const get=(o,k)=>txt(o?.[k]);
const prettyDate=d=>d.split('-').reverse().join('/');
const audienceTypes={audit:'Certificateur / auditeur',client:'Client',supplier:'Fournisseur'};
function today(){
 const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function validDate(v,day){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||v>day||v<'1900-01-01')return false;
 const d=new Date(v+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===v;
}
function hasPrivateLink(s){return /(?:https?:\/\/|www\.|file:|smb:|\\\\|(?:^|\s)[a-z]:\\)/i.test(s);}
function assess(meta,rows,t=today()){
 const issues=[];const approved=get(meta,'approved');
 if(!get(meta,'recipient'))issues.push('Indiquer le nom du destinataire.');
 if(!audienceTypes[get(meta,'audience')])issues.push('Sélectionner le type de destinataire.');
 if(!get(meta,'version'))issues.push('Indiquer la version de la remise.');
 if(!get(meta,'reviewer'))issues.push('Identifier la personne qui a revu la remise.');
 if(!validDate(approved,t))issues.push('Indiquer la date réelle de revue, sans date future.');
 if(meta?.confirmed!==true)issues.push('Confirmer la revue du contenu et les droits de partage.');
 const selected=rows.map((r,i)=>[r,i+1]).filter(([r])=>r?.external===true);
 if(!selected.length)issues.push('Sélectionner au moins une réponse à transmettre.');
 for(const [r,n] of selected){
  const missing=requiredAnswer.filter(k=>!get(r,k)).map(k=>labels[k]||'statut');
  if(['supported','partial'].includes(r.status))missing.push(...requiredEvidence.filter(k=>!get(r,k)).map(k=>labels[k]));
  if(['partial','na'].includes(r.status)&&!get(r,'limit'))missing.push(labels.limit);
  if(missing.length)issues.push('Ligne '+n+' : compléter '+missing.join(', ')+'.');
  if(!['supported','partial','na'].includes(r.status))issues.push('Ligne '+n+' : réponse non transmissible tant qu’elle reste à vérifier.');
  if(r.status!=='na'&&get(r,'date')&&(!validDate(get(r,'date'),t)||(validDate(approved,t)&&get(r,'date')>approved)))issues.push('Ligne '+n+' : la date de la pièce doit être valide et au plus tard à la date de revue.');
  const fields=r.status==='na'?['criterion','claim','scope','limit']:['criterion','claim','scope','limit','ref','revision','owner'];
  if(fields.some(k=>hasPrivateLink(get(r,k))))issues.push('Ligne '+n+' : retirer les URL et chemins des champs destinés à la remise.');
 }
 return {issues,selected};
}
function internal(rows){
 const data=rows.filter(r=>requiredAnswer.concat(requiredEvidence,['limit','locator','action']).some(key=>key!=='status'&&get(r,key)));
 if(!data.length)return null;
 return {title:'Matrice de démonstration · usage interne',rows:[['Exigence et affirmation','Pièce et périmètre','État de revue et action'],...data.map(r=>[
  [get(r,'criterion')||'Exigence à préciser',get(r,'claim')].filter(Boolean).join(' — '),
  [get(r,'scope'),get(r,'ref'),get(r,'revision')?'Version : '+get(r,'revision'):'',get(r,'date')?'Date : '+prettyDate(get(r,'date')):'',get(r,'owner')?'Source : '+get(r,'owner'):'',get(r,'locator')?'Accès interne : '+get(r,'locator'):''].filter(Boolean).join(' ; ')||'Pièce et couverture à renseigner',
  [decisions[r.status]||decisions.pending,get(r,'limit'),get(r,'action')?'Action : '+get(r,'action'):''].filter(Boolean).join(' ; ')
 ])]};
}
const themes={env:'Environnement',social:'Social et droits humains',ethics:'Éthique',purchasing:'Achats responsables'};
const pillars={policy:'Politique',measure:'Action',results:'Résultat'};
function ecoReview(r,t=today()){
 const issues=[];
 if(r.status==='na'){
  if(!get(r,'criterion')||!get(r,'scope')||!get(r,'limit'))issues.push('motif ou périmètre non documenté');
  return issues.length?issues.join(' ; '):'Non applicable, motif saisi — à confirmer';
 }
 if(r.status==='pending'||!r.status)issues.push('réponse à vérifier');
 if(!themes[r.theme]||!pillars[r.pillar])issues.push('thème ou pilier non renseigné');
 if(!get(r,'criterion')||!get(r,'claim')||!get(r,'scope'))issues.push('option, réponse ou périmètre manquant');
 if(requiredEvidence.some(k=>!get(r,k))||!get(r,'page'))issues.push('pièce ou page / section manquante');
 if(!r.realDoc)issues.push('pièce utilisée en gestion et disponible non confirmée');
 if(r.status==='partial'&&!get(r,'limit'))issues.push('limite à préciser');
 const d=get(r,'date');
 if(!validDate(d,t))issues.push('date de la pièce à vérifier');
 else if(pillars[r.pillar]){
  const n=r.pillar==='results'?2:8;
  const [y,mo,dd]=t.split('-').map(Number);
  const daysInMonth=new Date(Date.UTC(y-n,mo,0)).getUTCDate();
  const cutoff=[y-n,String(mo).padStart(2,'0'),String(Math.min(dd,daysInMonth)).padStart(2,'0')].join('-');
  if(d<cutoff)issues.push('ancienneté au-delà du repère de '+n+' ans — vérifier la règle applicable');
 }
 return issues.length?'À revoir : '+issues.join(' ; '):'Pièce candidate à vérifier et joindre séparément';
}
function ecoMatrix(rows,t=today()){
 const present=rows.filter(r=>requiredAnswer.concat(requiredEvidence,['limit','locator','action','theme','pillar','page']).some(k=>k!=='status'&&get(r,k))||r.realDoc);
 if(!present.length)return null;
 return {title:'Matrice EcoVadis · revue interne des pièces candidates',rows:[['Question, réponse et couverture','Pièce candidate et passage','Contrôle et action'],...present.map(r=>[
  [themes[r.theme],pillars[r.pillar],get(r,'criterion'),get(r,'claim'),get(r,'scope'),get(r,'limit')?'Limite : '+get(r,'limit'):''].filter(Boolean).join(' ; ')||'Réponse à renseigner',
  [get(r,'ref'),get(r,'revision'),get(r,'date')?prettyDate(get(r,'date')):'',get(r,'owner'),get(r,'page')?'Passage : '+get(r,'page'):'',get(r,'locator')?'Accès interne : '+get(r,'locator'):''].filter(Boolean).join(' ; ')||'Pièce à rechercher',
  [ecoReview(r,t),get(r,'action')?'Action : '+get(r,'action'):''].filter(Boolean).join(' ; ')
 ])]};
}
function presentation(source,meta,rows,opts={}){
 if(source.id==='18')throw Error('La préparation EcoVadis est réservée à l’usage interne.');
 const review=assess(meta,rows,opts.today||today());
 if(review.issues.length)throw Error(review.issues[0]);
 return {
  title:'Bordereau de remise documentaire',status:'Remise préparée sur déclaration de revue interne',
  aim:'Ce bordereau décrit les réponses et leurs références partageables. Il ne contient pas les pièces originales et ne constitue ni une certification ni une garantie d’opposabilité.',
  identity:[],details:[
   ['Document de référence',source.title],
   ['Destinataire déclaré',audienceTypes[meta.audience]+' : '+get(meta,'recipient')],
   ['Version de la remise',get(meta,'version')],
   ['Revue déclarée par',get(meta,'reviewer')],
   ['Date de revue déclarée',prettyDate(get(meta,'approved'))]
  ],
  sections:[['Périmètre de la remise','Chaque réponse est limitée à la période et aux éléments indiqués. Une couverture partielle n’est pas présentée comme une réponse complète. Le destinataire peut demander la pièce autorisée ou sa consultation selon les modalités convenues.']],
  grids:[{title:'Réponses et références de preuve',rows:[['Exigence et réponse','Périmètre, statut et limites','Référence communicable'],...review.selected.map(([r])=>[
   get(r,'criterion')+' — '+get(r,'claim'),
   [get(r,'scope'),decisions[r.status],get(r,'limit')].filter(Boolean).join(' ; '),
   r.status==='na'?'Sans pièce revendiquée — voir le motif':[
    get(r,'ref'),'Version : '+get(r,'revision'),'Date : '+prettyDate(get(r,'date')),'Source : '+get(r,'owner')
   ].join(' ; ')
  ])]}],
  check:'Vérifier le destinataire, la version, les références communicables et les modalités d’accès aux pièces. Conserver séparément la version réellement transmise et sa date de transmission.',
  missing:[],handoff:true
 };
}
const api={labels,decisions,audienceTypes,themes,pillars,today,assess,internal,presentation,ecoReview,ecoMatrix};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LafiEvidence=api;
})(typeof window!=='undefined'?window:globalThis);
