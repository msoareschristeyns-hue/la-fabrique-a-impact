'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { X, FolderCheck, Save } from 'lucide-react';
import { supabase } from '../lib/supabase';

type Config = { policy_slug: string | null; indicator: string; unit: string; baseline: number | null; target: number; direction: 'up' | 'down' };
type Template = { resource_slug: string; template_title: string; status: string };
type Proof = { id: string; title: string; storage_path: string | null; note: string | null };
type Measure = { id: string; value: number; measured_on: string; note: string | null; proof_id: string | null; created_at: string; proof_title?: string | null; target_snapshot?: number; direction_snapshot?: 'up' | 'down'; unit_snapshot?: string; indicator_snapshot?: string };
type ConfigForm = { policy_slug: string; indicator: string; unit: string; baseline: string; target: string; direction: 'up' | 'down' };
const empty: ConfigForm = { policy_slug: '', indicator: '', unit: '', baseline: '', target: '', direction: 'up' };
function toForm(c: Config | null): ConfigForm { return c ? { ...c, policy_slug: c.policy_slug || '', baseline: c.baseline===null?'':String(c.baseline), target: String(c.target) } : empty; }
function number(text: string) {
  const clean = text.trim().replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(clean)) return null;
  const n = Number(clean);
  return Number.isFinite(n) && Math.abs(n)<1e11 ? n : null;
}
function today() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
}
function displayDate(date: string) { return date.split('-').reverse().join('/'); }
function format(n: number) { return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:6}).format(n); }
function templateLink(slug: string) {
  if (slug.startsWith('catalog-')) return '/library/catalog/editor/?id='+encodeURIComponent(slug.slice(8));
  return '/library/template/?slug='+encodeURIComponent(slug);
}
const isPolicy = (t: Template) => /charte|politiqu|code\s+(éth|eth|de conduite)/i.test(t.template_title);

export default function ActionResultsPanel({action,companyId,onClose}:{
  action:{id:string;title:string;status:string};companyId:string;onClose:()=>void;
}){
  const [config,setConfig]=useState<Config|null>(null);
  const [form,setForm]=useState<ConfigForm>(empty);
  const [templates,setTemplates]=useState<Template[]>([]);
  const [proofs,setProofs]=useState<Proof[]>([]);
  const [measures,setMeasures]=useState<Measure[]>([]);
  const [loading,setLoading]=useState(true);
  const [available,setAvailable]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [problem,setProblem]=useState('');
  const [result,setResult]=useState('');
  const [date,setDate]=useState('');
  const [note,setNote]=useState('');
  const [proof,setProof]=useState('');
  const closeRef=useRef<HTMLButtonElement>(null);
  const dialogRef=useRef<HTMLElement>(null);
  const actionId=action.id;
  const dirty=JSON.stringify(toForm(config))!==JSON.stringify(form);
  useEffect(()=>{
    const origin=document.activeElement instanceof HTMLElement?document.activeElement:null;
    closeRef.current?.focus();
    const exit=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){onClose();return;}
      if(e.key!=='Tab')return;
      const focusable=[...(dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled)')||[])];
      const first=focusable.at(0), last=focusable.at(-1);
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
      if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    };
    window.addEventListener('keydown',exit);
    return ()=>{window.removeEventListener('keydown',exit);origin?.focus();};
  },[onClose]);
  useEffect(()=>{
    let active=true;
    (async()=>{
      try{
        const [c,d,p,h]=await Promise.all([
          supabase.from('action_indicator_configs').select('policy_slug,indicator,unit,baseline,target,direction').eq('company_id',companyId).eq('action_id',actionId).maybeSingle(),
          supabase.from('template_workspaces').select('resource_slug,template_title,status').eq('company_id',companyId).order('template_title'),
          supabase.from('proofs').select('id,title,storage_path,note').eq('company_id',companyId).eq('action_id',actionId).order('created_at',{ascending:false}),
          supabase.from('action_measurements').select('*').eq('company_id',companyId).eq('action_id',actionId).order('measured_on',{ascending:false}).order('created_at',{ascending:false}).limit(100),
        ]);
        if(!active)return;
        if(c.error||d.error||p.error||h.error)throw new Error('Résultats indisponibles');
        const found=c.data as Config|null;
        setConfig(found);setForm(toForm(found));setTemplates(((d.data||[]) as Template[]).filter(isPolicy));
        setProofs(((p.data||[]) as Proof[]).filter(item=>!!item.storage_path||!!item.note?.trim()));
        setMeasures((h.data||[]) as Measure[]);setAvailable(true);
      }catch{if(active)setProblem('Le suivi des résultats est indisponible pour le moment. Le plan d’action reste utilisable.');}
      finally{if(active)setLoading(false);}
    })();
    return ()=>{active=false;};
  },[companyId,actionId]);
  async function saveConfig(event:FormEvent){
    event.preventDefault();setMessage('');setProblem('');
    if(!available||busy)return;
    const target=number(form.target), baseline=form.baseline.trim()?number(form.baseline):null;
    if(!form.indicator.trim()||!form.unit.trim()||target===null||(form.baseline.trim()&&baseline===null)){
      setProblem('Indiquez un indicateur, une unité et une cible chiffrée valide.');return;
    }
    const normalized:Config={policy_slug:form.policy_slug||null,indicator:form.indicator.trim(),unit:form.unit.trim(),target,baseline,direction:form.direction};
    setBusy(true);
    try{
      const payload={...normalized, company_id:companyId,action_id:actionId};
      const {data,error}=config
        ?await supabase.from('action_indicator_configs').update(normalized).eq('company_id',companyId).eq('action_id',actionId).select('policy_slug,indicator,unit,baseline,target,direction').single()
        :await supabase.from('action_indicator_configs').insert(payload).select('policy_slug,indicator,unit,baseline,target,direction').single();
      if(error||!data)throw error||new Error('Indicateur introuvable.');
      const saved=data as Config;setConfig(saved);setForm(toForm(saved));setMessage('Indicateur enregistré.');
    }catch{setProblem('L’indicateur n’a pas pu être enregistré.');}finally{setBusy(false);}
  }
  async function saveMeasurement(event:FormEvent){
    event.preventDefault();setMessage('');setProblem('');
    if(!config||dirty||!available||busy)return;
    const n=number(result);const validProof=proofs.find(p=>p.id===proof);
    if(n===null||!date||date>today()||!validProof){setProblem('Indiquez un résultat chiffré, sa date réelle et une preuve liée à cette action.');return;}
    setBusy(true);
    try{
      const {data,error}=await supabase.from('action_measurements').insert({
        company_id:companyId,action_id:actionId,value:n,measured_on:date,note:note.trim()||null,proof_id:validProof.id
      }).select('*').single();
      if(error||!data)throw error||new Error('Mesure introuvable.');
      setMeasures(previous=>[data as Measure,...previous].sort((a,b)=>b.measured_on.localeCompare(a.measured_on)||b.created_at.localeCompare(a.created_at)).slice(0,100));
      setResult('');setDate('');setProof('');setNote('');setMessage('Mesure enregistrée sans modifier le statut de l’action.');
    }catch{setProblem('La mesure n’a pas pu être enregistrée. Vérifiez la preuve et l’indicateur.');}finally{setBusy(false);}
  }
  const linked=templates.find(t=>t.resource_slug===config?.policy_slug);
  return <>
    <button className="resultBackdrop" onClick={onClose} aria-label="Fermer le suivi du résultat"/>
    <section ref={dialogRef} className="resultDrawer" role="dialog" aria-modal="true" aria-labelledby="resultHeading">
      <header><div><span className="kicker">POLITIQUE · ACTION · RÉSULTAT</span><h2 id="resultHeading">{action.title}</h2></div><button ref={closeRef} type="button" onClick={onClose} aria-label="Fermer"><X/></button></header>
      <div className="drawerBody">
        <p>Le statut de l’action et l’atteinte de la cible sont suivis séparément.</p>
        {loading&&<p role="status">Chargement du suivi…</p>}
        {problem&&<p role="alert" className="resultError">{problem}</p>}
        {message&&<p role="status" className="resultGood">{message}</p>}
        {available&&<>
          <form onSubmit={saveConfig} className="resultForm">
            <h3>1. Politique liée et indicateur</h3>
            <label>Politique ou charte enregistrée<select value={form.policy_slug} onChange={e=>setForm(f=>({...f,policy_slug:e.target.value}))}><option value="">Aucun document lié</option>{templates.map(t=><option key={t.resource_slug} value={t.resource_slug}>{t.template_title}{t.status==='completed'?'':' (brouillon)'}</option>)}</select></label>
            {linked?<Link href={templateLink(linked.resource_slug)}>Ouvrir le document lié</Link>:<Link href="/library/">Choisir ou préparer une politique dans la bibliothèque</Link>}
            <label>Indicateur<input maxLength={140} required value={form.indicator} placeholder="Ex. Fournisseurs prioritaires évalués" onChange={e=>setForm(f=>({...f,indicator:e.target.value}))}/></label>
            <div className="fieldGrid">
              <label>Unité<input required maxLength={24} value={form.unit} placeholder="Ex. %" onChange={e=>setForm(f=>({...f,unit:e.target.value}))}/></label>
              <label>Valeur de départ<input inputMode="decimal" maxLength={24} value={form.baseline} onChange={e=>setForm(f=>({...f,baseline:e.target.value}))}/></label>
              <label>Sens de la cible<select value={form.direction} onChange={e=>setForm(f=>({...f,direction:e.target.value as Config['direction']}))}><option value="up">Minimum à atteindre</option><option value="down">Maximum à ne pas dépasser</option></select></label>
              <label>Cible chiffrée<input inputMode="decimal" maxLength={24} required value={form.target} onChange={e=>setForm(f=>({...f,target:e.target.value}))}/></label>
            </div>
            <button type="submit" className="primaryBtn" disabled={busy||!dirty}><Save/> Enregistrer l’indicateur</button>
          </form>
          <form onSubmit={saveMeasurement} className="resultForm">
            <h3>2. Consigner une mesure</h3>
            <Link href={'/proofs/?action='+actionId}><FolderCheck size={16}/> Ajouter une preuve à cette action</Link>
            {(!config||dirty)&&<p>Enregistrez d’abord l’indicateur et sa cible.</p>}
            {config&&!dirty&&<>
              <div className="fieldGrid">
                <label>Résultat mesuré ({config.unit})<input inputMode="decimal" maxLength={24} required value={result} onChange={e=>setResult(e.target.value)}/></label>
                <label>Date réelle de mesure<input type="date" max={today()} required value={date} onChange={e=>setDate(e.target.value)}/></label>
              </div>
              <label>Justificatif lié<select required value={proof} onChange={e=>setProof(e.target.value)}><option value="">Sélectionner une pièce ou une trace</option>{proofs.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
              <label>Commentaire de revue (facultatif)<textarea rows={2} maxLength={500} value={note} onChange={e=>setNote(e.target.value)}/></label>
              <button type="submit" className="primaryBtn" disabled={busy||!proofs.length}><Save/> Consigner la mesure</button>
            </>}
          </form>
          <section aria-label="Historique des mesures" className="resultForm resultHistory">
            <h3>3. Historique des mesures</h3>
            {!measures.length&&<p>Aucun résultat mesuré pour cette action.</p>}
            {!!measures.length&&<ol>{measures.map(x=>{
              const target=x.target_snapshot??config?.target;
              const direction=x.direction_snapshot??config?.direction;
              const achieved=target===undefined||!direction?null:direction==='up'?x.value>=target:x.value<=target;
              const linkedProof=proofs.find(p=>p.id===x.proof_id);
              return <li key={x.id}><strong>{displayDate(x.measured_on)} · {format(x.value)} {x.unit_snapshot??config?.unit}</strong>
                <span>{achieved===null?'Cible non renseignée':achieved?'Cible atteinte':'Cible non atteinte'}{target!==undefined?' (cible : '+format(target)+')':''}</span>
                <span>{x.indicator_snapshot??config?.indicator} · Preuve : {linkedProof?.title||x.proof_title||'référence indisponible'}{!linkedProof?' (non disponible)':''}</span>
                {x.note&&<span>{x.note}</span>}
              </li>;
            })}</ol>}
            {measures.length===100&&<p>Les 100 relevés les plus récents sont affichés.</p>}
          </section>
        </>}
      </div>
    </section>
    <style jsx>{`
      .resultBackdrop{position:fixed;inset:0;z-index:90;background:#0a1f2555;border:0}
      .resultDrawer{position:fixed;top:0;right:0;z-index:91;width:min(620px,100%);height:100dvh;background:#fff;box-shadow:-14px 0 42px #20353b30;display:flex;flex-direction:column;color:#173f47}
      .resultDrawer header{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:17px 20px;border-bottom:1px solid #dce7e4}.resultDrawer header h2{margin:4px 0 0;font-size:21px}
      .resultDrawer header button{border:0;border-radius:8px;display:grid;place-items:center;min-width:40px;height:40px;background:#edf5f2;color:#234e55;cursor:pointer}
      .drawerBody{padding:15px 20px;overflow:auto;display:grid;gap:13px}.resultDrawer .fieldGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
      .resultDrawer label{display:grid;gap:4px;font-size:13px;font-weight:650}.resultDrawer input,.resultDrawer textarea,.resultDrawer select{font:inherit;width:100%;border:1px solid #afc5c0;border-radius:7px;padding:7px;color:#183d45;background:#fff}
      .resultDrawer .primaryBtn{border:0;border-radius:8px;background:#087eae;color:white;padding:8px 11px;display:inline-flex;align-items:center;gap:6px;min-height:40px;font-weight:700;cursor:pointer}.resultDrawer .primaryBtn:disabled{opacity:.55;cursor:not-allowed}.resultDrawer .primaryBtn :global(svg){width:15px}
      @media(max-width:500px){.resultDrawer .fieldGrid{grid-template-columns:1fr}}
      .resultDrawer p{margin:0;color:#52686c}.resultForm{display:grid;gap:12px;padding:13px;border:1px solid #dce7e4;border-radius:10px}.resultForm h3{margin:0;color:#173f47;font-size:16px}.resultForm a{color:#08759f;display:inline-flex;gap:6px;align-items:center;font-size:14px}.resultForm .primaryBtn{justify-self:start}.resultError,.resultGood{padding:9px;border-radius:8px}.resultError{background:#fff0eb;color:#863c2b!important}.resultGood{background:#eef8f0;color:#276044!important}.resultHistory ol{margin:0;list-style:none;padding:0;display:grid;gap:8px}.resultHistory li{display:grid;gap:3px;padding:8px;border-left:3px solid #76ae95;background:#f4faf6;overflow-wrap:anywhere}.resultHistory li span{font-size:13px}
    `}</style>
  </>;
}
