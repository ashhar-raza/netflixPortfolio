import { useEffect, useRef, useState } from 'react';
import { Bot, X } from 'lucide-react';
import { clearlyBlocked, questionLimit, redirectReply } from '../data/chatPolicy';
import '../styles/chat.css';

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  const log = useRef(null);
  const toggle = useRef(null);

  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [messages, busy, open]);

  function close() { setOpen(false); toggle.current?.focus(); }
  async function ask(text) {
    const question = text.trim();
    if (!question || busy) return;
    setMessages(prev => [...prev.slice(-38), { from: 'You', text: question }]);
    setDraft('');
    setBusy(true);
    let answer = redirectReply;
    try {
      if (!clearlyBlocked(question)) {
        const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }), signal: AbortSignal.timeout(20000) });
        const data = await res.json();
        if (!res.ok) answer = data.error || 'Chat is unavailable or busy. Please try again in a minute, or visit the Recruiter profile for experience and contact details.';
        else if (!data.answer) throw new Error();
        else answer = data.answer;
      }
    } catch (err){
      console.error('Chat request failed', err);
      answer = 'Chat is unavailable or busy. Please try again in a minute, or visit the Recruiter profile for experience and contact details.';
    } finally {
      setMessages(prev => [...prev, { from: 'Portfolio guide', text: answer }]);
      setBusy(false);
    }
  }

  return (
    <aside className="portfolio-chat" aria-label="Portfolio assistant" onKeyDown={e => { if (open && e.key === 'Escape') close(); }}>
      {open && <section id="chat-panel" className="portfolio-chat__panel" aria-label="Ask about Ashhar">
        <header><strong>Ask about Ashhar</strong><button onClick={close} aria-label="Close chat"><X size={18} /></button></header>
        <div className="portfolio-chat__log" role="log" aria-live="polite" ref={log}>
          <p>Explore Ashhar’s work, projects, and skills. Please don’t share personal information.</p>
          {!messages.length && ['What does Ashhar build at NeuroDrift?', 'How did Ashhar handle race conditions in reverse bidding?', 'What projects has Ashhar built?'].map(q => <button className="portfolio-chat__suggestion" key={q} onClick={() => ask(q)}>{q}</button>)}
          {messages.map((m, i) => <p className="portfolio-chat__message" key={i}><strong>{m.from}</strong>{m.text}</p>)}
          {busy && <p>Finding portfolio details…</p>}
        </div>
        <form onSubmit={e => { e.preventDefault(); ask(draft); }}>
          <input ref={input} aria-label="Portfolio question" placeholder="Ask a portfolio question…" maxLength={questionLimit} value={draft} onChange={e => setDraft(e.target.value)} />
          <button className="btn btn-primary" disabled={!draft.trim() || busy}>Send</button>
        </form>
      </section>}
      <button ref={toggle} className="portfolio-chat__toggle" aria-expanded={open} aria-controls={open ? 'chat-panel' : undefined} aria-label={open ? 'Close portfolio assistant' : 'Ask about Ashhar'} onClick={() => open ? close() : setOpen(true)}><Bot size={25} /></button>
    </aside>
  );
}
