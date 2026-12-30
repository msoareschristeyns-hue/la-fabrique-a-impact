'use client';

import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {supabase} from '../../../lib/supabase';
import {loadCompanyOrganisation, type CompanyOrganisation} from '../../../lib/companyOrganisation';
import {docx,evidence,emptyEvidence,makeLogo,models,profile,profileKey,readProfile,trustedLogo,type Evidence,type FormValues,type Logo,type Model} from './engine';
import styles from './generator.module.css';

type Workspace={userId:string;id:string;name:string;activity:string;logoUrl:string|null;organisation:CompanyOrganisation|null};
const policyCatalog:Record<string,string>={'07':'02-001','08':'04-001','14':'05-012','15':'05-014'};

export default function GeneratorPage(){
 const [workspace,setWorkspace]=useState<Workspace|null>(null);
 const [error,setError]=useState('');
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
  let active=true;
  const controller=new AbortController();
  const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{
   if(event==='SIGNED_OUT'&&active){active=false;controller.abort();setWorkspace(null);setError('Reconnectez-vous pour ouvrir votre espace documentaire.');}
  });
  (async()=>{
   try{
    const {data:{user},error:userError}=await supabase.auth.getUser();
    if(userError||!user)throw Error('Reconnectez-vous pour ouvrir votre espace documentaire.');
    const {data,error:memberError}=await supabase.from('company_members')
     .select('company_id,companies(name,sector,logo_url)').eq('user_id',user.id)
     .limit(1).abortSignal(controller.signal).maybeSingle();
    if(memberError||!data)throw Error('Impossible de lire la fiche de votre espace entreprise.');
    const company=(Array.isArray(data.companies)?data.companies[0]:data.companies) as {name:string;sector:string|null;logo_url:string|null}|null;
    if(!company?.name)throw Error('Renseignez le nom de votre entreprise dans les paramètres.');
    const organisation=await loadCompanyOrganisation(data.company_id,controller.signal).catch(()=>null);
    if(active)setWorkspace({userId:user.id,id:data.company_id,name:company.name,activity:company.sector||'',logoUrl:company.logo_url?trustedLogo(company.logo_url,data.company_id):null,organisation});
   }catch(e){if(active)setError(e instanceof Error?e.message:'Impossible de charger votre espace entreprise.');}
  })();
  return()=>{active=false;controller.abort();subscription.unsubscribe();};
 },[attempt]);
 return <main className={`modulePage ${styles.root}`}>
  <div className="moduleHead"><Link href="/library/">Bibliothèque RSE</Link><h1>Générateur de documents</h1><p className="actionLead">Préparez vos documents Word à partir de la fiche de votre entreprise.</p></div>
  {workspace?<Workshop key={`${workspace.userId}:${workspace.id}`} workspace={workspace}/>:error?<div className={styles.card}><p role="alert">{error}</p><button className="button" onClick={()=>{setError('');setAttempt(v=>v+1);}}>Réessayer</button>{' '}<Link href="/connexion/">Se connecter</Link></div>:<p role="status">Vérification de votre espace entreprise…</p>}
 </main>;
}

function Workshop({workspace}: {workspace:Workspace}){
 const key=profileKey(workspace.userId,workspace.id);
 const defaults={activity:workspace.activity,direction:workspace.organisation?.direction??'',rse:workspace.organisation?.referent??''};
 const [profileValues,setProfileValues]=useState<FormValues>(()=>{
  try{
   const stored=readProfile(localStorage,key);
   return {...defaults,...stored,direction:defaults.direction||stored.direction||'',rse:defaults.rse||stored.rse||''};
  }catch{return defaults;}
 });
 const [saved,setSaved]=useState('');
 const [logo,setLogo]=useState<Logo|null>(null);
 const [logoState,setLogoState]=useState(workspace.logoUrl?'Lecture du logo de l’espace…':'');
 const [loadingLogo,setLoadingLogo]=useState(!!workspace.logoUrl);
 const [logoChoices,setLogoChoices]=useState<Record<string,boolean>>({});
 const [model,setModel]=useState<Model>(()=>models.find(m=>m.id===new URLSearchParams(location.search).get('modele'))||models[0]);
 const [specs,setSpecs]=useState<Record<string,FormValues>>({});
 const [examples,setExamples]=useState(false);
 const [rows,setRows]=useState<Evidence[]>([]);
 const [downloadMessage,setDownloadMessage]=useState('');
 const logoRun=useRef(0);
 useEffect(()=>{
  if(!workspace.logoUrl)return;
  const c=new AbortController(),ticket=++logoRun.current;
  fetch(workspace.logoUrl,{signal:c.signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})
   .then(r=>{if(!r.ok)throw Error();return r.blob();}).then(makeLogo)
   .then(x=>{if(ticket===logoRun.current){setLogo(x);setLogoState('Logo de l’espace repris.');}})
   .catch(()=>{if(!c.signal.aborted&&ticket===logoRun.current)setLogoState('Logo de l’espace indisponible. Vous pouvez choisir une image locale.');})
   .finally(()=>{if(ticket===logoRun.current&&!c.signal.aborted)setLoadingLogo(false);});
  return()=>c.abort();
 },[workspace.logoUrl]);
 const fullProfile={...profileValues,company:workspace.name};
 const doc=specs[model.id]||{};
 const isEco=model.id==='18';
 const withLogo=logoChoices[model.id]??model.id!=='14';
 const useLogo=withLogo?logo:null;
 const options={profile:fullProfile,doc,examples,evidence:isEco?rows:[],processes:workspace.organisation?.processes};
 const prepared=profile.prepare(model,workspace.name,fullProfile,doc,options);
 const appendix=isEco?evidence.ecoMatrix(rows):null;
 const grids=appendix?[...prepared.grids,appendix]:prepared.grids;
 function saveProfile(){
  try{localStorage.setItem(key,JSON.stringify(profileValues));setSaved('Fiche complémentaire mémorisée dans ce navigateur pour ce compte et cette entreprise.');}
  catch{setSaved('Impossible de mémoriser la fiche dans ce navigateur.');}
 }
 function clearProfile(){
  try{localStorage.removeItem(key);setProfileValues(defaults);setSaved('Les renseignements locaux ont été effacés.');}
  catch{setSaved('Impossible de supprimer la fiche mémorisée.');}
 }
 async function uploadLogo(file:File|undefined){
  if(!file)return;
  const ticket=++logoRun.current;
  setLoadingLogo(true);setLogoState('Lecture de l’image locale…');
  try{
   if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Format non accepté. Choisissez PNG, JPG ou WebP.');
   const x=await makeLogo(file);
   if(ticket===logoRun.current){setLogo(x);setLogoState('Image locale prête. Elle ne sera pas envoyée au serveur.');}
  }catch(e){if(ticket===logoRun.current){setLogo(null);setLogoState(e instanceof Error?e.message:'Impossible de lire ce logo.');}}
  finally{if(ticket===logoRun.current)setLoadingLogo(false);}
 }
 function change(k:string,v:string){setSpecs(old=>({...old,[model.id]:{...old[model.id],[k]:v}}));setDownloadMessage('');}
 function download(){
  try{
   const bytes=docx.create(model,workspace.name,useLogo,options);
   const payload=new ArrayBuffer(bytes.byteLength);new Uint8Array(payload).set(bytes);
   const url=URL.createObjectURL(new Blob([payload],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));
   const a=document.createElement('a');a.href=url;a.download=docx.fileName(workspace.name,model.title);document.body.appendChild(a);a.click();a.remove();
   window.setTimeout(()=>URL.revokeObjectURL(url),30_000);
   setDownloadMessage('Le téléchargement du brouillon Word a été lancé.');
  }catch(e){setDownloadMessage(e instanceof Error?e.message:'Impossible de télécharger le document.');}
 }
 return <div className={styles.workspace}>
  <div className={styles.editor}>
   <details className={styles.card} open>
    <summary>1. Fiche entreprise</summary>
    <p>Le nom et le logo existants viennent de votre espace. <Link href="/settings/">Ouvrir les paramètres de l’entreprise</Link>.</p>
    <p className={styles.identity}>{workspace.name}</p>
    <p>{workspace.organisation ? 'Les processus enregistrés sont repris dans la fiche d’identité RSE.' : 'Les processus partagés n’ont pas pu être chargés.'} <Link href="/company/#processus-responsables">Gérer les processus et responsables</Link>.</p>
    <div className={styles.fields}>{profile.fields.filter(([id])=>id!=='company').map(([id,label,auto,max])=>
     <label key={id}>{label}<input value={profileValues[id]||''} autoComplete={auto} maxLength={max} onChange={e=>{setProfileValues(p=>({...p,[id]:e.target.value}));setSaved('');}}/></label>
    )}</div>
    <div className={styles.stack}>
     <label>Autre logo pour cette session (PNG, JPG ou WebP)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{void uploadLogo(e.target.files?.[0]);e.target.value='';}}/></label>
     <span role="status">{logoState}</span>
     {logo&&<button type="button" className="secondaryButton" onClick={()=>{logoRun.current++;setLoadingLogo(false);setLogo(null);setLogoState('Logo retiré de cette session.');}}>Retirer le logo pour cette session</button>}
     <p>Sans mémorisation, les renseignements complémentaires restent en mémoire le temps de l’atelier. Sur un appareil partagé, ne les mémorisez pas. Les brouillons et les lignes EcoVadis ne sont pas sauvegardés ici.</p>
     <div className={styles.buttons}><button type="button" className="secondaryButton" onClick={saveProfile}>Mémoriser sur cet appareil</button><button type="button" className="secondaryButton" onClick={clearProfile}>Effacer la fiche locale</button></div>
     <span role="status">{saved}</span>
    </div>
   </details>
   <div className={styles.card}>
    <h2>2. Document à préparer</h2>
    <label>Modèle<select value={model.id} onChange={e=>{setModel(models.find(m=>m.id===e.target.value)||models[0]);setDownloadMessage('');}}>{Array.from(new Set(models.map(m=>m.group))).map(g=><optgroup key={g} label={g}>{models.filter(m=>m.group===g).map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</optgroup>)}</select></label>
    <div className={styles.fields}>
     {[['scope','Périmètre du document'],['period','Période'],['version','Version de travail'],['detail',profile.tailored[model.id][0]]].map(([key,label])=><label key={key}>{label}<input value={doc[key]||''} maxLength={220} placeholder={key==='detail'?profile.tailored[model.id][1]:undefined} onChange={e=>change(key,e.target.value)}/></label>)}
    </div>
    <label className={styles.check}><input type="checkbox" checked={withLogo} onChange={e=>setLogoChoices(old=>({...old,[model.id]:e.target.checked}))}/> Inclure le logo dans ce document</label>
    <label className={styles.check}><input type="checkbox" checked={examples} onChange={e=>setExamples(e.target.checked)}/> Afficher la ligne d’exemple fictive, si disponible</label>
    <p>Les champs non renseignés restent à compléter. Aucune approbation ni preuve n’est créée par le téléchargement.</p>
    <button className="button" type="button" disabled={loadingLogo&&withLogo} onClick={download}>Télécharger le brouillon Word</button>
    <p role="status">{downloadMessage}</p>
    {policyCatalog[model.id]&&<p>Le Word téléchargé n’est pas enregistré dans votre plan d’action. Pour retrouver la politique que votre entreprise utilise déjà, ouvrez <Link href="/workspace/">Mes documents</Link> ou <Link href={`/library/catalog/editor/?id=${policyCatalog[model.id]}`}>la fiche distincte du catalogue</Link>.</p>}
   </div>
   {isEco&&<EcoRows rows={rows} setRows={setRows}/>}
  </div>
  <article className={`${styles.card} ${styles.preview}`} aria-label="Aperçu du document">
   {useLogo&&<img className={styles.logo} src={useLogo.url} alt="Logo de l’entreprise"/>}
   <small>{prepared.status}</small>
   <p className={styles.identity}>{workspace.name}</p><h2>{prepared.title}</h2><p>{prepared.aim}</p>
   <dl>{[...prepared.identity,...prepared.details].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
   {prepared.sections.map(([head,...paragraphs],i)=><section key={i}><h3>{head}</h3>{paragraphs.map((p,j)=><p key={j}>{p}</p>)}</section>)}
   {grids.map(({title,rows},i)=><section key={i}><h3>{title}</h3><div className={styles.scroll}><table><thead><tr>{rows[0].map((c,k)=><th scope="col" key={k}>{c}</th>)}</tr></thead><tbody>{rows.slice(1).map((row,j)=><tr key={j}>{row.map((c,k)=><td key={k}>{c}</td>)}</tr>)}</tbody></table></div></section>)}
   <p><strong>Contrôle avant validation :</strong> {prepared.check}</p>
   {!!prepared.missing.length&&<p><strong>À compléter :</strong> {prepared.missing.join(', ')}.</p>}
  </article>
 </div>;
}

const ecoFields=[['criterion','Question ou option exacte'],['claim','Réponse proposée'],['scope','Périmètre et période réels'],['ref','Titre ou identifiant de la pièce'],['revision','Version ou identifiant unique'],['owner','Service émetteur'],['page','Page ou section'],['limit','Limite ou motif de non-applicabilité'],['action','Action, pilote et échéance']] as const;

function EcoRows({rows,setRows}:{rows:Evidence[];setRows:(v:Evidence[])=>void}){
 function update(i:number,field:keyof Evidence,value:string|boolean){setRows(rows.map((r,j)=>i===j?{...r,[field]:value}:r));}
 return <div className={styles.card}>
  <h2>Matrice EcoVadis</h2><p>Préparation interne uniquement. N’y joignez pas de fichiers, ni de données personnelles. Le contrôle oriente la revue, sans statuer sur l’acceptation d’une pièce.</p>
  {rows.map((r,i)=><fieldset key={i} className={styles.row}><legend>Question {i+1}</legend>
   <div className={styles.fields}>
    {([['theme','Thème',evidence.themes],['pillar','Pilier',evidence.pillars],['status','État de revue',evidence.decisions]] as const).map(([field,label,choices])=><label key={field}>{label}<select value={r[field]} onChange={e=>update(i,field,e.target.value)}><option value="" disabled>À préciser</option>{Object.entries(choices).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>)}
    {ecoFields.map(([field,label])=><label key={field}>{label}<input maxLength={240} value={r[field]} onChange={e=>update(i,field,e.target.value)}/></label>)}
    <label>Date de la pièce<input type="date" value={r.date} onChange={e=>update(i,'date',e.target.value)}/></label>
   </div>
   <label className={styles.check}><input type="checkbox" checked={r.realDoc} onChange={e=>update(i,'realDoc',e.target.checked)}/> Pièce disponible et utilisée dans l’entreprise</label>
   <p>{evidence.ecoReview(r)}</p>
   <button type="button" className="secondaryButton" onClick={()=>setRows(rows.filter((_,j)=>i!==j))}>Retirer la question {i+1}</button>
  </fieldset>)}
  <button type="button" className="secondaryButton" disabled={rows.length>=50} onClick={()=>setRows([...rows,{...emptyEvidence}])}>Ajouter une question</button>
 </div>;
}
