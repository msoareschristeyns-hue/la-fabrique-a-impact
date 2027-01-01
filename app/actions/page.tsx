'use client';

import Link from 'next/link';
import {useEffect,useMemo,useState} from 'react';
import {AlertCircle,BarChart3,BookOpen,CalendarDays,CheckCircle2,Circle,FolderCheck,Gauge,Pencil,Plus,Save,Search,Sparkles,Trash2,UserRound,X} from 'lucide-react';
import {supabase} from '../../lib/supabase';
import {formatAmount,parseAmount,sumAmounts} from '../../lib/amounts';
import {buildActionRows} from '../../lib/actionPlan';
import {recommendActionDocument} from '../../lib/actionDocumentRecommendations';
import {masterHref} from '../../lib/masterDocuments';
import {usePrivateModelIndex} from '../../components/usePrivateModelIndex';
import {refreshJourney} from '../../components/useActiveRseCycle';
import PilotageBar from '../../components/PilotageBar';
import ActionResultsPanel from '../../components/ActionResultsPanel';
import ProofProgress from '../../components/ProofProgress';
import {indexLinkedProofs,type LinkedProof} from '../../lib/linkedProofs';
import {exerciseFor,exerciseHref,exercisePlanNotes,type RseExercise} from '../../lib/rseExercises';
import {loadExerciseDraft} from '../../lib/rseExerciseWorkspace';

type Status='todo'|'in_progress'|'done';
type MemberRole='owner'|'admin'|'member'|'advisor'|'';
type Row={id:string;title:string;description:string|null;pillar:string|null;phase:string|null;owner_name:string|null;due_date:string|null;expected_proof:string|null;impact:string|null;status:Status;priority_id:string|null;cost_amount:number|null;gain_amount:number|null};
type Priority={id:string;pillar:string;rank:number};
type Draft={id?:string;exercise?:{definition:RseExercise;actionId:string};title:string;description:string;priority_id:string;pillar:string;phase:string;owner_name:string;due_date:string;expected_proof:string;impact:string;status:Status;cost:string;gain:string};

const actionColumns='id,title,description,pillar,phase,owner_name,due_date,expected_proof,impact,status,priority_id,cost_amount,gain_amount';
const phases=[
  {value:'0',label:'Démarrer',short:'Démarrer',day:30},
  {value:'1',label:'Mettre en œuvre',short:'Mettre en œuvre',day:60},
  {value:'2',label:'Consolider',short:'Consolider',day:90},
];
const pillars=['Stratégie & gouvernance','Environnement','Social & conditions de travail','Achats responsables','Ancrage territorial','Clients & marché'];
const impacts=['Faible','Moyen','Fort','Très fort'];
const statuses:{value:Status;label:string}[]=[{value:'todo',label:'À faire'},{value:'in_progress',label:'En cours'},{value:'done',label:'Fait'}];

function normalizePhase(value:string|null|number|undefined){
  if(value===null||value===undefined||value==='')return'0';
  const raw=String(value);
  if(raw==='0'||raw==='1'||raw==='2')return raw;
  if(raw.includes('30'))return'0';
  if(raw.includes('60'))return'1';
  if(raw.includes('90'))return'2';
  return'0';
}
const amountText=(value:number|null)=>value===null?'':String(value).replace('.',',');
function addDaysISO(days:number){const d=new Date();d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)}
function makeDraft(priority?:Priority):Draft{return{title:'',description:'',priority_id:priority?.id||'',pillar:priority?.pillar||pillars[0],phase:'0',owner_name:'',due_date:'',expected_proof:'',impact:'Fort',status:'todo',cost:'',gain:''}}

export default function Actions(){
  const[rows,setRows]=useState<Row[]>([]);
  const[proofs,setProofs]=useState<Record<string,LinkedProof>>({});
  const[proofsUnavailable,setProofsUnavailable]=useState(false);
  const[priorities,setPriorities]=useState<Priority[]>([]);
  const[loaded,setLoaded]=useState(false);
  const[error,setError]=useState('');
  const[notice,setNotice]=useState('');
  const[exerciseActionId,setExerciseActionId]=useState('');
  const[companyId,setCompanyId]=useState('');
  const[userId,setUserId]=useState('');
  const[memberRole,setMemberRole]=useState<MemberRole>('');
  const[hasDiagnostic,setHasDiagnostic]=useState(false);
  const catalog=usePrivateModelIndex(Boolean(companyId),0);
  const models=catalog?.models;
  const[query,setQuery]=useState('');
  const[statusFilter,setStatusFilter]=useState<'all'|Status>('all');
  const[phaseFilter,setPhaseFilter]=useState('all');
  const[pillarFilter,setPillarFilter]=useState('all');
  const[editorOpen,setEditorOpen]=useState(false);
  const[resultActionId,setResultActionId]=useState('');
  const resultAction=rows.find(a=>a.id===resultActionId);
  const[saving,setSaving]=useState(false);
  const[draftError,setDraftError]=useState('');
  const[draft,setDraft]=useState<Draft>(makeDraft());

  useEffect(()=>{(async()=>{try{
    const{data:{user},error:userError}=await supabase.auth.getUser();
    if(userError)throw userError;
    if(!user){setError('Votre session a expiré.');return}
    setUserId(user.id);
    const{data:m,error:membershipError}=await supabase.from('company_members').select('company_id,role').eq('user_id',user.id).limit(1).maybeSingle();
    if(membershipError)throw membershipError;
    if(!m){setError('Aucune entreprise n’est associée à ce compte.');return}
    const membership:any=m;
    setCompanyId(membership.company_id);
    setMemberRole((membership.role||'') as MemberRole);
    const{data:d,error:diagnosticError}=await supabase.from('diagnostics').select('id').eq('company_id',membership.company_id).order('created_at',{ascending:false}).limit(1).maybeSingle();
    if(diagnosticError)throw diagnosticError;
    let priorityRows:Priority[]=[];
    if(d){
      setHasDiagnostic(true);
      const{data:p,error:priorityError}=await supabase.from('priorities').select('id,pillar,rank').eq('diagnostic_id',d.id).order('rank').limit(3);
      if(priorityError)throw priorityError;
      priorityRows=(p||[]) as Priority[];
      setPriorities(priorityRows);
    }
    const [actionsResult, proofResult] = await Promise.all([
      supabase.from('actions').select(actionColumns).eq('company_id',membership.company_id).order('created_at'),
      supabase.from('proofs').select('id,action_id,validated_at,storage_path').eq('company_id',membership.company_id)
        .not('action_id','is',null).not('storage_path','is',null).order('created_at',{ascending:false}).order('id'),
    ]);
    if(actionsResult.error)throw actionsResult.error;
    const actions=actionsResult.data ?? [];
    setProofsUnavailable(!!proofResult.error);
    setProofs(indexLinkedProofs(proofResult.data??[],proof=>proof.action_id));
    setRows((actions as Row[]).map(a=>({...a,phase:normalizePhase(a.phase)})));
    const exercise=exerciseFor(new URLSearchParams(window.location.search).get('exercice'));
    if(exercise){
      try{
        const prepared=await loadExerciseDraft(membership.company_id,exercise);
        if(!prepared){
          setError('Enregistrez d’abord les réponses dans l’exercice.');
          return;
        }
        if(actions.some(action=>action.id===prepared.actionId)){
          showExerciseAction(prepared.actionId);
          setNotice('La mesure de cet exercice figure déjà dans votre plan d’action.');
          return;
        }
        const matchingPriority=priorityRows.find(priority=>priority.pillar===exercise.pillar);
        setDraft({
          ...makeDraft(matchingPriority), pillar:exercise.pillar,
          description:exercisePlanNotes(exercise,prepared.answers),expected_proof:exercise.proof,
          exercise:{definition:exercise,actionId:prepared.actionId},
        });
        setEditorOpen(true);
      }catch{
        setError('Impossible de reprendre cet exercice. Vous pouvez réessayer depuis sa fiche.');
      }
    }
  }catch{setError('Impossible de charger votre plan d’action pour le moment.')}finally{setLoaded(true)}})()},[]);

  useEffect(() => {
    if (!loaded || !window.location.hash.startsWith('#action-')) return;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: 'center' });
  }, [loaded, exerciseActionId]);

  const canDelete=memberRole==='owner'||memberRole==='admin';

  const modelsById=useMemo(()=>new Map((models??[]).map(model=>[model.id,model])),[models]);
  const roadmap=modelsById.get('01-05');

  const filtered=useMemo(()=>{
    const q=query.trim().toLowerCase();
    return rows
      .filter(a=>statusFilter==='all'||a.status===statusFilter)
      .filter(a=>phaseFilter==='all'||normalizePhase(a.phase)===phaseFilter)
      .filter(a=>pillarFilter==='all'||a.pillar===pillarFilter)
      .filter(a=>!q||[a.title,a.description,a.owner_name,a.pillar,a.expected_proof].some(v=>(v||'').toLowerCase().includes(q)))
      .sort((a,b)=>{
        const statusOrder={in_progress:0,todo:1,done:2};
        const byStatus=statusOrder[a.status]-statusOrder[b.status];
        if(byStatus!==0)return byStatus;
        const byPhase=Number(normalizePhase(a.phase))-Number(normalizePhase(b.phase));
        if(byPhase!==0)return byPhase;
        return(a.due_date||'9999-12-31').localeCompare(b.due_date||'9999-12-31');
      });
  },[rows,query,statusFilter,phaseFilter,pillarFilter]);

  const completed=rows.filter(a=>a.status==='done').length;
  const inProgress=rows.filter(a=>a.status==='in_progress').length;
  const today=new Date().toISOString().slice(0,10);
  const overdue=rows.filter(a=>a.status!=='done'&&a.due_date&&a.due_date<today).length;
  const costs=sumAmounts(rows.map(a=>a.cost_amount));
  const gains=sumAmounts(rows.map(a=>a.gain_amount));
  const progress=rows.length?Math.round(completed/rows.length*100):0;

  function showExerciseAction(id:string){
    window.history.replaceState(window.history.state,'','/actions/#action-'+id);
    setExerciseActionId(id);
  }

  function openCreate(){setDraft(makeDraft(priorities[0]));setDraftError('');setEditorOpen(true);setNotice('')}
  function openEdit(a:Row){setDraft({id:a.id,title:a.title,description:a.description||'',priority_id:a.priority_id||'',pillar:a.pillar||pillars[0],phase:normalizePhase(a.phase),owner_name:a.owner_name||'',due_date:a.due_date||'',expected_proof:a.expected_proof||'',impact:a.impact||'Fort',status:a.status,cost:amountText(a.cost_amount),gain:amountText(a.gain_amount)});setDraftError('');setEditorOpen(true);setNotice('')}
  function closeEditor(){if(!saving)setEditorOpen(false)}
  function choosePriority(id:string){const pr=priorities.find(p=>p.id===id);setDraft(d=>({...d,priority_id:id,pillar:pr?.pillar||d.pillar}))}

  async function saveDraft(){
    if(saving)return;
    if(!draft.title.trim()){setDraftError('Donnez un titre à l’action.');return}
    if(draft.exercise&&(!draft.owner_name.trim()||!draft.due_date)){
      setDraftError('Renseignez le responsable de la mesure et son échéance.');return;
    }
    const cost=draft.cost.trim()?parseAmount(draft.cost):null;
    const gain=draft.gain.trim()?parseAmount(draft.gain):null;
    if((draft.cost.trim()&&cost===null)||(draft.gain.trim()&&gain===null)){setDraftError('Indiquez le coût et le gain en euros, par exemple 1250 ou 1250,50.');return}
    if(!companyId||!userId){setError('Votre espace entreprise n’est pas disponible.');return}
    setSaving(true);setError('');setDraftError('');
    const payload={cost_amount:cost,gain_amount:gain,title:draft.title.trim(),description:draft.description.trim()||null,priority_id:draft.priority_id||null,pillar:draft.pillar||null,phase:normalizePhase(draft.phase),owner_name:draft.owner_name.trim()||null,due_date:draft.due_date||null,expected_proof:draft.expected_proof.trim()||null,impact:draft.impact||null,status:draft.status,completed_at:draft.status==='done'?new Date().toISOString():null,updated_at:new Date().toISOString()};
    try{
      if(draft.id){
        const{data,error:updateError}=await supabase.from('actions').update(payload).eq('id',draft.id).select(actionColumns).single();
        if(updateError)throw updateError;
        setRows(r=>r.map(x=>x.id===draft.id?({...data,phase:normalizePhase((data as any).phase)} as Row):x));
        setNotice('Action mise à jour.');
      }else{
        const requestedId=draft.exercise?.actionId;
        let result=await supabase.from('actions')
          .insert({...payload,...(requestedId?{id:requestedId}:{}),company_id:companyId,created_by:userId})
          .select(actionColumns).single();
        if(requestedId&&result.error?.code==='23505'){
          result=await supabase.from('actions').select(actionColumns).eq('company_id',companyId).eq('id',requestedId).single();
        }
        if(result.error||!result.data)throw result.error??new Error('Action introuvable.');
        const added={...result.data,phase:normalizePhase(result.data.phase)} as Row;
        setRows(rows=>[...rows.filter(row=>row.id!==added.id),added]);
        setNotice(requestedId?'Mesure de l’exercice enregistrée.':'Action créée.');
        if(requestedId)showExerciseAction(added.id);
      }
      setEditorOpen(false);
      refreshJourney();
    }catch{setDraftError('L’action n’a pas pu être enregistrée.')}finally{setSaving(false)}
  }

  async function patchRow(a:Row,patch:Partial<Row>){
    setError('');
    const nextStatus=(patch.status||a.status) as Status;
    const payload:any={...patch,updated_at:new Date().toISOString()};
    if(Object.prototype.hasOwnProperty.call(patch,'status'))payload.completed_at=nextStatus==='done'?new Date().toISOString():null;
    const{error:updateError}=await supabase.from('actions').update(payload).eq('id',a.id);
    if(updateError){setError('La modification n’a pas pu être enregistrée.');return}
    setRows(r=>r.map(x=>x.id===a.id?{...x,...patch}:x));
    refreshJourney();
  }

  async function toggleDone(a:Row){await patchRow(a,{status:a.status==='done'?'todo':'done'})}

  async function removeAction(a:Row){
    if(!canDelete)return;
    if(!window.confirm('Supprimer définitivement l’action « '+a.title+' » ?'))return;
    setError('');
    const{error:deleteError}=await supabase.from('actions').delete().eq('id',a.id);
    if(deleteError){setError(deleteError.code==='23503'?'Cette action comporte des mesures enregistrées et ne peut pas être supprimée.':'Cette action n’a pas pu être supprimée.');return}
    setRows(r=>r.filter(x=>x.id!==a.id));
    setNotice('Action supprimée.');
    refreshJourney();
  }

  async function generateFromPriorities(){
    if(priorities.length<3||!companyId||!userId)return;
    setSaving(true);setError('');setNotice('');
    try{
      const existingKeys=new Set(rows.map(a=>(a.priority_id||'')+'|'+a.title));
      // Une action non terminée d’un diagnostic précédent se reprend dans « Mes priorités » : on ne la double pas.
      const openKeys=new Set(rows.filter(a=>a.status!=='done').map(a=>(a.pillar||'')+'|'+a.title));
      const suggested=buildActionRows(companyId,userId,priorities)
        .filter(a=>!existingKeys.has((a.priority_id||'')+'|'+a.title)&&!openKeys.has(a.pillar+'|'+a.title))
        .map(a=>{const phase=normalizePhase(a.phase);const p=phases.find(x=>x.value===phase)||phases[2];return{...a,phase,due_date:addDaysISO(p.day)}});
      if(!suggested.length){setNotice('Les actions suggérées sont déjà présentes dans votre plan.');return}
      const{data,error:insertError}=await supabase.from('actions').insert(suggested).select(actionColumns);
      if(insertError)throw insertError;
      setRows(r=>[...r,...((data||[]) as any[]).map(a=>({...a,phase:normalizePhase(a.phase)} as Row))]);
      setNotice(String(suggested.length)+' actions suggérées ont été ajoutées.');
      refreshJourney();
    }catch{setError('Le plan suggéré n’a pas pu être généré.')}finally{setSaving(false)}
  }

  if(!loaded)return <p>Chargement de votre plan d’action…</p>;
  if(error&&!companyId)return <div className="modulePage"><span className="kicker">PLAN D’ACTION</span><h1>Votre plan d’action est temporairement indisponible.</h1><p className="actionLead">{error}</p><div className="nextStep"><div><AlertCircle/><b>Aucune donnée fictive n’est affichée.</b></div><Link className="button" href="/dashboard/">Retour au tableau de bord</Link></div></div>;

  return <div className="modulePage actionPage">
    <PilotageBar title="Mon plan d’action" description="Retrouvez ici les actions de votre démarche RSE, dont celles choisies après le diagnostic." actions={<>
      {priorities.length===3&&rows.length>0&&<button className="secondaryBtn" onClick={generateFromPriorities} disabled={saving}><Sparkles/> Ajouter les actions suggérées</button>}
      {roadmap&&<Link className="secondaryBtn" href={masterHref(roadmap.id)+'&depuis=plan'}><BookOpen/> Créer la feuille de route Word</Link>}
      <button className="primaryBtn" onClick={openCreate}><Plus/> Nouvelle action</button>
    </>}/>

    {!hasDiagnostic&&<div className="infoStrip"><AlertCircle/><span>Vous pouvez démarrer votre plan manuellement dès maintenant. Le diagnostic permettra ensuite de proposer des actions liées à vos 3 priorités.</span><Link href="/diagnostic/">Faire le diagnostic</Link></div>}
    {notice&&<div className="successStrip"><CheckCircle2/>{notice}</div>}
    {error&&<div className="errorStrip"><AlertCircle/>{error}<button onClick={()=>setError('')} aria-label="Fermer"><X/></button></div>}

    <div className="compactMetrics">
      <div><span>Total</span><b>{rows.length}</b></div>
      <div><span>En cours</span><b>{inProgress}</b></div>
      <div><span>Terminées</span><b>{completed}</b></div>
      <div className={overdue?'metricAlert':''}><span>En retard</span><b>{overdue}</b></div>
      <div className="progressMetric"><span>Avancement</span><b>{progress}%</b><i><em style={{width:String(progress)+'%'}}/></i></div>
    </div>

    {(costs.count>0||gains.count>0)&&<p className="amountLine">
      <span>Coûts saisis : <b>{costs.count?formatAmount(costs.total):'—'}</b> ({costs.count} sur {rows.length} action{rows.length>1?"s":""})</span>
      <span>Gains constatés : <b>{gains.count?formatAmount(gains.total):'—'}</b> ({gains.count} sur {rows.length} action{rows.length>1?"s":""})</span>
    </p>}

    <div className="actionToolbar">
      <label className="searchBox"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une action…"/></label>
      <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value as any)}><option value="all">Tous les statuts</option>{statuses.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select>
      <select value={phaseFilter} onChange={e=>setPhaseFilter(e.target.value)}><option value="all">Toute la période</option>{phases.map(p=><option key={p.value} value={p.value}>{p.label}</option>)}</select>
      <select value={pillarFilter} onChange={e=>setPillarFilter(e.target.value)}><option value="all">Tous les piliers</option>{pillars.map(p=><option key={p} value={p}>{p}</option>)}</select>
    </div>

    {rows.length===0?<div className="emptyPlan">
      <div className="emptyIcon"><Plus/></div><h2>Votre plan est encore vide.</h2><p>Choisissez une première action pour chacune de vos trois priorités.</p>
      {priorities.length===3&&<div><Link className="pilotagePrimary" href="/diagnostic/#priorites">Choisir mes premières actions</Link></div>}
    </div>:<>
      <div className="taskTable">
        <div className="taskHead"><span>Action</span><span>Statut</span><span>Responsable</span><span>Échéance</span><span>Impact</span><span></span></div>
        <div className="taskRows">
          {filtered.map(a=>{
            const phase=phases.find(p=>p.value===normalizePhase(a.phase))||phases[0];
            const rec=recommendActionDocument(a,modelsById);
            const modelUrl=rec&&masterHref(rec.id)+'&depuis=plan&action='+encodeURIComponent(a.id);
            const attachmentUrl='/proofs/?action='+encodeURIComponent(a.id);
            const isLate=a.status!=='done'&&!!a.due_date&&a.due_date<today;
            return <article className={'taskRow '+(a.status==='done'?'done':'')} id={'action-'+a.id} key={a.id}>
              <div className="taskMain">
                <button className="taskCheck" onClick={()=>toggleDone(a)}>{a.status==='done'?<CheckCircle2/>:<Circle/>}</button>
                <div className="taskDetail">
                <div className="taskCopy" onClick={()=>openEdit(a)} role="button" tabIndex={0}>
                  <div className="taskTitleLine"><b>{a.title}</b><span className="phaseChip">{phase.short}</span></div>
                  <p>{a.description||'Aucune description'}</p>
                  <div className="taskTags">{a.pillar&&<span>{a.pillar}</span>}{a.expected_proof&&<span><FolderCheck/> {a.expected_proof}</span>}{rec&&<span><BookOpen aria-hidden="true"/> {rec.title}</span>}{a.cost_amount!==null&&<span>Coût {formatAmount(a.cost_amount)}</span>}{a.gain_amount!==null&&<span>Gain {formatAmount(a.gain_amount)}</span>}</div>
                </div>
                <ProofProgress proof={proofs[a.id]} subject={a.title} unavailable={proofsUnavailable}
                  createHref={modelUrl || attachmentUrl} createLabel={modelUrl ? 'Créer la preuve' : 'Ajouter une preuve'}/>
                </div>
              </div>
              <div className="statusCell"><select className={'statusSelect '+a.status} value={a.status} onChange={e=>patchRow(a,{status:e.target.value as Status})}>{statuses.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
              <div className="ownerCell"><UserRound/><span>{a.owner_name||'À définir'}</span></div>
              <div className={'dateCell '+(isLate?'late':'')}><CalendarDays/><input type="date" value={a.due_date||''} onChange={e=>patchRow(a,{due_date:e.target.value||null})}/></div>
              <div className="impactCell"><Gauge/><span>{a.impact||'—'}</span></div>
              <div className="rowActions">
                {rec&&modelUrl
                  ? <Link href={modelUrl} title="Ouvrir le modèle recommandé" aria-label={'Ouvrir le modèle recommandé · '+rec.title}><BookOpen aria-hidden="true"/></Link>
                  : <Link href="/library/#modeles-rse" title="Choisir un modèle dans la bibliothèque" aria-label="Choisir un modèle dans la bibliothèque"><BookOpen aria-hidden="true"/></Link>}
                <Link href={attachmentUrl} title="Ajouter une preuve"><FolderCheck/></Link>
                <button onClick={()=>setResultActionId(a.id)} title="Suivre les résultats" aria-label={'Suivre les résultats : '+a.title}><BarChart3/></button>
                <button onClick={()=>openEdit(a)} title="Modifier"><Pencil/></button>
                {canDelete&&<button className="deleteBtn" onClick={()=>removeAction(a)} title="Supprimer"><Trash2/></button>}
              </div>
            </article>
          })}
        </div>
      </div>
      {!filtered.length&&<div className="noResults">Aucune action ne correspond à vos filtres.</div>}
    </>}

    {resultAction&&<ActionResultsPanel key={resultAction.id} action={resultAction} companyId={companyId} onClose={()=>setResultActionId('')}/> }

    {editorOpen&&<>
      <button className="drawerBackdrop" onClick={closeEditor} aria-label="Fermer le panneau"/>
      <aside className="actionDrawer">
        <header><div><span className="kicker">{draft.id?'MODIFIER L’ACTION':'NOUVELLE ACTION'}</span><h2>{draft.id?'Mettre à jour l’action':'Ajouter une action au plan'}</h2></div><button onClick={closeEditor}><X/></button></header>
        <div className="drawerBody">
          {draft.exercise&&<p>Exercice <Link href={exerciseHref(draft.exercise.definition)}>{draft.exercise.definition.title}</Link></p>}
          <label>Titre de l’action<input autoFocus value={draft.title} onChange={e=>setDraft(d=>({...d,title:e.target.value}))} placeholder={draft.exercise?.definition.measureHint || "Ex. Formaliser une politique RSE"}/></label>
          <label>Description<textarea rows={3} value={draft.description} onChange={e=>setDraft(d=>({...d,description:e.target.value}))} placeholder="Résultat attendu, périmètre, points clés…"/></label>
          <div className="fieldGrid">
            <label>Priorité liée<select value={draft.priority_id} onChange={e=>choosePriority(e.target.value)}><option value="">Action transverse</option>{priorities.map(p=><option key={p.id} value={p.id}>Priorité {p.rank} · {p.pillar}</option>)}</select></label>
            <label>Pilier<select value={draft.pillar} onChange={e=>setDraft(d=>({...d,pillar:e.target.value}))}>{pillars.map(p=><option key={p} value={p}>{p}</option>)}</select></label>
            <label>Période<select value={draft.phase} onChange={e=>setDraft(d=>({...d,phase:e.target.value}))}>{phases.map(p=><option key={p.value} value={p.value}>{p.label}</option>)}</select></label>
            <label>Statut<select value={draft.status} onChange={e=>setDraft(d=>({...d,status:e.target.value as Status}))}>{statuses.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
            <label>Responsable{draft.exercise&&" *"}<input required={Boolean(draft.exercise)} value={draft.owner_name} onChange={e=>setDraft(d=>({...d,owner_name:e.target.value}))} placeholder="Nom ou fonction"/></label>
            <label>Échéance{draft.exercise&&" *"}<input type="date" required={Boolean(draft.exercise)} value={draft.due_date} onChange={e=>setDraft(d=>({...d,due_date:e.target.value}))}/></label>
            <label>Impact<select value={draft.impact} onChange={e=>setDraft(d=>({...d,impact:e.target.value}))}>{impacts.map(i=><option key={i} value={i}>{i}</option>)}</select></label>
            <label>Preuve attendue<input value={draft.expected_proof} onChange={e=>setDraft(d=>({...d,expected_proof:e.target.value}))} placeholder="Ex. Politique signée"/></label>
            <label>Coût de l’action (€ HT)<input inputMode="decimal" maxLength={16} value={draft.cost} onChange={e=>setDraft(d=>({...d,cost:e.target.value}))} placeholder="Ex. 1250"/></label>
            <label>Gain constaté (€ HT)<input inputMode="decimal" maxLength={16} value={draft.gain} onChange={e=>setDraft(d=>({...d,gain:e.target.value}))} placeholder="À remplir une fois mesuré"/></label>
          </div>
          {draftError&&<p role="alert" className="draftError">{draftError}</p>}
        </div>
        <footer>
          {draft.id&&canDelete?<button className="drawerDelete" onClick={()=>{const row=rows.find(x=>x.id===draft.id);if(row){setEditorOpen(false);removeAction(row)}}}><Trash2/> Supprimer</button>:<span/>}
          <div><button className="secondaryBtn" onClick={closeEditor}>Annuler</button><button className="primaryBtn" onClick={saveDraft} disabled={saving}><Save/> {saving?'Enregistrement…':draft.exercise?'Enregistrer la mesure':'Enregistrer'}</button></div>
        </footer>
      </aside>
    </>}

    <style jsx>{"\
.actionPage{max-width:1500px!important;min-height:0;padding:0!important}.actionTop{display:flex;justify-content:space-between;align-items:flex-start;gap:24px;margin-bottom:18px}.actionTop h1{margin:4px 0 6px;font-size:34px}.actionTop p{margin:0;color:#52687a;font-size:14px}.topButtons{display:flex;gap:9px;flex-wrap:wrap;justify-content:flex-end}.primaryBtn,.secondaryBtn{border:0;border-radius:9px;min-height:40px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;gap:7px;font-size:13px;font-weight:850;cursor:pointer}.primaryBtn{background:#0072b5;color:#fff}.secondaryBtn{background:#fff;color:#0d2b3e;border:1px solid #d5e3df}.primaryBtn:disabled,.secondaryBtn:disabled{opacity:.55;cursor:not-allowed}.primaryBtn :global(svg),.secondaryBtn :global(svg){width:16px}.infoStrip,.successStrip,.errorStrip{display:flex;align-items:center;gap:9px;border-radius:10px;padding:10px 12px;margin-bottom:12px;font-size:13px}.infoStrip{background:#f4f8fb;border:1px solid #d8e7ef;color:#446570}.successStrip{background:#f1faf5;border:1px solid #d1eadb;color:#2f6b4a}.errorStrip{background:#fff5f4;border:1px solid #efd8d4;color:#8a4d45}.infoStrip :global(svg),.successStrip :global(svg),.errorStrip :global(svg){width:15px;flex:0 0 auto}.infoStrip a{margin-left:auto;color:#087fab;font-weight:800;text-decoration:none}.errorStrip button{margin-left:auto;border:0;background:transparent;color:inherit;cursor:pointer}.compactMetrics{display:grid;grid-template-columns:repeat(4,minmax(100px,1fr)) minmax(210px,1.5fr);border:1px solid #dde8e5;border-radius:12px;background:#fff;margin-bottom:12px;overflow:hidden}.compactMetrics>div{padding:12px 14px;border-right:1px solid #edf3f7;display:flex;align-items:baseline;gap:9px}.compactMetrics>div:last-child{border-right:0}.compactMetrics span{font-size:12px;font-weight:800;color:#52687a;text-transform:uppercase}.compactMetrics b{font-size:18px;color:#0d2b3e}.compactMetrics .metricAlert b{color:#b05b4f}.progressMetric{display:grid!important;grid-template-columns:auto auto;gap:5px 10px!important}.progressMetric b{justify-self:end}.progressMetric i{grid-column:1/-1;height:5px;background:#edf3f1;border-radius:999px;overflow:hidden}.progressMetric em{display:block;height:100%;background:#5fa07a;border-radius:999px}.amountLine{display:flex;flex-wrap:wrap;gap:6px 24px;margin:0 0 12px;color:#5b757b;font-size:13px}.amountLine b{color:#0d2b3e}.draftError{margin:0;padding:10px 12px;border:1px solid #efd8d4;border-radius:9px;background:#fff5f4;color:#8a4d45;font-size:13px}.actionToolbar{display:grid;grid-template-columns:minmax(260px,1.7fr) repeat(3,minmax(145px,.65fr));gap:8px;margin-bottom:10px}.searchBox{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #d8e4ec;border-radius:9px;padding:0 11px;min-height:40px}.searchBox :global(svg){width:16px;color:#52687a}.searchBox input{border:0;outline:0;width:100%;font-size:13px;background:transparent}.actionToolbar select{min-width:0;border:1px solid #d8e4ec;border-radius:9px;background:#fff;color:#3f5a6c;padding:0 10px;font-size:13px;font-weight:700}.taskTable{background:#fff;border:1px solid #d8e4ec;border-radius:12px;overflow:hidden}.taskHead,.taskRow{display:grid;grid-template-columns:minmax(220px,2.4fr) minmax(128px,.8fr) minmax(110px,.75fr) minmax(150px,.9fr) minmax(80px,.5fr) 176px;align-items:center}.taskHead{min-height:36px;background:#f6f9f8;border-bottom:1px solid #e4ece9;color:#52687a;font-size:12px;font-weight:900;text-transform:uppercase}.taskHead span{padding:0 12px}.taskRow{min-height:74px;border-bottom:1px solid #edf3f7}.taskRow:last-child{border-bottom:0}.taskRow:hover{background:#f5f9fc}.taskRow.done{opacity:.68}.taskMain{display:grid;grid-template-columns:32px 1fr;align-items:start;padding:11px 10px 11px 8px;min-width:0}.taskCheck{width:30px;height:30px;border:0;background:transparent;color:#94a8aa;display:grid;place-items:center;cursor:pointer}.taskCheck :global(svg){width:19px}.done .taskCheck{color:#2c7658}.taskDetail{min-width:0}.taskCopy{min-width:0;cursor:pointer}.taskTitleLine{display:flex;align-items:center;gap:7px;min-width:0}.taskTitleLine b{font-size:13px;color:#183f48;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.done .taskTitleLine b{text-decoration:line-through}.phaseChip{font-size:12px!important;font-weight:900!important;border-radius:999px;background:#ecf4fa;color:#3f5a6c;padding:3px 6px}.taskCopy p{margin:3px 0 6px;color:#52687a;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.taskTags{display:flex;gap:5px;overflow:hidden}.taskTags span{display:inline-flex;align-items:center;gap:4px;max-width:45%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:#f3f7f6;color:#59767c;border-radius:5px;padding:3px 6px;font-size:12px;font-weight:750}.taskTags span :global(svg){width:10px}.statusCell,.ownerCell,.dateCell,.impactCell,.rowActions{padding:8px 10px;min-width:0}.statusSelect{width:100%;border:1px solid transparent;border-radius:999px;padding:6px 8px;font-size:12px;font-weight:850}.statusSelect.todo{background:#f3f5f5;color:#60767a}.statusSelect.in_progress{background:#edf6fb;color:#19769a}.statusSelect.done{background:#edf8f1;color:#3f7c59}.ownerCell,.dateCell,.impactCell{display:flex;align-items:center;gap:6px;color:#52687a;font-size:13px}.ownerCell :global(svg),.dateCell :global(svg),.impactCell :global(svg){width:14px;color:#8aa0a3}.ownerCell span,.impactCell span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dateCell input{min-width:0;width:100%;border:0;background:transparent;color:#52687a;font-size:13px}.dateCell.late,.dateCell.late input{color:#ad574d;font-weight:800}.rowActions{display:flex;justify-content:flex-end;gap:4px}.rowActions a,.rowActions button{width:30px;height:30px;border:1px solid #e0e9e6;border-radius:8px;background:#fff;color:#52687a;display:grid;place-items:center;cursor:pointer;text-decoration:none}.rowActions :global(svg){width:14px}.rowActions .deleteBtn{color:#a65a52}.emptyPlan,.noResults{text-align:center;border:1px dashed #cfdfda;border-radius:14px;background:#f5f9fc;padding:38px 24px}.emptyIcon{width:48px;height:48px;border-radius:14px;background:#edf7f2;color:#2c7658;display:grid;place-items:center;margin:0 auto 13px}.emptyIcon :global(svg){width:22px}.emptyPlan h2{margin:0;color:#0d2b3e;font-size:20px}.emptyPlan p{max-width:560px;margin:7px auto 17px;color:#52687a;font-size:13px}.emptyPlan>div:last-child{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}.noResults{padding:24px;color:#52687a;font-size:13px;margin-top:8px}.drawerBackdrop{position:fixed;z-index:90;inset:0;border:0;background:rgba(10,31,37,.34)}.actionDrawer{position:fixed;z-index:91;right:0;top:0;width:min(560px,94vw);height:100dvh;background:#fff;box-shadow:-24px 0 60px rgba(16,47,57,.18);display:flex;flex-direction:column}.actionDrawer header{display:flex;justify-content:space-between;align-items:flex-start;padding:22px 24px 16px;border-bottom:1px solid #e6eeeb}.actionDrawer header h2{margin:4px 0 0;font-size:22px;color:#0d2b3e}.actionDrawer header>button{width:38px;height:38px;border:0;border-radius:9px;background:#f1f6f4;color:#506e74;display:grid;place-items:center;cursor:pointer}.drawerBody{padding:18px 24px;overflow:auto;display:grid;gap:14px}.drawerBody label{display:grid;gap:6px;color:#536f75;font-size:13px;font-weight:850}.drawerBody input,.drawerBody textarea,.drawerBody select{width:100%;border:1px solid #d7e4e0;border-radius:9px;background:#fff;color:#244c55;padding:10px 11px;font-size:13px}.fieldGrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.actionDrawer footer{margin-top:auto;padding:14px 24px;border-top:1px solid #e6eeeb;display:flex;justify-content:space-between;align-items:center;gap:12px}.actionDrawer footer>div{display:flex;gap:8px}.drawerDelete{border:0;background:transparent;color:#a65a52;display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:800;cursor:pointer}@media(max-width:1180px){.actionToolbar{grid-template-columns:1fr 1fr}.searchBox{grid-column:1/-1}.compactMetrics{grid-template-columns:repeat(4,1fr)}.progressMetric{grid-column:1/-1}.taskHead{display:none}.taskRow{grid-template-columns:1fr 110px;padding:8px 6px}.taskMain{grid-column:1/-1}.statusCell,.ownerCell,.dateCell,.impactCell{padding:5px 10px}.ownerCell,.dateCell{grid-column:1}.impactCell{display:none}.statusCell{grid-column:2;grid-row:2}.rowActions{grid-column:1/-1}}@media(max-width:650px){.actionTop{display:grid}.actionTop h1{font-size:28px}.topButtons{justify-content:stretch}.topButtons button{flex:1}.compactMetrics{grid-template-columns:1fr 1fr}.progressMetric{grid-column:1/-1}.actionToolbar{grid-template-columns:1fr}.searchBox{grid-column:auto}.taskRow{grid-template-columns:1fr}.taskMain,.statusCell,.ownerCell,.dateCell,.rowActions{grid-column:1;grid-row:auto}.rowActions{justify-content:flex-start}.fieldGrid{grid-template-columns:1fr}.actionDrawer{width:100vw}.actionDrawer header,.drawerBody,.actionDrawer footer{padding-left:18px;padding-right:18px}.actionDrawer footer{align-items:stretch;flex-direction:column-reverse}.actionDrawer footer>div{display:grid;grid-template-columns:1fr 1fr}}\
"}</style>
  </div>;
}
