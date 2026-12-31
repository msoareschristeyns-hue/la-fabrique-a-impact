'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {Activity,AlertCircle,CheckCircle2,FolderCheck,RefreshCw,Target,TrendingUp} from 'lucide-react';
import {supabase} from '../../lib/supabase';
import {pointColumns,progressPoint,saveProgressPoint} from '../../lib/progressPoint';
import {refreshJourney,useActiveRseCycle} from '../../components/useActiveRseCycle';
import PilotageBar from '../../components/PilotageBar';

type Snapshot={id:string;created_at:string;score:number;pillar_scores:Record<string,number>;actions_count:number;proofs_count:number};
const pillars=['Stratégie & gouvernance','Environnement','Social & conditions de travail','Achats responsables','Ancrage territorial','Clients & marché'];

export default function Progress(){
  const state=useActiveRseCycle();
  const cycle=state.status==='ready'?state.cycle:null;
  const diagnosticId=cycle?.diagnostic?.id;
  const companyId=cycle?.companyId;
  const[history,setHistory]=useState<Snapshot[]>([]);
  const[historyError,setHistoryError]=useState(false);
  const[loaded,setLoaded]=useState(false);
  const[snapshotError,setSnapshotError]=useState('');
  const[saving,setSaving]=useState(false);

  useEffect(()=>{
    if(!companyId)return;
    if(!diagnosticId){setLoaded(true);return}
    let active=true;
    supabase.from('progress_snapshots').select(pointColumns).eq('company_id',companyId).eq('diagnostic_id',diagnosticId).order('created_at',{ascending:false}).limit(12)
      .then(({data,error})=>{if(!active)return;if(error)setHistoryError(true);else setHistory(((data||[]) as Snapshot[]).reverse());setLoaded(true)});
    return()=>{active=false};
  },[companyId,diagnosticId]);

  const accessError=state.status==='error'?state.message:historyError?'Impossible de charger votre progression pour le moment.':'';
  const current=cycle?.diagnostic?{score:cycle.diagnostic.score,pillarScores:cycle.diagnostic.pillar_scores||{}}:null;
  const point=cycle?.diagnostic?progressPoint({...cycle,diagnostic:cycle.diagnostic}):null;
  const{score:executionScore,plan:pct,evidence:evidencePct,priorities:priorityPct,covered:priorityCoverage,proofs}=point??{score:0,plan:0,evidence:0,priorities:0,covered:0,proofs:0};
  const actions=cycle?.completedActions??0;
  const totalActions=cycle?.actions.length??0;
  const priorityCount=cycle?.priorities.length??0;
  const baseline=history[0];
  const delta=baseline?executionScore-baseline.score:0;

  async function snapshot(){
    if(!cycle?.diagnostic||saving||totalActions===0)return;
    setSaving(true);setSnapshotError('');
    try{
      const data=await saveProgressPoint({...cycle,diagnostic:cycle.diagnostic});
      setHistory(h=>[...h,data as Snapshot].slice(-12));
      refreshJourney();
    }catch{setSnapshotError('Le point de suivi n’a pas pu être enregistré.')}
    setSaving(false);
  }

  if(!loaded&&!accessError)return <p>Chargement de votre progression…</p>;
  if(accessError)return <div className="modulePage"><PilotageBar title="Mes résultats" description="Suivez l’évolution de votre cycle RSE."/><div className="pilotageNotice"><AlertCircle/>{accessError}</div></div>;
  if(!current)return <div className="modulePage"><PilotageBar title="Mes résultats" description="Suivez l’évolution de votre cycle RSE." actions={<Link className="pilotagePrimary" href="/diagnostic/">Lancer le diagnostic</Link>}/><div className="pilotageEmpty"><TrendingUp/><h2>Le suivi commencera après le diagnostic.</h2><p>Votre progression sera calculée uniquement à partir de vos données réelles.</p></div></div>;
  if(priorityCount<3)return <div className="modulePage"><PilotageBar title="Mes résultats" description="Suivez l’évolution de votre cycle RSE." actions={<Link className="pilotagePrimary" href="/diagnostic/">Recalculer mon cycle</Link>}/><div className="pilotageEmpty"><Target/><h2>Le cycle doit disposer de ses 3 priorités.</h2></div></div>;

  return <div className="modulePage">
    <PilotageBar title="Mes résultats" description="Mesurez l’exécution du plan, la couverture des preuves et l’évolution de votre maturité." actions={<>
      <button className="pilotageSecondary" disabled={saving||totalActions===0} onClick={snapshot}>{saving?'Enregistrement…':'Enregistrer un point'}</button>
      <Link className="pilotagePrimary" href="/diagnostic/"><RefreshCw/> Nouveau diagnostic</Link>
    </>}/>

    {snapshotError&&<div className="pilotageNotice"><AlertCircle/>{snapshotError}</div>}

    <div className="pilotageMetrics">
      <div><span>Indice de progression</span><b>{executionScore}/100</b></div>
      <div><span>Plan réalisé</span><b>{pct}%</b></div>
      <div><span>Priorités couvertes</span><b>{priorityCoverage}/3</b></div>
      <div><span>Preuves disponibles</span><b>{proofs}</b></div>
    </div>

    <div className="progressGrid">
      <section className="pilotagePanel scoreCard">
        <div className="scoreTop"><div className="pilotageScoreRing" style={{'--pct':String(executionScore)+'%'} as React.CSSProperties}><b>{executionScore}</b></div><div><span className="kicker">INDICE GLOBAL</span><h2>Progression du cycle</h2><p>{baseline?(delta>=0?'+':'')+delta+' point'+(Math.abs(delta)>1?'s':'')+' depuis le premier suivi':'Créez un premier point de suivi pour mesurer l’évolution.'}</p></div></div>
        <div className="scoreBreakdown">
          <div><span>Maturité</span><b>{current.score}/100</b><i><em style={{width:String(current.score)+'%'}}/></i></div>
          <div><span>Plan d’action</span><b>{actions}/{totalActions}</b><i><em style={{width:String(pct)+'%'}}/></i></div>
          <div><span>Couverture preuves</span><b>{evidencePct}%</b><i><em style={{width:String(evidencePct)+'%'}}/></i></div>
          <div><span>Priorités couvertes</span><b>{priorityPct}%</b><i><em style={{width:String(priorityPct)+'%'}}/></i></div>
        </div>
      </section>

      <section className="pilotagePanel pillarCard">
        <div className="sectionMiniHead"><div><span className="kicker">6 PILIERS</span><h2>Maturité actuelle</h2></div><Activity/></div>
        <div className="pillarCompact">{pillars.map(p=>{const s=current.pillarScores[p]??0;return <div key={p}><span>{p}</span><div className="pilotageProgress"><i style={{width:String(s)+'%'}}/></div><b>{s}</b></div>})}</div>
      </section>
    </div>

    <div className="pilotageSectionHead"><div><span className="kicker">HISTORIQUE</span><h2>Points de suivi du cycle</h2><p>Conservez des jalons pour visualiser votre progression réelle dans le temps.</p></div></div>

    {history.length?<div className="historyTable pilotagePanel">
      <div className="historyHead"><span>Date</span><span>Indice</span><span>Actions réalisées</span><span>Preuves</span></div>
      {[...history].reverse().map(h=><article key={h.id}><span>{new Date(h.created_at).toLocaleDateString('fr-FR')}</span><b>{h.score}/100</b><span>{h.actions_count}/{totalActions}</span><span>{h.proofs_count}</span></article>)}
    </div>:<div className="pilotageEmpty"><TrendingUp/><h2>Aucun point de suivi enregistré</h2><p>Enregistrez votre situation actuelle pour créer votre point de départ.</p><button className="pilotagePrimary" disabled={saving||totalActions===0} onClick={snapshot}>Créer mon point de départ</button></div>}

    <style jsx>{`
      .progressGrid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(320px,.8fr);gap:12px}.scoreCard,.pillarCard{padding:18px}.scoreTop{display:flex;align-items:center;gap:14px;padding-bottom:16px;border-bottom:1px solid #edf3f7}.scoreTop h2{margin:2px 0 3px;font-size:18px}.scoreTop p{margin:0;color:#52687a;font-size:13px}.scoreBreakdown{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:15px}.scoreBreakdown>div{display:grid;grid-template-columns:1fr auto;gap:6px}.scoreBreakdown span{font-size:12px;color:#52687a}.scoreBreakdown b{font-size:13px}.scoreBreakdown i{grid-column:1/-1;height:6px;background:#eaf0ee;border-radius:999px;overflow:hidden}.scoreBreakdown em{display:block;height:100%;background:#5fa07a}.sectionMiniHead{display:flex;justify-content:space-between;align-items:center}.sectionMiniHead h2{margin:2px 0 0;font-size:18px}.sectionMiniHead>svg{width:20px;color:#2c7658}.pillarCompact{display:grid;gap:10px;margin-top:15px}.pillarCompact>div{display:grid;grid-template-columns:145px 1fr 28px;align-items:center;gap:8px}.pillarCompact span{font-size:12px;color:#52687a}.pillarCompact b{font-size:12px;text-align:right}.historyTable{overflow:hidden}.historyHead,.historyTable article{display:grid;grid-template-columns:1.1fr .7fr 1fr .7fr;align-items:center}.historyHead{min-height:36px;background:#f6f9f8;border-bottom:1px solid #e4ece9;color:#52687a;font-size:12px;font-weight:900;text-transform:uppercase}.historyHead span,.historyTable article>*{padding:0 12px}.historyTable article{min-height:48px;border-bottom:1px solid #edf3f7;color:#52687a;font-size:13px}.historyTable article:last-child{border-bottom:0}.historyTable article b{color:#0d2b3e;font-size:13px}@media(max-width:900px){.progressGrid{grid-template-columns:1fr}}@media(max-width:560px){.scoreBreakdown{grid-template-columns:1fr}.pillarCompact>div{grid-template-columns:115px 1fr 24px}.historyHead{display:none}.historyTable article{grid-template-columns:1fr 1fr;gap:7px;padding:10px}.historyTable article>*{padding:0}}
    `}</style>
  </div>;
}
