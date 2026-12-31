'use client';
import Link from'next/link';import{useEffect,useMemo,useState}from'react';import{BookOpen,Clock,FolderCheck,Search,Sparkles,FilePenLine,ArrowRight,FolderKanban,Target}from'lucide-react';import PrivateModelCatalog from '../../components/PrivateModelCatalog';
import{usePrivateModelIndex} from '../../components/usePrivateModelIndex';
import{useActiveRseCycle} from '../../components/useActiveRseCycle';
import{categories,resources}from'../../lib/library';import{recommendLibrary}from'../../lib/libraryRecommendations';import{supabase}from'../../lib/supabase';

type RecommendationContext={sector:string;size:string;maturity:string;priorities:string[];expectedProofs:string[]};
const emptyContext:RecommendationContext={sector:'',size:'',maturity:'',priorities:[],expectedProofs:[]};

export default function Library(){
 const cycle=useActiveRseCycle();
 const[attempt,setAttempt]=useState(0);
 const catalog=usePrivateModelIndex(cycle.status==='ready',attempt);
 const[category,setCategory]=useState('Toutes');
 const[q,setQ]=useState('');
 const[recommendedOnly,setRecommendedOnly]=useState(false);
 const[ctx,setCtx]=useState<RecommendationContext>(emptyContext);
 useEffect(()=>{(async()=>{
  const{data:{user}}=await supabase.auth.getUser();if(!user)return;
  const{data:m}=await supabase.from('company_members').select('company_id').eq('user_id',user.id).limit(1).maybeSingle();if(!m)return;
  const{data:d}=await supabase.from('diagnostics').select('id,sector,size_band,maturity').eq('company_id',m.company_id).order('created_at',{ascending:false}).limit(1).maybeSingle();if(!d)return;
  const{data:p}=await supabase.from('priorities').select('id,pillar').eq('diagnostic_id',d.id).order('rank').limit(3);
  const priorityIds=(p||[]).map((x:any)=>x.id);
  let expectedProofs:string[]=[];
  if(priorityIds.length){const{data:a}=await supabase.from('actions').select('expected_proof').in('priority_id',priorityIds).neq('status','done').limit(30);expectedProofs=(a||[]).map((x:any)=>String(x.expected_proof||'').trim()).filter(Boolean)}
  setCtx({sector:d.sector||'',size:d.size_band||'',maturity:d.maturity||'',priorities:(p||[]).map((x:any)=>x.pillar),expectedProofs});
 })()},[]);
 const ranked=useMemo(()=>recommendLibrary(resources,ctx),[ctx]);
 const recommendedSlugs=useMemo(()=>new Set(ranked.filter(r=>r.recommendationScore>=24).map(r=>r.slug)),[ranked]);
 const list=useMemo(()=>ranked.filter(r=>(category==='Toutes'||r.category===category)&&(!recommendedOnly||recommendedSlugs.has(r.slug))&&(`${r.title} ${r.summary} ${r.category} ${r.proof}`.toLowerCase().includes(q.toLowerCase()))),[ranked,category,q,recommendedOnly,recommendedSlugs]);
 const top3=ranked.filter(r=>r.recommendationScore>0).slice(0,3);
 return <div className="modulePage">
  <header className="moduleHead">
   <h1>Bibliothèque de modèles</h1>
   <p className="actionLead">Retrouvez les documents de la démarche et les modèles complémentaires à personnaliser.</p>
  </header>
  {catalog?.models ? <PrivateModelCatalog models={catalog.models}/>
    : cycle.status === 'error' ? <p role="alert">{cycle.message}</p>
    : catalog?.error ? <p role="alert">{catalog.error}{' '}<button type="button" className="button" onClick={()=>setAttempt(value=>value+1)}>Réessayer</button></p>
    : <p role="status">Chargement des modèles…</p>}
  <section aria-labelledby="outils-documentaires" className="librarySection">
   <h2 id="outils-documentaires">Plans et outils documentaires</h2>
   <div className="libraryWorkflows">
    <Link className="catalogBanner plan" href="/library/plan/"><div className="catalogBannerIcon"><FolderKanban/></div>
      <div><b>Plan documentaire</b><p>Suivre les documents à créer, à valider et à mettre à disposition.</p></div><ArrowRight/>
    </Link>
    <Link className="catalogBanner framework" href="/frameworks/"><div className="catalogBannerIcon"><Target/></div>
      <div><b>Préparation aux référentiels</b><p>Évaluer la couverture documentaire et repérer les pièces manquantes.</p></div><ArrowRight/>
    </Link>
    <Link className="catalogBanner" href="/library/catalog/new/"><div className="catalogBannerIcon"><FilePenLine/></div>
      <div><b>Créer un document libre</b><p>Composer un document à partir de vos propres sections.</p></div><ArrowRight/>
    </Link>
    <Link className="catalogBanner" href="/library/catalog/"><div className="catalogBannerIcon"><BookOpen/></div>
      <div><b>Catalogue expert</b><p>Consulter les trames spécialisées et vos outils documentaires existants.</p></div><ArrowRight/>
    </Link>
   </div>
   <Link href="/library/generateur/">Ouvrir l’atelier Word existant</Link>
  </section>
  <h2>Fiches pratiques</h2>
  {ctx.priorities.length>0&&<><div className="libraryRecommendation"><Sparkles/><div><b>Votre sélection personnalisée</b><p>Les recommandations combinent vos priorités, votre secteur, votre maturité, votre taille et les preuves attendues par vos actions en cours.</p></div><button onClick={()=>setRecommendedOnly(v=>!v)}>{recommendedOnly?'Voir toute la bibliothèque':'Voir mes recommandations'}</button></div>{top3.length>0&&<div className="topRecommendations">{top3.map((r,i)=><article key={r.slug}><span>RECOMMANDATION {i+1}</span><b>{r.title}</b><p>{r.reasons[0]||'Pertinent pour votre situation actuelle.'}</p><Link href={`/library/template/?slug=${r.slug}`}>Utiliser ce modèle →</Link></article>)}</div>}</>}
  <div className="librarySearch"><Search/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Rechercher une fiche, un thème ou une preuve…"/></div>
  <div className="libraryFilters"><button className={category==='Toutes'?'active':''} onClick={()=>setCategory('Toutes')}>Toutes</button>{categories.map(c=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>
  <div className="libraryGrid">{list.map(r=><article className={`libraryCard ${recommendedSlugs.has(r.slug)?'recommended':''}`} key={r.slug}>{recommendedSlugs.has(r.slug)&&<div className="recommendedBadge"><Sparkles/> Recommandé · score {r.recommendationScore}</div>}<div className="libraryMeta"><span>{r.category}</span><span><Clock/> {r.minutes} min</span></div><BookOpen className="libraryIcon"/><h2>{r.title}</h2><p>{r.summary}</p>{r.reasons.length>0&&<div className="libraryReasons"><b>Pourquoi maintenant</b>{r.reasons.slice(0,3).map(reason=><span key={reason}>• {reason}</span>)}</div>}<div className="libraryWhy"><b>Pourquoi c’est utile</b><span>{r.why}</span></div><details><summary>Passer à l’action</summary><ol>{r.steps.map(s=><li key={s}>{s}</li>)}</ol><div className="libraryProof"><FolderCheck/><span><b>Preuve à conserver</b>{r.proof}</span></div><Link className="button libraryTemplateButton" href={`/library/template/?slug=${r.slug}`}>Utiliser le modèle →</Link></details><span className="libraryLevel">{r.level}</span></article>)}</div>{!list.length&&<p>Aucune fiche ne correspond à votre recherche.</p>}
  <style jsx>{`.librarySection{margin:28px 0}.libraryWorkflows{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin:0 0 20px}.catalogBanner{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;padding:17px 18px;border:1px solid #cfe3dc;border-radius:14px;background:linear-gradient(100deg,#eef8f4,#f7fbfa);color:#153b46;text-decoration:none}.catalogBanner.plan{background:linear-gradient(100deg,#f2f8fb,#f8fbfc);border-color:#cbdfe7}.catalogBanner.framework{background:linear-gradient(100deg,#fbf8f1,#fffdf8);border-color:#e8ddc2}.catalogBanner.prep{background:linear-gradient(100deg,#f7f4fb,#fdfbff);border-color:#ddd2e8}.catalogBanner:hover{border-color:#9cccb8}.catalogBannerIcon{width:42px;height:42px;border-radius:12px;background:#153b46;color:#fff;display:grid;place-items:center}.catalogBannerIcon svg{width:20px}.catalogBanner span{display:block;font-size:8px;font-weight:900;letter-spacing:1px;color:#64aa86}.catalogBanner.plan span{color:#0797d5}.catalogBanner.framework span{color:#92722f}.catalogBanner.prep span{color:#70568d}.catalogBanner b{display:block;font-size:16px;margin:3px 0}.catalogBanner p{margin:0;color:#637b80;font-size:11px}.catalogBanner>svg{width:18px;color:#0797d5}.topRecommendations{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 18px}.topRecommendations article{padding:15px;border:1px solid #cfe3dc;border-radius:13px;background:#fbfdfc}.topRecommendations span{display:block;color:#64aa86;font-size:8px;font-weight:900;letter-spacing:.8px}.topRecommendations b{display:block;margin:5px 0;color:#153b46;font-size:14px}.topRecommendations p{min-height:32px;margin:0 0 8px;color:#647b80;font-size:10px;line-height:1.45}.topRecommendations a{color:#0797d5;font-size:10px;font-weight:800;text-decoration:none}.libraryReasons{display:grid;gap:3px;margin:10px 0;padding:9px 10px;border-radius:9px;background:#f0f7f4}.libraryReasons b{color:#31555c;font-size:9px}.libraryReasons span{color:#647d82;font-size:9px;line-height:1.35}@media(max-width:980px){.libraryWorkflows,.topRecommendations{grid-template-columns:1fr}}`}</style>
 </div>
}

