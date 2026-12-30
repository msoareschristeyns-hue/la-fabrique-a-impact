(function(root){
const fields=[['company','Nom de l’entreprise','organization',160],['address','Adresse','street-address',160],['postcode','Code postal','postal-code',16],['city','Ville','address-level2',100],['ape','Code APE / NAF','off',16],['siret','SIRET','off',24],['activity','Activité exercée','off',200],['scope','Sites ou périmètre habituel','off',200],['direction','Direction / approbation','off',120],['achats','Responsable achats','off',120],['rse','Référent RSE','off',120],['rh','Responsable RH','off',120],['hse','Responsable santé, sécurité, environnement','off',120],['operations','Responsable exploitation','off',120],['qualite','Responsable qualité','off',120]];
const tailored={
 '01':['Parties prenantes ou demandes à suivre','Ex. Donneurs d’ordre, salariés, fournisseurs clés'],
 '02':['Source d’information principale','Ex. Entretien équipe, registre, revue documentaire'],
 '03':['Méthode ou parties prenantes consultées','Ex. Atelier avec direction, achats et production'],
 '04':['Priorité de la période','Ex. Réduire les ruptures sur les matières critiques'],
 '05':['Fréquence de revue','Ex. Revue mensuelle des écarts'],
 '06':['Espace de stockage des preuves','Ex. Dossier partagé réservé aux responsables autorisés'],
 '07':['Engagement prioritaire de la direction','Ex. Réduire les rebuts et mesurer le résultat'],
 '08':['Canal de signalement interne','Ex. Adresse ou fonction désignée par l’entreprise'],
 '09':['Source du contrôle de conformité','Ex. Registre officiel et procédure interne'],
 '10':['Site ou procédé examiné','Ex. Atelier, lavage, conditionnement'],
 '11':['Compteur ou unité de suivi','Ex. Compteur principal, relevés mensuels en kWh'],
 '12':['Unité de travail et activité observée','Ex. Réception et manutention, équipe de journée'],
 '13':['Population suivie','Ex. Salariés du site, au 31 décembre'],
 '14':['Familles d’achats concernées','Ex. Matières premières, emballages et prestations'],
 '15':['Famille ou fournisseur concerné','Ex. Emballage carton ou périmètre du contrat'],
 '16':['Client et référence du questionnaire','Ex. Client A, questionnaire achats 2027'],
 '17':['Destinataire et référence du questionnaire','Ex. Client A, questionnaire achats 2027'],
 '18':['Entité évaluée et référence du questionnaire reçu','Ex. Site A, campagne 2027, version du questionnaire']
};
const defaults={direction:'la direction',achats:'la fonction achats',rse:'le référent RSE',rh:'la fonction RH',hse:'la fonction santé, sécurité et environnement',operations:'le responsable d’exploitation',qualite:'la fonction qualité'};
const normalize=v=>String(v??'').trim();
function prepare(model,name,profile={},doc={},opts={}){
 const value=k=>normalize(profile[k]);
 const company=normalize(name);
 const scope=normalize(doc.scope)||value('scope');
 const defs={...Object.fromEntries(Object.keys(defaults).map(k=>[k,value(k)||defaults[k]])),entreprise:company||'l’entreprise',perimetre:scope||'le périmètre à confirmer',activite:value('activity')||'l’activité à préciser'};
 const fill=s=>String(s??'').replace(/\{\{(\w+)\}\}/g,(token,k,offset,body)=>{const v=defs[k]||'À renseigner';return (!offset||/[.!?]\s*$/.test(body.slice(0,offset)))?v[0].toLocaleUpperCase('fr-FR')+v.slice(1):v;});
 const identity=[['Adresse',[value('address'),[value('postcode'),value('city')].filter(Boolean).join(' ')].filter(Boolean).join(', ')],['Code APE / NAF',value('ape')],['SIRET',value('siret')],['Activité',value('activity')]].filter(r=>r[1]);
 const missing=[];
 if(!scope)missing.push('périmètre');
 const role={ '01':'rse','02':'rse','03':'rse','04':'rse','05':'rse','06':'rse','07':'direction','08':'direction','09':'hse','10':'hse','11':'operations','12':'hse','13':'rh','14':'achats','15':'achats','16':'qualite','17':'qualite','18':'rse'}[model.id]||'rse';
 if(!value(role))missing.push(fields.find(f=>f[0]===role)?.[1]?.toLowerCase()||'responsable');
 if(!normalize(doc.period))missing.push('période');
 if(role!=='direction'&&!value('direction'))missing.push('approbateur');
 if(model.id==='01'&&!value('activity'))missing.push('activité');
 const details=[['Périmètre',scope||'À renseigner'],['Période',normalize(doc.period)||'À renseigner'],['Version de travail',normalize(doc.version)||'0.1'],['Pilote du document',value(role)||'À désigner'],['Approbateur pressenti',value('direction')||'À désigner']];
 if(normalize(doc.detail))details.push([tailored[model.id][0],normalize(doc.detail)]);
 if(normalize(doc.linkedPolicy))details.push(['Engagement lié au projet',normalize(doc.linkedPolicy)]);
 const sections=model.sections.map(row=>row.map(fill));
 if(model.id==='01'){
   const org=fields.slice(8).map(([k,l])=>[l,value(k)]).filter(r=>r[1]);
   if(org.length) sections.push(['Responsables déclarés',...org.map(([l,v])=>l+' : '+v)]);
 }
 const grids=[];
 if(model.id==='01'){
   const processes=Array.isArray(opts.processes)?opts.processes.filter(row=>normalize(row?.name)):[];
   const processRows=processes.map(row=>[normalize(row.name),normalize(row.owner)||'À désigner',normalize(row.scope),normalize(row.followUp)]);
   if(!processRows.length)missing.push('processus et responsables');
   if(processes.some(row=>!normalize(row.owner)))missing.push('responsables des processus à désigner');
   grids.push({
     title:'Processus et responsables',
     rows:[['Processus','Responsable','Activités ou sites concernés','Indicateur ou fréquence de suivi'],...(processRows.length?processRows:[['À renseigner','À désigner','','']])],
   });
 }
 if(model.appendix)grids.push({title:model.appendixTitle||'Mise en pratique',rows:model.appendix.map(r=>r.map(fill))});
 if(!model.policy){
 const rows=opts.examples?[model.grid[0],['EXEMPLE FICTIF : '+model.grid[1][0],...model.grid[1].slice(1)],...model.grid.slice(2)]:[model.grid[0],...model.grid.slice(2)];
 grids.push({title:model.gridTitle||'Suivi à renseigner avec les données de l’entreprise',rows:rows.map(r=>r.map(fill))});
 }
 return {company,title:model.title,identity,details,sections,grids,missing,aim:fill(model.aim),check:fill(model.check),status:model.id==='18'?'Préparation interne · ne pas déposer':model.id==='17'?'Brouillon de compilation · ne pas transmettre avant validation':'Brouillon · non approuvé'};
}
const api={fields,tailored,prepare};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LafiProfile=api;
})(typeof window!=='undefined'?window:globalThis);
