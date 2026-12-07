'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CheckCircle2, FolderCheck, Send, Sparkles, Target } from 'lucide-react';
import { useActiveRseCycle } from '../../components/useActiveRseCycle';
import { answerAboutCycle } from '../../lib/activeRseCycle';

type Message = { role: 'user' | 'assistant'; text: string };
const prompts = ['Que dois-je faire cette semaine ?', 'Quelle preuve me manque ?', 'Comment progresser ?'];

export default function Copilot() {
  const state = useActiveRseCycle();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    const prompt = new URLSearchParams(window.location.search).get('prompt');
    if (prompt) setInput(prompt);
  }, []);

  if (state.status === 'loading') return <p role="status">Chargement du contexte de votre entreprise…</p>;
  if (state.status === 'error') return <div className="modulePage">
    <h1>Copilote RSE</h1>
    <p role="alert">{state.message}</p>
    <button className="button" type="button" onClick={() => window.location.reload()}>Réessayer</button>
    {' '}<Link href="/connexion/">Se connecter</Link>
  </div>;

  const { cycle } = state;
  if (!cycle.diagnostic || cycle.priorities.length < 3) return <div className="modulePage">
    <h1>Complétez votre diagnostic RSE</h1>
    <p>Le copilote s’appuie sur les trois priorités issues de votre diagnostic.</p>
    <Link className="button" href="/diagnostic/">Ouvrir mon diagnostic RSE</Link>
  </div>;

  function send(question = input) {
    const text = question.trim();
    if (!text) return;
    setMessages(history => [...history, { role: 'user', text }, { role: 'assistant', text: answerAboutCycle(cycle, text) }]);
    setInput('');
  }

  return <div className="modulePage copilotModule">
    <div className="copilotHead">
      <div>
        <h1>Copilote RSE</h1>
        <p>Retrouvez la prochaine action et la preuve à conserver à partir de votre cycle actif.</p>
      </div>
      <div className="copilotOrb"><Sparkles aria-hidden="true"/></div>
    </div>
    <div className="contextStrip">
      <span><Target/> Maturité du diagnostic <b>{cycle.diagnostic.score}/100</b></span>
      <span><CheckCircle2/> Actions terminées <b>{cycle.actions.length ? `${cycle.completedActions}/${cycle.actions.length}` : '—'}</b></span>
      <span><FolderCheck/> Preuves associées <b>{cycle.proofs.length}</b></span>
    </div>
    <div className="chatPanel">
      <div className="quickPrompts">{prompts.map(prompt => <button key={prompt} onClick={() => send(prompt)}>{prompt}</button>)}</div>
      <div className="messages" aria-live="polite">
        {messages.length === 0
          ? <div className="welcome"><div className="spark"><Sparkles/></div><h3>Par quoi souhaitez-vous commencer ?</h3></div>
          : messages.map((message, index) => <div key={index} className={`message ${message.role}`}>
            {message.role === 'assistant' && <Sparkles aria-hidden="true"/>}<p>{message.text}</p>
          </div>)}
      </div>
      <form className="chatInput" onSubmit={event => { event.preventDefault(); send(); }}>
        <input aria-label="Votre question" value={input} onChange={event => setInput(event.target.value)} placeholder="Posez une question sur votre cycle…"/>
        <button type="submit" aria-label="Envoyer la question" disabled={!input.trim()}><Send/></button>
      </form>
    </div>
  </div>;
}
