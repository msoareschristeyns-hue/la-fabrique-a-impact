'use client';
import Link from 'next/link';
import {useState} from 'react';
import {usePathname} from 'next/navigation';
import {Bot,CheckCircle2,FolderCheck,Maximize2,MessageCircle,Send,Sparkles,Target,X} from 'lucide-react';
import {answerAboutCycle} from '../lib/activeRseCycle';
import {useActiveRseCycle} from './useActiveRseCycle';

type Msg={role:'user'|'assistant';text:string};

export default function CopilotFloating(){
  const[open,setOpen]=useState(false);
  const[input,setInput]=useState('');
  const[messages,setMessages]=useState<Msg[]>([]);
  const pathname=usePathname();
  const state=useActiveRseCycle(open,pathname);
  const cycle=state.status==='ready'?state.cycle:null;

  function send(q=input){if(!cycle||!q.trim())return;const text=q.trim();setMessages(m=>[...m,{role:'user',text},{role:'assistant',text:answerAboutCycle(cycle,text)}]);setInput('')}
  const prompts=['Que dois-je faire cette semaine ?','Quelle preuve me manque ?','Comment progresser ?'];

  return <>
    <button className="copilotFloatButton" aria-label="Ouvrir le copilote RSE" title="Copilote RSE" onClick={()=>setOpen(true)}><Bot/><span>Copilote RSE</span></button>
    {open&&<div className="copilotFloatBackdrop" onClick={()=>setOpen(false)}/>} 
    <div role="complementary" aria-label="Copilote RSE" className={open?'copilotFloatPanel open':'copilotFloatPanel'} hidden={!open}>
      <header><div className="copilotFace"><Bot/></div><div><small>COPILOTE RSE</small><b>Comment puis-je vous aider ?</b></div><button aria-label="Fermer" onClick={()=>setOpen(false)}><X/></button></header>
      {state.status==='loading'?<div className="copilotFloatLoading" role="status">Chargement du contexte de l’entreprise…</div>
      :state.status==='error'?<div className="copilotFloatLoading" role="alert">{state.message}</div>
      :cycle&&<>
        {cycle.diagnostic&&<div className="copilotFloatContext">
          <span><Target/> Maturité <b>{cycle.diagnostic.score}/100</b></span>
          <span><CheckCircle2/> Actions <b>{cycle.actions.length?`${cycle.completedActions}/${cycle.actions.length}`:'—'}</b></span>
          <span><FolderCheck/> Preuves <b>{cycle.proofs.length}</b></span>
        </div>}
        <div className="copilotFloatPrompts">{prompts.map(p=><button key={p} onClick={()=>send(p)}>{p}</button>)}</div>
        <div className="copilotFloatMessages">{messages.length===0?<div className="copilotFloatWelcome"><MessageCircle/><b>Posez une question sur votre démarche RSE.</b><p>Je m’appuie sur votre dernier diagnostic, vos 3 priorités, vos actions et vos preuves.</p></div>:messages.map((m,i)=><div key={i} className={'copilotFloatMessage '+m.role}>{m.role==='assistant'&&<Sparkles/>}<p>{m.text}</p></div>)}</div>
        <div className="copilotFloatInput"><input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} aria-label="Votre question" placeholder="Posez votre question…"/><button aria-label="Envoyer la question" onClick={()=>send()} disabled={!input.trim()}><Send/></button></div>
        <Link className="copilotFloatExpand" href="/copilot/" onClick={()=>setOpen(false)}><Maximize2/> Ouvrir le copilote en grand</Link>
      </>}
    </div>
    <style jsx>{`
      .copilotFloatButton{position:fixed;right:24px;bottom:24px;z-index:80;border:0;border-radius:999px;background:#0797d5;color:#fff;display:flex;align-items:center;gap:9px;padding:13px 17px;font-weight:800;box-shadow:0 14px 35px rgba(16,47,57,.22);cursor:pointer}.copilotFloatButton svg{width:22px;height:22px}.copilotFloatBackdrop{position:fixed;inset:0;background:rgba(10,30,36,.18);z-index:81}.copilotFloatPanel{position:fixed;right:18px;bottom:18px;z-index:82;width:min(390px,calc(100vw - 36px));max-height:calc(100vh - 36px);background:#fff;border:1px solid #dce7e5;border-radius:20px;box-shadow:0 24px 70px rgba(16,47,57,.28);display:flex;flex-direction:column;overflow:hidden;transform:translateY(24px) scale(.98);opacity:0;pointer-events:none;transition:.2s ease}.copilotFloatPanel[hidden]{display:none}.copilotFloatPanel.open{transform:none;opacity:1;pointer-events:auto}.copilotFloatPanel header{display:grid;grid-template-columns:auto 1fr auto;gap:11px;align-items:center;background:#102f39;color:#fff;padding:16px}.copilotFloatPanel header small{display:block;color:#72c79a;font-size:9px;font-weight:900;letter-spacing:1.2px}.copilotFloatPanel header b{display:block;margin-top:2px}.copilotFloatPanel header button{border:0;background:transparent;color:#d9e7e7;cursor:pointer;padding:7px}.copilotFace{width:40px;height:40px;display:grid;place-items:center;border-radius:50%;background:linear-gradient(135deg,#64aa86,#0797d5);color:#fff}.copilotFloatLoading,.copilotFloatWelcome{padding:28px;color:#667c82;line-height:1.5}.copilotFloatContext{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid #edf2f0}.copilotFloatContext span{display:flex;justify-content:center;align-items:center;gap:5px;padding:11px 4px;font-size:11px;color:#667c82}.copilotFloatContext svg{width:14px;color:#64aa86}.copilotFloatContext b{color:#153b46}.copilotFloatPrompts{display:flex;gap:6px;padding:10px;overflow:auto;border-bottom:1px solid #edf2f0}.copilotFloatPrompts button{white-space:nowrap;border:1px solid #dce7e5;border-radius:999px;background:#f3f8f6;color:#365c65;padding:8px 10px;font-size:10px;font-weight:750;cursor:pointer}.copilotFloatMessages{min-height:230px;max-height:360px;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}.copilotFloatWelcome{text-align:center;padding:34px 18px}.copilotFloatWelcome svg{width:32px;color:#64aa86;margin-bottom:10px}.copilotFloatWelcome b{display:block;color:#153b46}.copilotFloatWelcome p{font-size:12px}.copilotFloatMessage{max-width:88%;border-radius:14px;padding:10px 12px;display:flex;gap:7px;align-items:flex-start;font-size:12px;line-height:1.5}.copilotFloatMessage p{margin:0}.copilotFloatMessage.user{margin-left:auto;background:#0797d5;color:#fff}.copilotFloatMessage.assistant{background:#f3f8f6;color:#294d55}.copilotFloatMessage.assistant svg{width:15px;flex:0 0 auto;color:#64aa86}.copilotFloatInput{display:grid;grid-template-columns:1fr 44px;gap:7px;padding:10px;border-top:1px solid #edf2f0}.copilotFloatInput input{min-width:0;border:1px solid #cbded9;border-radius:10px;padding:11px 12px;outline:none}.copilotFloatInput button{border:0;border-radius:10px;background:#0797d5;color:#fff;display:grid;place-items:center;cursor:pointer}.copilotFloatInput button:disabled{opacity:.45}.copilotFloatInput svg{width:17px}.copilotFloatExpand{display:flex;align-items:center;justify-content:center;gap:7px;padding:10px;color:#55737a;text-decoration:none;font-size:11px;font-weight:800;border-top:1px solid #edf2f0}.copilotFloatExpand svg{width:14px}@media(max-width:700px){.copilotFloatButton{right:14px;bottom:14px;width:54px;height:54px;padding:0;justify-content:center}.copilotFloatButton span{display:none}.copilotFloatPanel{right:10px;bottom:10px;width:calc(100vw - 20px);max-height:calc(100vh - 20px)}}
    `}</style>
  </>;
}
